import httpx

from app.core.config import get_settings
from app.models.action import ActionItem
from app.models.assessment import RiskAssessment
from app.models.property import Property
from app.services.ai_advisor.knowledge_base import GuidanceDocument, retrieve_relevant_guidance

ADVISOR_DISCLAIMER = (
    "Guidance is synthesized from verified property assessment records and public resilience frameworks. "
    "Kivora does not issue official forecasts, risk probabilities, or emergency evacuation orders."
)


def _rank_hazards(assessment: RiskAssessment | None) -> list[str]:
    if not assessment:
        return ["flood", "heat", "storm", "drought"]
    pairs = [
        ("flood", assessment.flood_score),
        ("heat", assessment.heat_score),
        ("storm", assessment.storm_score),
        ("drought", assessment.drought_score),
    ]
    pairs.sort(key=lambda item: item[1], reverse=True)
    return [name for name, _ in pairs]


def _format_observed_metrics(assessment: RiskAssessment | None) -> list[str]:
    if not assessment:
        return []
    lines: list[str] = []
    for obs in assessment.observations:
        if obs.quality_status == "ok" and obs.metric_value is not None:
            lines.append(
                f"{obs.metric_name}: {obs.metric_value} {obs.metric_unit} "
                f"({obs.provider_name}, {obs.data_category}, {obs.observed_at.date().isoformat()})"
            )
    return lines


def _build_deterministic_answer(
    question: str,
    prop: Property,
    assessment: RiskAssessment | None,
    open_actions: list[ActionItem],
    docs: list[GuidanceDocument],
    observed_lines: list[str],
) -> str:
    sections: list[str] = []
    sections.append(
        f"Property context: {prop.name} ({prop.building_type.replace('_', ' ')}) in "
        f"{prop.city or 'registered coordinates'} ({prop.latitude:.3f}, {prop.longitude:.3f})."
    )

    if assessment:
        sections.append(
            f"Latest assessment ({assessment.assessed_at.date().isoformat()}, confidence: {assessment.confidence_level}): "
            f"Overall {assessment.overall_tier.upper()} ({assessment.overall_score}/100) — "
            f"Flood {assessment.flood_score}/100 ({assessment.flood_tier}), "
            f"Heat {assessment.heat_score}/100 ({assessment.heat_tier}), "
            f"Storm {assessment.storm_score}/100 ({assessment.storm_tier}), "
            f"Drought {assessment.drought_score}/100 ({assessment.drought_tier})."
        )
        if observed_lines:
            sections.append("Observed inputs: " + "; ".join(observed_lines[:4]) + ".")
    else:
        sections.append(
            "No environmental assessment has been executed yet for this property. "
            "Run a live assessment first so hazard indicators reflect measured weather and hydrological data."
        )

    vuln_notes = []
    if prop.has_basement:
        vuln_notes.append("basement present")
    if prop.ground_floor_elevation_m <= 0.5:
        vuln_notes.append(f"low ground-floor elevation ({prop.ground_floor_elevation_m:.2f}m)")
    if prop.drainage_condition in ("poor", "unknown"):
        vuln_notes.append(f"drainage condition '{prop.drainage_condition}'")
    if not prop.backup_power:
        vuln_notes.append("no backup power")
    if vuln_notes:
        sections.append("Key structural vulnerability factors recorded: " + ", ".join(vuln_notes) + ".")

    if open_actions:
        top_tasks = "; ".join(f"[{a.priority.upper()}] {a.title}" for a in open_actions[:3])
        sections.append(f"Top open actions for your team: {top_tasks}.")

    guidance_lines = [f"- [{doc.source_id}] {doc.title} ({doc.organization}): {doc.excerpt}" for doc in docs]
    sections.append("Evidence-grounded guidance:\n" + "\n".join(guidance_lines))

    return "\n\n".join(sections)


async def _try_openai_synthesis(prompt: str, api_key: str, model: str) -> str | None:
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": model,
                "temperature": 0.2,
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "You are Kivora AI Advisor. Answer concisely using ONLY the provided property data, "
                            "measured observations, and cited reference snippets. Never invent risk probabilities, "
                            "forecasts, or emergency instructions. Cite sources as [SOURCE_ID]."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"].strip()


async def _try_gemini_synthesis(prompt: str, api_key: str, model: str) -> str | None:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            url,
            params={"key": api_key},
            json={
                "contents": [
                    {
                        "parts": [
                            {
                                "text": (
                                    "You are Kivora AI Advisor. Answer concisely using ONLY the provided property data, "
                                    "measured observations, and cited reference snippets. Never invent probabilities or "
                                    "forecasts. Cite sources as [SOURCE_ID].\n\n" + prompt
                                )
                            }
                        ]
                    }
                ],
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return data["candidates"][0]["content"]["parts"][0]["text"].strip()


async def answer_property_question(
    *,
    question: str,
    prop: Property,
    assessment: RiskAssessment | None,
    open_actions: list[ActionItem],
) -> dict:
    """Produce a strictly source-grounded answer citing property observations and public frameworks."""
    settings = get_settings()
    ranked = _rank_hazards(assessment)
    docs = retrieve_relevant_guidance(question, ranked, top_k=3)
    observed_lines = _format_observed_metrics(assessment)

    deterministic_text = _build_deterministic_answer(
        question=question,
        prop=prop,
        assessment=assessment,
        open_actions=open_actions,
        docs=docs,
        observed_lines=observed_lines,
    )

    answer_text = deterministic_text
    synthesis_mode = "deterministic_grounded_rag"

    llm_prompt = f"User Question: {question}\n\nVerified Context:\n{deterministic_text}"
    if settings.OPENAI_API_KEY:
        try:
            llm_out = await _try_openai_synthesis(llm_prompt, settings.OPENAI_API_KEY, settings.OPENAI_MODEL)
            if llm_out:
                answer_text = llm_out
                synthesis_mode = f"openai:{settings.OPENAI_MODEL}"
        except Exception:
            synthesis_mode = "deterministic_grounded_rag"
    elif settings.GEMINI_API_KEY:
        try:
            llm_out = await _try_gemini_synthesis(llm_prompt, settings.GEMINI_API_KEY, settings.GEMINI_MODEL)
            if llm_out:
                answer_text = llm_out
                synthesis_mode = f"gemini:{settings.GEMINI_MODEL}"
        except Exception:
            synthesis_mode = "deterministic_grounded_rag"

    citations = [
        {
            "source_id": doc.source_id,
            "title": doc.title,
            "organization": doc.organization,
            "url": doc.url,
            "excerpt": doc.excerpt,
            "evidence_type": "public_guidance",
        }
        for doc in docs
    ]

    return {
        "answer": answer_text,
        "synthesis_mode": synthesis_mode,
        "property_id": prop.id,
        "assessment_id": assessment.id if assessment else None,
        "citations": citations,
        "observed_metrics_used": observed_lines[:6],
        "disclaimer": ADVISOR_DISCLAIMER,
    }
