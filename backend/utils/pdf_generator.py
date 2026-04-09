from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime
import os

def generate_pdf_report(analysis_data, code, language, filename="code_review_report.pdf"):
    """
    Generate a professional PDF report for code analysis
    
    Args:
        analysis_data: Dictionary containing analysis results
        code: Original code string
        language: Programming language
        filename: Output PDF filename
    
    Returns:
        str: Path to generated PDF file
    """
    # Create reports directory if it doesn't exist
    reports_dir = "/app/backend/reports"
    os.makedirs(reports_dir, exist_ok=True)
    
    filepath = os.path.join(reports_dir, filename)
    
    # Create PDF document
    doc = SimpleDocTemplate(filepath, pagesize=letter)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#667eea'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#764ba2'),
        spaceAfter=12,
        spaceBefore=12
    )
    
    # Title
    story.append(Paragraph("AI Code Review Report", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Metadata
    metadata = [
        ["Language:", language.capitalize()],
        ["Date:", datetime.now().strftime("%Y-%m-%d %H:%M:%S")],
        ["Quality Score:", f"{analysis_data.get('quality_score', 0)}/100"],
    ]
    
    metadata_table = Table(metadata, colWidths=[2*inch, 4*inch])
    metadata_table.setStyle(TableStyle([
        ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
        ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
    ]))
    story.append(metadata_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Quality Score Section
    story.append(Paragraph("Quality Metrics", heading_style))
    metrics_data = [
        ["Metric", "Value"],
        ["Complexity", str(analysis_data.get('complexity', 0))],
        ["Functions", str(analysis_data.get('analysis', {}).get('num_functions', 0))],
        ["Loops", str(analysis_data.get('analysis', {}).get('loops', 0))],
        ["Conditionals", str(analysis_data.get('analysis', {}).get('conditionals', 0))],
    ]
    
    metrics_table = Table(metrics_data, colWidths=[3*inch, 3*inch])
    metrics_table.setStyle(TableStyle([
        ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 12),
        ('FONT', (0, 1), (-1, -1), 'Helvetica', 10),
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#667eea')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f5f5')]),
    ]))
    story.append(metrics_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Bug Prediction
    story.append(Paragraph("Bug Analysis", heading_style))
    bug_text = f"""
    <b>Prediction:</b> {analysis_data.get('bugs_prediction', 'N/A')}<br/>
    <b>Confidence:</b> {analysis_data.get('bugs_confidence', 0)}%
    """
    story.append(Paragraph(bug_text, styles['Normal']))
    story.append(Spacer(1, 0.2*inch))
    
    # AI Suggestions sections
    ai_suggestions = analysis_data.get('ai_suggestions', {})
    
    if isinstance(ai_suggestions, dict):
        # Bugs & Issues
        if ai_suggestions.get('bugs'):
            story.append(Paragraph("🐛 Bugs & Issues", heading_style))
            for bug in ai_suggestions['bugs']:
                story.append(Paragraph(f"• {bug}", styles['Normal']))
            story.append(Spacer(1, 0.2*inch))
        
        # Security Issues
        if ai_suggestions.get('security'):
            story.append(Paragraph("🔒 Security Issues", heading_style))
            for sec in ai_suggestions['security']:
                story.append(Paragraph(f"• {sec}", styles['Normal']))
            story.append(Spacer(1, 0.2*inch))
        
        # Optimizations
        if ai_suggestions.get('optimizations'):
            story.append(Paragraph("⚡ Optimization Suggestions", heading_style))
            for opt in ai_suggestions['optimizations']:
                story.append(Paragraph(f"• {opt}", styles['Normal']))
            story.append(Spacer(1, 0.2*inch))
    
    # Page break before code
    story.append(PageBreak())
    
    # Original Code
    story.append(Paragraph("Original Code", heading_style))
    code_style = ParagraphStyle(
        'Code',
        parent=styles['Code'],
        fontSize=8,
        leftIndent=10,
        rightIndent=10,
        spaceBefore=5,
        spaceAfter=5
    )
    # Escape HTML and limit code length
    code_display = code[:2000] + ("..." if len(code) > 2000 else "")
    story.append(Paragraph(f"<pre>{code_display}</pre>", code_style))
    
    # Build PDF
    doc.build(story)
    
    return filepath
