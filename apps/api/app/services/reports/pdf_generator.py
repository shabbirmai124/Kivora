import csv
import io
from datetime import datetime, timezone

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.models.action import ActionItem
from app.models.assessment import RiskAssessment
from app.models.property import Property
from app.models.user import Organization


def generate_property_pdf_bytes(
    *,
    organization: Organization,
    prop: Property,
    assessment: RiskAssessment | None,
    actions: list[ActionItem],
) -> bytes:
    """Render an auditable multi-section Property Environmental Resilience Report in PDF format."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=LETTER,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
        title=f"Kivora Resilience Report - {prop.name}",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "KivoraTitle",
        parent=styles["Heading1"],
        fontSize=18,
        textColor=colors.HexColor("#064E3B"),
        spaceAfter=6,
    )
    h2_style = ParagraphStyle(
        "KivoraH2",
        parent=styles["Heading2"],
        fontSize=12,
        textColor=colors.HexColor("#0F172A"),
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "KivoraBody",
        parent=styles["Normal"],
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#1E293B"),
    )

    story = []
    story.append(Paragraph("KIVORA — Property Environmental Risk & Resilience Report", title_style))
    story.append(
        Paragraph(
            f"<b>Organization:</b> {organization.name} &nbsp;|&nbsp; "
            f"<b>Generated:</b> {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}",
            body_style,
        )
    )
    story.append(Spacer(1, 10))

    # Property profile table
    story.append(Paragraph("1. Property & Structural Profile", h2_style))
    profile_rows = [
        ["Property Name", prop.name, "Building Type", prop.building_type.replace("_", " ").title()],
        ["Location", f"{prop.city}, {prop.country}".strip(", ") or "Coordinates Only", "Coordinates", f"{prop.latitude:.4f}, {prop.longitude:.4f}"],
        ["Ground Elevation", f"{prop.ground_floor_elevation_m:.2f} m", "Basement", "Yes" if prop.has_basement else "No"],
        ["Drainage Condition", prop.drainage_condition.title(), "Backup Power", "Yes" if prop.backup_power else "No"],
        ["Roof Type", prop.roof_type.replace("_", " ").title(), "Occupants", str(prop.occupants_count)],
    ]
    profile_table = Table(profile_rows, colWidths=[1.35 * inch, 2.2 * inch, 1.3 * inch, 2.25 * inch])
    profile_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F1F5F9")),
                ("BACKGROUND", (2, 0), (2, -1), colors.HexColor("#F1F5F9")),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(profile_table)

    # Risk Assessment section
    story.append(Paragraph("2. Multi-Hazard Exposure Indicators", h2_style))
    if assessment:
        story.append(Paragraph(assessment.summary, body_style))
        story.append(Spacer(1, 6))
        hazard_rows = [
            ["Hazard Category", "Score (0-100)", "Exposure Tier", "Confidence"],
            ["Composite Overall", f"{assessment.overall_score:.1f}", assessment.overall_tier.upper(), assessment.confidence_level.upper()],
            ["Flood", f"{assessment.flood_score:.1f}", assessment.flood_tier.upper(), "-"],
            ["Extreme Heat", f"{assessment.heat_score:.1f}", assessment.heat_tier.upper(), "-"],
            ["Storm & Wind", f"{assessment.storm_score:.1f}", assessment.storm_tier.upper(), "-"],
            ["Drought & Water Stress", f"{assessment.drought_score:.1f}", assessment.drought_tier.upper(), "-"],
        ]
        hazard_table = Table(hazard_rows, colWidths=[2.3 * inch, 1.4 * inch, 1.7 * inch, 1.7 * inch])
        hazard_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#064E3B")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(hazard_table)

        story.append(Paragraph("3. Data Provenance & Measured Observations", h2_style))
        obs_rows = [["Provider", "Category", "Metric", "Value", "Quality"]]
        for obs in assessment.observations[:12]:
            val_str = f"{obs.metric_value} {obs.metric_unit}" if obs.metric_value is not None else "Unavailable"
            obs_rows.append(
                [
                    obs.provider_name[:28],
                    obs.data_category,
                    obs.metric_name[:28],
                    val_str[:18],
                    obs.quality_status,
                ]
            )
        obs_table = Table(obs_rows, colWidths=[1.8 * inch, 1.2 * inch, 1.8 * inch, 1.4 * inch, 0.9 * inch])
        obs_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E293B")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 7.8),
                    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
                    ("TOPPADDING", (0, 0), (-1, -1), 4),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ]
            )
        )
        story.append(obs_table)
    else:
        story.append(Paragraph("No assessment has been executed for this property yet.", body_style))

    # Action Plan section
    story.append(Paragraph("4. Prioritized Resilience Action Plan", h2_style))
    if actions:
        action_rows = [["Priority", "Hazard", "Action Title", "Est. Cost", "Status"]]
        for act in actions[:15]:
            cost_str = f"{act.currency_code} {int(act.estimated_cost_min)}-{int(act.estimated_cost_max)}"
            action_rows.append(
                [
                    act.priority.upper(),
                    act.hazard_category.title(),
                    act.title[:48],
                    cost_str,
                    act.status.replace("_", " ").title(),
                ]
            )
        action_table = Table(action_rows, colWidths=[0.85 * inch, 0.85 * inch, 3.15 * inch, 1.2 * inch, 1.05 * inch])
        action_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#064E3B")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
                    ("TOPPADDING", (0, 0), (-1, -1), 4),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ]
            )
        )
        story.append(action_table)
    else:
        story.append(Paragraph("No resilience action items recorded.", body_style))

    story.append(Spacer(1, 14))
    story.append(
        Paragraph(
            "<b>Scope & Non-Emergency Notice:</b> This report contains analytical exposure indicators derived from "
            "attributed public environmental feeds (Open-Meteo, Copernicus GloFAS, OpenStreetMap) and user-supplied "
            "facility inputs. It is not a certified engineering audit and never replaces official government emergency alerts.",
            ParagraphStyle("Disclaimer", parent=body_style, fontSize=8, textColor=colors.HexColor("#475569")),
        )
    )

    doc.build(story)
    return buffer.getvalue()


def generate_property_csv(
    *,
    prop: Property,
    assessment: RiskAssessment | None,
    actions: list[ActionItem],
) -> str:
    """Export property risk metrics and action items as RFC 4180 CSV."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Section", "Key / Title", "Category", "Value / Priority", "Unit / Cost Range", "Status / Quality"])
    writer.writerow(["Property", prop.name, prop.building_type, f"{prop.latitude},{prop.longitude}", prop.country, "active"])

    if assessment:
        writer.writerow(["Assessment", "Overall Risk Score", "composite", assessment.overall_score, "0-100", assessment.overall_tier])
        writer.writerow(["Assessment", "Flood Score", "flood", assessment.flood_score, "0-100", assessment.flood_tier])
        writer.writerow(["Assessment", "Heat Score", "heat", assessment.heat_score, "0-100", assessment.heat_tier])
        writer.writerow(["Assessment", "Storm Score", "storm", assessment.storm_score, "0-100", assessment.storm_tier])
        writer.writerow(["Assessment", "Drought Score", "drought", assessment.drought_score, "0-100", assessment.drought_tier])
        for obs in assessment.observations:
            writer.writerow(
                ["Observation", obs.metric_name, obs.provider_name, obs.metric_value, obs.metric_unit, obs.quality_status]
            )

    for act in actions:
        writer.writerow(
            [
                "Action",
                act.title,
                act.hazard_category,
                act.priority,
                f"{act.currency_code} {act.estimated_cost_min}-{act.estimated_cost_max}",
                act.status,
            ]
        )
    return output.getvalue()
