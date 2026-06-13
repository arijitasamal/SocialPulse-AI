import os
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.api.v1.auth import get_current_user
from backend.app.models.models import User, Report, Analysis
from backend.app.schemas.schemas import ApiResponse, ReportResponse

router = APIRouter()

# Simple ReportLab PDF generator helper
def generate_pdf_report(file_path: str, stats: dict, brand_name: str = None) -> bool:
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib import colors
        
        doc = SimpleDocTemplate(file_path, pagesize=letter)
        styles = getSampleStyleSheet()
        
        # Custom styles
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor("#7C6FF7"),
            spaceAfter=15
        )
        body_style = ParagraphStyle(
            'ReportBody',
            parent=styles['Normal'],
            fontSize=11,
            leading=16,
            textColor=colors.HexColor("#1A1A2E")
        )
        
        story = []
        
        # Header
        title = "SocialPulse AI — Sentiment Intelligence Report"
        if brand_name:
            title = f"Brand Audit Report: {brand_name}"
            
        story.append(Paragraph(title, title_style))
        story.append(Paragraph(f"Generated at: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}", body_style))
        story.append(Spacer(1, 20))
        
        # Summary description
        desc = "This report summarizes sentiment, polarity, subjectivity, and emotional profiles extracted from your social media monitors."
        story.append(Paragraph(desc, body_style))
        story.append(Spacer(1, 15))
        
        # Data table
        data = [
            [Paragraph("<b>Metric</b>", body_style), Paragraph("<b>Value</b>", body_style)],
            [Paragraph("Total Mentions/Analyses", body_style), Paragraph(str(stats.get("total", 0)), body_style)],
            [Paragraph("Positive Sentiment", body_style), Paragraph(f"{stats.get('pos_pct', 0.0)}%", body_style)],
            [Paragraph("Neutral Sentiment", body_style), Paragraph(f"{stats.get('neu_pct', 0.0)}%", body_style)],
            [Paragraph("Negative Sentiment", body_style), Paragraph(f"{stats.get('neg_pct', 0.0)}%", body_style)],
            [Paragraph("Average Subjectivity", body_style), Paragraph(f"{stats.get('avg_subj', 0.0)}", body_style)],
            [Paragraph("Average Polarity", body_style), Paragraph(f"{stats.get('avg_pol', 0.0)}", body_style)]
        ]
        
        t = Table(data, colWidths=[200, 200])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#EDE9FE")),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('BOTTOMPADDING', (0,0), (-1,0), 8),
            ('TOPPADDING', (0,0), (-1,-1), 8),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#64748B")),
        ]))
        
        story.append(t)
        doc.build(story)
        return True
    except Exception as e:
        print(f"Failed to generate PDF via ReportLab, writing fallback text: {str(e)}")
        # Fallback to write plain text report if reportlab fails
        with open(file_path, "w") as f:
            f.write(f"SocialPulse AI Report\n{'='*20}\n")
            f.write(f"Generated at: {datetime.utcnow()}\n")
            f.write(f"Total analyses: {stats.get('total')}\n")
            f.write(f"Sentiment: Pos {stats.get('pos_pct')}%, Neu {stats.get('neu_pct')}%, Neg {stats.get('neg_pct')}%\n")
        return True

@router.post("/generate", response_model=ApiResponse)
async def generate_report(
    payload: dict,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    report_type = payload.get("report_type", "dashboard") # "dashboard" or "brand"
    brand_name = payload.get("brand_name")
    
    # 1. Fetch analysis data to calculate metrics
    query = select(Analysis).filter(Analysis.user_id == current_user.id)
    if report_type == "brand" and brand_name:
        query = query.filter(Analysis.input_text.ilike(f"%{brand_name}%"))
        
    result = await db.execute(query)
    analyses = result.scalars().all()
    
    total = len(analyses)
    if total == 0:
        pos_pct = neg_pct = neu_pct = avg_subj = avg_pol = 0.0
    else:
        pos = sum(1 for a in analyses if a.sentiment == "positive")
        neg = sum(1 for a in analyses if a.sentiment == "negative")
        neu = sum(1 for a in analyses if a.sentiment == "neutral")
        pos_pct = round((pos / total) * 100, 1)
        neg_pct = round((neg / total) * 100, 1)
        neu_pct = round((neu / total) * 100, 1)
        avg_subj = round(sum(a.subjectivity for a in analyses) / total, 3)
        avg_pol = round(sum(a.polarity for a in analyses) / total, 3)
        
    stats = {
        "total": total,
        "pos_pct": pos_pct,
        "neg_pct": neg_pct,
        "neu_pct": neu_pct,
        "avg_subj": avg_subj,
        "avg_pol": avg_pol
    }
    
    # 2. Setup path
    report_id = f"report_{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
    file_name = f"{report_id}.pdf"
    file_path = os.path.join(settings.REPORT_DIR, file_name)
    
    # Generate report
    generate_pdf_report(file_path, stats, brand_name)
    
    # 3. Create Report model
    new_report = Report(
        user_id=current_user.id,
        report_type=report_type,
        report_name=f"{brand_name} Sentiment Audit" if brand_name else "Platform Overview Report",
        file_path=file_name
    )
    db.add(new_report)
    await db.commit()
    await db.refresh(new_report)
    
    res = ReportResponse.from_orm(new_report)
    return ApiResponse(
        success=True,
        data=res,
        message="Report generated successfully"
    )

@router.get("", response_model=ApiResponse)
async def get_reports(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Report).filter(Report.user_id == current_user.id).order_by(Report.generated_at.desc())
    result = await db.execute(query)
    reports = result.scalars().all()
    
    res_list = [ReportResponse.from_orm(r) for r in reports]
    return ApiResponse(
        success=True,
        data=res_list,
        message="Reports archives loaded"
    )

@router.get("/{id}/download")
async def download_report_file(
    id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve report metadata
    result = await db.execute(select(Report).filter(Report.id == id, Report.user_id == current_user.id))
    report = result.scalars().first()
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report record not found"
        )
        
    full_path = os.path.join(settings.REPORT_DIR, report.file_path)
    if not os.path.exists(full_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Physical report file not found on disk"
        )
        
    return FileResponse(
        path=full_path,
        media_type="application/pdf",
        filename=report.report_name.replace(" ", "_") + ".pdf"
    )
