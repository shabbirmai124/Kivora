from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session, selectinload

from app.api.deps import CurrentContext, get_current_context, get_org_property_or_404, record_audit
from app.core.database import get_db
from app.core.rate_limit import enforce_rate_limit
from app.models.action import ActionItem
from app.models.assessment import RiskAssessment
from app.schemas.advisor import AdvisorAnswerResponse, AdvisorQuestionRequest
from app.services.ai_advisor.advisor import answer_property_question

router = APIRouter(tags=["AI Advisor"])


@router.post(
    "/properties/{property_id}/advisor/ask",
    response_model=AdvisorAnswerResponse,
    dependencies=[Depends(enforce_rate_limit("advisor_ask", max_requests=25))],
)
async def ask_property_advisor(
    property_id: str,
    payload: AdvisorQuestionRequest,
    request: Request,
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> AdvisorAnswerResponse:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    latest_assessment = (
        db.query(RiskAssessment)
        .options(selectinload(RiskAssessment.observations))
        .filter(RiskAssessment.property_id == prop.id)
        .order_by(RiskAssessment.assessed_at.desc())
        .first()
    )
    open_actions = (
        db.query(ActionItem)
        .filter(ActionItem.property_id == prop.id, ActionItem.status != "completed")
        .order_by(ActionItem.created_at.desc())
        .all()
    )

    result = await answer_property_question(
        question=payload.question,
        prop=prop,
        assessment=latest_assessment,
        open_actions=open_actions,
    )

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="advisor.queried",
        resource_type="property",
        resource_id=prop.id,
        request=request,
        metadata={"synthesis_mode": result["synthesis_mode"]},
    )
    return AdvisorAnswerResponse(**result)
