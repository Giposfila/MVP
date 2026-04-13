from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from ..database import get_db
from ..models import (
    Claim,
    Report,
    Score,
    Source,
    Rebuttal,
    ClaimStatus,
    Profile,
    UserRole,
)
from ..schemas import (
    ClaimCreate,
    ClaimResponse,
    ClaimListResponse,
    ClaimListPaginated,
    ReportResponse,
    RebuttalCreate,
    RebuttalResponse,
    ExportResponse,
    ContradictionItem,
)
from ..services import create_report_and_score, generate_hash

router = APIRouter(prefix="/api/v1", tags=["claims"])


DEFAULT_USER_ID = UUID("00000000-0000-0000-0000-000000000001")


def get_default_user(db: Session) -> Profile:
    user = db.query(Profile).filter(Profile.id == DEFAULT_USER_ID).first()
    if not user:
        user = Profile(
            id=DEFAULT_USER_ID, email="demo@factglass.ai", role=UserRole.STANDARD_USER
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


async def process_claim_background(claim_id: UUID, db_url: str):
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    engine = create_engine(db_url)
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()

    try:
        claim = db.query(Claim).filter(Claim.id == claim_id).first()
        if not claim:
            return

        claim.status = ClaimStatus.PROCESSING
        db.commit()

        import time

        time.sleep(3)

        report, score, sources = create_report_and_score(claim, claim.content_body)

        db.add(report)
        db.add(score)

        for source in sources:
            existing = db.query(Source).filter(Source.url == source.url).first()
            if existing:
                source = existing
            else:
                db.add(source)
            claim.sources.append(source)

        claim.status = ClaimStatus.COMPLETED
        db.commit()

    except Exception as e:
        claim.status = ClaimStatus.ERROR
        db.commit()
    finally:
        db.close()


@router.post("/claims", response_model=ClaimResponse, status_code=201)
async def create_claim(
    claim_data: ClaimCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    content_hash = generate_hash(claim_data.content_body)

    existing = db.query(Claim).filter(Claim.content_hash == content_hash).first()
    if existing:
        if existing.status == ClaimStatus.COMPLETED:
            return existing
        elif existing.status == ClaimStatus.PROCESSING:
            return existing

    user = get_default_user(db)

    claim = Claim(
        content_body=claim_data.content_body,
        source_platform=claim_data.source_platform,
        status=ClaimStatus.PENDING,
        content_hash=content_hash,
        user_id=user.id,
    )
    db.add(claim)
    db.commit()
    db.refresh(claim)

    from ..config import settings

    background_tasks.add_task(process_claim_background, claim.id, settings.DATABASE_URL)

    return claim


@router.get("/claims/{claim_id}", response_model=ClaimResponse)
async def get_claim(claim_id: UUID, db: Session = Depends(get_db)):
    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    result = ClaimResponse(
        id=claim.id,
        content_body=claim.content_body,
        source_platform=claim.source_platform,
        status=claim.status,
        created_at=claim.created_at,
        sources=[],
    )

    if claim.report:
        contradictions = [
            ContradictionItem(
                id=i + 1,
                title=f"[Искажение] Утверждение #{i + 1}",
                description="Найдено несоответствие с официальными данными",
                original_text="Оригинальный текст из источника",
                fake_text=claim.content_body[:100],
            )
            for i in range(claim.report.contradictions_found)
        ]

        result.report = ReportResponse(
            id=claim.report.id,
            claim_id=claim.report.claim_id,
            summary_text=claim.report.summary_text,
            contradictions_found=claim.report.contradictions_found,
            contradictions=contradictions,
            generated_at=claim.report.generated_at,
        )

    if claim.score:
        result.score = claim.score

    for source in claim.sources:
        result.sources.append(source)

    return result


@router.get("/claims", response_model=ClaimListPaginated)
async def list_claims(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    user = get_default_user(db)

    query = db.query(Claim).filter(Claim.user_id == user.id)
    total = query.count()

    claims = (
        query.order_by(desc(Claim.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = []
    for claim in claims:
        score_value = None
        if claim.score:
            score_value = claim.score.score_value

        items.append(
            ClaimListResponse(
                id=claim.id,
                content_body=claim.content_body[:100] + "..."
                if len(claim.content_body) > 100
                else claim.content_body,
                status=claim.status,
                created_at=claim.created_at,
                score_value=score_value,
            )
        )

    return ClaimListPaginated(items=items, total=total, page=page, page_size=page_size)


@router.post("/claims/{claim_id}/export", response_model=ExportResponse)
async def export_claim(claim_id: UUID, db: Session = Depends(get_db)):
    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    if not claim.report:
        raise HTTPException(status_code=400, detail="Report not ready")

    rebuttal = db.query(Rebuttal).filter(Rebuttal.report_id == claim.report.id).first()
    if not rebuttal:
        rebuttal = Rebuttal(
            report_id=claim.report.id,
            text_content=f"FactGlass: {claim.report.summary_text}",
            created_at=claim.report.generated_at,
        )
        db.add(rebuttal)
        db.commit()
        db.refresh(rebuttal)

    score_value = claim.score.score_value if claim.score else 0
    if score_value < 30:
        verdict = "ФЕЙК"
    elif score_value < 60:
        verdict = "МАНИПУЛЯЦИЯ"
    elif score_value < 80:
        verdict = "ЧАСТИЧНО"
    else:
        verdict = "ПРАВДА"

    return ExportResponse(
        rebuttal=RebuttalResponse.model_validate(rebuttal),
        share_text=f"FactGlass AI: Проверено. Индекс достоверности: {score_value}/100 ({verdict})",
        card_preview={
            "verdict": verdict,
            "score": score_value,
            "summary": claim.report.summary_text[:100],
            "contradictions": claim.report.contradictions_found,
        },
    )
