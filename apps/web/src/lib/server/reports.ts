import type {
  ActionRecord,
  AssessmentRecord,
  ObservationRecord,
  OrganizationRecord,
  PropertyRecord,
} from "./store";

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generatePropertyCsv(params: {
  prop: PropertyRecord;
  assessment: AssessmentRecord | null;
  observations: ObservationRecord[];
  actions: ActionRecord[];
}): string {
  const { prop, assessment, observations, actions } = params;
  const rows: Array<Array<string | number | null>> = [
    ["Section", "Key / Title", "Category", "Value / Priority", "Unit / Cost Range", "Status / Quality"],
    [
      "Property",
      prop.name,
      prop.building_type,
      `${prop.latitude},${prop.longitude}`,
      prop.country,
      "active",
    ],
  ];

  if (assessment) {
    rows.push(["Assessment", "Overall Risk Score", "composite", assessment.overall_score, "0-100", assessment.overall_tier]);
    rows.push(["Assessment", "Flood Score", "flood", assessment.flood_score, "0-100", assessment.flood_tier]);
    rows.push(["Assessment", "Heat Score", "heat", assessment.heat_score, "0-100", assessment.heat_tier]);
    rows.push(["Assessment", "Storm Score", "storm", assessment.storm_score, "0-100", assessment.storm_tier]);
    rows.push(["Assessment", "Drought Score", "drought", assessment.drought_score, "0-100", assessment.drought_tier]);
    for (const obs of observations) {
      rows.push(["Observation", obs.metric_name, obs.provider_name, obs.metric_value, obs.metric_unit, obs.quality_status]);
    }
  }

  for (const act of actions) {
    rows.push([
      "Action",
      act.title,
      act.hazard_category,
      act.priority,
      `${act.currency_code} ${act.estimated_cost_min}-${act.estimated_cost_max}`,
      act.status,
    ]);
  }

  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

function pdfEscape(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapLine(text: string, maxChars = 92): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += " " + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function generatePropertyPdfBytes(params: {
  organization: OrganizationRecord;
  prop: PropertyRecord;
  assessment: AssessmentRecord | null;
  observations: ObservationRecord[];
  actions: ActionRecord[];
}): Buffer {
  const { organization, prop, assessment, observations, actions } = params;

  interface StyledLine {
    text: string;
    bold?: boolean;
    size?: number;
    spaceBefore?: number;
  }

  const lines: StyledLine[] = [];
  lines.push({ text: "KIVORA - Property Environmental Risk & Resilience Report", bold: true, size: 15 });
  lines.push({
    text: `Organization: ${organization.name} | Generated: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
    size: 9,
  });

  lines.push({ text: "1. Property & Structural Profile", bold: true, size: 12, spaceBefore: 10 });
  lines.push({
    text: `Property: ${prop.name} | Type: ${prop.building_type.replace(/_/g, " ")} | Location: ${
      [prop.city, prop.country].filter(Boolean).join(", ") || "Coordinates Only"
    }`,
    size: 9,
  });
  lines.push({
    text: `Coordinates: ${prop.latitude.toFixed(4)}, ${prop.longitude.toFixed(4)} | Ground Elevation: ${prop.ground_floor_elevation_m.toFixed(2)} m | Basement: ${prop.has_basement ? "Yes" : "No"}`,
    size: 9,
  });
  lines.push({
    text: `Drainage: ${prop.drainage_condition} | Roof: ${prop.roof_type.replace(/_/g, " ")} | Backup Power: ${prop.backup_power ? "Yes" : "No"} | Occupants: ${prop.occupants_count}`,
    size: 9,
  });

  lines.push({ text: "2. Multi-Hazard Exposure Indicators", bold: true, size: 12, spaceBefore: 10 });
  if (assessment) {
    for (const part of wrapLine(assessment.summary, 94)) {
      lines.push({ text: part, size: 9 });
    }
    lines.push({
      text: `Composite Overall: ${assessment.overall_score.toFixed(1)}/100 (${assessment.overall_tier.toUpperCase()}) | Confidence: ${assessment.confidence_level.toUpperCase()}`,
      bold: true,
      size: 9,
    });
    lines.push({
      text: `Flood: ${assessment.flood_score.toFixed(1)} (${assessment.flood_tier.toUpperCase()}) | Heat: ${assessment.heat_score.toFixed(1)} (${assessment.heat_tier.toUpperCase()}) | Storm: ${assessment.storm_score.toFixed(1)} (${assessment.storm_tier.toUpperCase()}) | Drought: ${assessment.drought_score.toFixed(1)} (${assessment.drought_tier.toUpperCase()})`,
      size: 9,
    });

    lines.push({ text: "3. Data Provenance & Measured Observations", bold: true, size: 12, spaceBefore: 10 });
    for (const obs of observations.slice(0, 12)) {
      const valStr = obs.metric_value !== null ? `${obs.metric_value} ${obs.metric_unit}` : "Unavailable";
      lines.push({
        text: `- ${obs.provider_name} | ${obs.metric_name}: ${valStr} [${obs.data_category}, ${obs.quality_status}]`,
        size: 8.5,
      });
    }
  } else {
    lines.push({ text: "No assessment has been executed for this property yet.", size: 9 });
  }

  lines.push({ text: "4. Prioritized Resilience Action Plan", bold: true, size: 12, spaceBefore: 10 });
  if (actions.length > 0) {
    for (const act of actions.slice(0, 15)) {
      const costStr = `${act.currency_code} ${Math.round(act.estimated_cost_min)}-${Math.round(act.estimated_cost_max)}`;
      for (const wrapped of wrapLine(
        `[${act.priority.toUpperCase()}] ${act.title} (${act.hazard_category}, ${costStr}) - Status: ${act.status.replace(/_/g, " ")}`,
        92
      )) {
        lines.push({ text: wrapped, size: 8.5 });
      }
    }
  } else {
    lines.push({ text: "No resilience action items recorded.", size: 9 });
  }

  lines.push({ text: "Scope & Non-Emergency Notice", bold: true, size: 10, spaceBefore: 10 });
  for (const wrapped of wrapLine(
    "This report contains analytical exposure indicators derived from attributed public environmental feeds (Open-Meteo, Copernicus GloFAS, OpenStreetMap) and user-supplied facility inputs. It is not a certified engineering audit and never replaces official government emergency alerts.",
    95
  )) {
    lines.push({ text: wrapped, size: 8 });
  }

  // Paginate lines onto Letter pages (612 x 792 pt)
  const pages: string[][] = [[]];
  let y = 748;
  for (const line of lines) {
    const size = line.size || 9;
    const step = size + 4 + (line.spaceBefore || 0);
    if (y - step < 48) {
      pages.push([]);
      y = 748;
    }
    y -= line.spaceBefore || 0;
    const font = line.bold ? "F2" : "F1";
    pages[pages.length - 1].push(
      `BT /${font} ${size} Tf 48 ${y.toFixed(1)} Td (${pdfEscape(line.text)}) Tj ET`
    );
    y -= size + 4;
  }

  // Build minimal valid PDF 1.4 object graph
  const objects: string[] = [];
  const pageObjNums: number[] = [];
  const contentObjNums: number[] = [];

  // 1 = Catalog, 2 = Pages, 3 = F1 Helvetica, 4 = F2 Helvetica-Bold
  const firstPageObj = 5;
  for (let i = 0; i < pages.length; i++) {
    pageObjNums.push(firstPageObj + i * 2);
    contentObjNums.push(firstPageObj + i * 2 + 1);
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pages.length} >>\nendobj\n`
  );
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  for (let i = 0; i < pages.length; i++) {
    const streamBody = pages[i].join("\n");
    objects.push(
      `${pageObjNums[i]} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjNums[i]} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObjNums[i]} 0 obj\n<< /Length ${Buffer.byteLength(streamBody, "utf-8")} >>\nstream\n${streamBody}\nendstream\nendobj\n`
    );
  }

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf-8"));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf-8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf-8");
}
