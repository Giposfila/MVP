import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    ForeignKey,
    DateTime,
    Enum as SQLEnum,
    Table,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import enum

from ..database import Base


class UserRole(str, enum.Enum):
    GUEST = "Guest"
    STANDARD_USER = "StandardUser"
    PROFESSIONAL_ANALYST = "ProfessionalAnalyst"
    SYSTEM_ADMIN = "SystemAdmin"


class SourcePlatform(str, enum.Enum):
    TELEGRAM = "Telegram"
    EXTENSION = "Extension"
    WEB = "Web"


class ClaimStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    ERROR = "error"


class ConfidenceLevel(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


class SourceType(str, enum.Enum):
    REGISTRY = "Registry"
    MEDIA = "Media"
    SCIENCE = "Science"


claim_source_link = Table(
    "claim_source_link",
    Base.metadata,
    Column("claim_id", UUID(as_uuid=True), ForeignKey("claims.id"), primary_key=True),
    Column("source_id", UUID(as_uuid=True), ForeignKey("sources.id"), primary_key=True),
)


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.STANDARD_USER)
    preferences = Column(JSONB, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    claims = relationship("Claim", back_populates="user")


class Claim(Base):
    __tablename__ = "claims"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    content_body = Column(Text, nullable=False)
    source_platform = Column(SQLEnum(SourcePlatform), default=SourcePlatform.WEB)
    status = Column(SQLEnum(ClaimStatus), default=ClaimStatus.PENDING)
    content_hash = Column(String, nullable=True, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("profiles.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("Profile", back_populates="claims")
    report = relationship("Report", back_populates="claim", uselist=False)
    score = relationship("Score", back_populates="claim", uselist=False)
    sources = relationship(
        "Source", secondary=claim_source_link, back_populates="claims"
    )


class Report(Base):
    __tablename__ = "reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    claim_id = Column(
        UUID(as_uuid=True), ForeignKey("claims.id"), unique=True, nullable=False
    )
    summary_text = Column(Text, nullable=False)
    contradictions_found = Column(Integer, default=0)
    generated_at = Column(DateTime, default=datetime.utcnow)

    claim = relationship("Claim", back_populates="report")
    rebuttal = relationship("Rebuttal", back_populates="report", uselist=False)


class Score(Base):
    __tablename__ = "scores"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    claim_id = Column(
        UUID(as_uuid=True), ForeignKey("claims.id"), unique=True, nullable=False
    )
    score_value = Column(Integer, default=0)
    confidence_level = Column(SQLEnum(ConfidenceLevel), default=ConfidenceLevel.LOW)
    calculated_at = Column(DateTime, default=datetime.utcnow)

    claim = relationship("Claim", back_populates="score")


class Source(Base):
    __tablename__ = "sources"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    url = Column(String, nullable=False)
    source_type = Column(SQLEnum(SourceType))
    trust_level = Column(Integer, default=50)
    retrieved_at = Column(DateTime, default=datetime.utcnow)

    claims = relationship(
        "Claim", secondary=claim_source_link, back_populates="sources"
    )


class Rebuttal(Base):
    __tablename__ = "rebuttals"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    report_id = Column(
        UUID(as_uuid=True), ForeignKey("reports.id"), unique=True, nullable=False
    )
    image_url = Column(String, nullable=True)
    text_content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    report = relationship("Report", back_populates="rebuttal")
