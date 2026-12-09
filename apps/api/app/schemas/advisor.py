from pydantic import BaseModel, Field


class AdvisorQuestionRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1500)


class CitationItem(BaseModel):
    source_id: str
    title: str
    organization: str
    url: str
    excerpt: str
    evidence_type: str


class AdvisorAnswerResponse(BaseModel):
    answer: str
    synthesis_mode: str
    property_id: str
    assessment_id: str | None
    citations: list[CitationItem]
    observed_metrics_used: list[str]
    disclaimer: str
