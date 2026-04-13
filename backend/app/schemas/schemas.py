from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, Field

from ..models import UserRole, SourcePlatform, ClaimStatus, ConfidenceLevel, SourceType


class ClaimCreate(BaseModel):
    content_body: str = Field(..., min_length=10)
    source_platform: SourcePlatform = SourcePlatform.WEB


class SourceResponse(BaseModel):
    id: UUID
    url: str
    source_type: SourceType
    trust_level: int

    class Config:
        from_attributes = True


class ScoreResponse(BaseModel):
    id: UUID
    score_value: int
    confidence_level: ConfidenceLevel
    calculated_at: datetime

    class Config:
        from_attributes = True


class ContradictionItem(BaseModel):
    id: int
    title: str
    description: str
    original_text: str
    fake_text: str


class ReportResponse(BaseModel):
    id: UUID
    claim_id: UUID
    summary_text: str
    contradictions_found: int
    contradictions: List[ContradictionItem] = []
    generated_at: datetime

    class Config:
        from_attributes = True


class ClaimResponse(BaseModel):
    id: UUID
    content_body: str
    source_platform: SourcePlatform
    status: ClaimStatus
    created_at: datetime
    report: Optional[ReportResponse] = None
    score: Optional[ScoreResponse] = None
    sources: List[SourceResponse] = []

    class Config:
        from_attributes = True


class ClaimListResponse(BaseModel):
    id: UUID
    content_body: str
    status: ClaimStatus
    created_at: datetime
    score_value: Optional[int] = None

    class Config:
        from_attributes = True


class ClaimListPaginated(BaseModel):
    items: List[ClaimListResponse]
    total: int
    page: int
    page_size: int


class RebuttalCreate(BaseModel):
    text_content: Optional[str] = None


class RebuttalResponse(BaseModel):
    id: UUID
    report_id: UUID
    image_url: Optional[str]
    text_content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ExportResponse(BaseModel):
    rebuttal: RebuttalResponse
    share_text: str
    card_preview: dict
