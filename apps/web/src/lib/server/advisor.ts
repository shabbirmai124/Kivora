import type { AdvisorAnswerResponse, CitationItem } from "@/lib/types";
import type { ActionRecord, AssessmentRecord, ObservationRecord, PropertyRecord } from "./store";

interface GuidanceDocument {
  source_id: string;
  hazard: string;
  title: string;
  organization: string;
  url: string;
  keywords: string[];
  excerpt: string;
}

const GUIDANCE_CORPUS: GuidanceDocument[] = [
  {
    source_id: "UNDRR-FLOOD-01",
    hazard: "flood",
    title: "Small Business Flood Preparedness & Inventory Protection",
    organization: "UNDRR / PreventionWeb",
    url: "https://www.preventionweb.net/",
    keywords: ["flood", "water", "drain", "drainage", "inventory", "basement", "shop", "warehouse", "elevation", "rain"],
    excerpt:
      "Prioritize low-cost physical barriers first: clear perimeter storm drains, elevate critical stock " +
      "and electrical panels above local floor flood depth, install backflow valves on basements, and " +
      "keep waterproof records of suppliers and insurance.",
  },
  {
    source_id: "FEMA-UTIL-02",
    hazard: "flood",
    title: "Protecting Building Utility Systems From Flood Damage",
    organization: "FEMA",
    url: "https://www.fema.gov/",
    keywords: ["electrical", "panel", "generator", "utility", "pump", "flood", "basement", "equipment"],
    excerpt:
      "Elevating electrical switchgear, HVAC compressors, and backup generators above the base flood elevation " +
      "prevents prolonged downtime and post-flood replacement losses.",
  },
  {
    source_id: "WHO-HEAT-03",
    hazard: "heat",
    title: "Heat-Health Action Plans & Workplace Cooling Guidance",
    organization: "World Health Organization (WHO)",
    url: "https://www.who.int/",
    keywords: ["heat", "temperature", "hot", "roof", "cooling", "staff", "worker", "hydration", "thermal"],
    excerpt:
      "Combine building thermal mitigation (reflective coatings, night flushing, shading, insulation) with " +
      "operational protocols such as scheduled hydration, shaded rest periods, and early alerts during heatwaves.",
  },
  {
    source_id: "READY-STORM-04",
    hazard: "storm",
    title: "Severe Weather & Power Continuity Planning for Businesses",
    organization: "Ready.gov / Red Cross Preparedness",
    url: "https://www.ready.gov/business",
    keywords: ["storm", "wind", "gust", "typhoon", "cyclone", "power", "outage", "backup", "generator", "roof"],
    excerpt:
      "Secure exterior signage, verify roof fasteners prior to storm seasons, protect critical circuits with " +
      "surge suppression and tested backup power, and define safe shutdown procedures.",
  },
  {
    source_id: "IPCC-DROUGHT-05",
    hazard: "drought",
    title: "Operational Water Stress & Drought Adaptation Options",
    organization: "IPCC AR6 Working Group II",
    url: "https://www.ipcc.ch/",
    keywords: ["drought", "water", "dry", "shortage", "storage", "conservation", "irrigation", "farm"],
    excerpt:
      "Reduce vulnerability to dry periods through leak detection, rainwater capture where safe, " +
      "buffered water storage capacity, and demand scheduling for critical operations.",
  },
  {
    source_id: "ISO-CONT-06",
    hazard: "general",
    title: "Organizational Resilience & Emergency Alert Governance",
    organization: "UNDRR / ISO 22301 Principles",
    url: "https://www.preventionweb.net/",
    keywords: ["plan", "priority", "emergency", "alert", "team", "checklist", "evidence", "organization", "prepare"],
    excerpt:
      "Assign clear owners and target deadlines for mitigation tasks, monitor official government meteorological " +
      "alerts separately from analytical tools, and verify completed actions with documented evidence.",
  },
];

const ADVISOR_DISCLAIMER =
  "Guidance is synthesized from verified property assessment records and public resilience frameworks. " +
  "Kivora does not issue official forecasts, risk probabilities, or emergency evacuation orders.";

function rankHazards(assessment: AssessmentRecord | null): string[] {
  if (!assessment) return ["flood", "heat", "storm", "drought"];
  return [
    ["flood", assessment.flood_score] as const,
    ["heat", assessment.heat_score] as const,
    ["storm", assessment.storm_score] as const,
    ["drought", assessment.drought_score] as const,
  ]
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
}

function retrieveRelevantGuidance(
  question: string,
  dominantHazards: string[],
  topK = 3
): GuidanceDocument[] {
  const tokens = new Set(
    question
      .split(/\s+/)
      .map((t) => t.replace(/^[.,?!:;()[\]"']+|[.,?!:;()[\]"']+$/g, "").toLowerCase())
      .filter((t) => t.length > 2)
  );

  const scored = GUIDANCE_CORPUS.map((doc) => {
    let score = 0;
    for (const kw of doc.keywords) {
      if (tokens.has(kw) || Array.from(tokens).some((t) => t.includes(kw))) {
        score += 2.0;
      }
    }
    const idx = dominantHazards.indexOf(doc.hazard);
    if (idx !== -1) {
      score += Math.max(0.5, 2.5 - idx * 0.6);
    }
    if (doc.hazard === "general") {
      score += 0.4;
    }
    return { score, doc };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map((s) => s.doc);
}

function formatObservedMetrics(observations: ObservationRecord[]): string[] {
  return observations
    .filter((obs) => obs.quality_status === "ok" && obs.metric_value !== null)
    .map(
      (obs) =>
        `${obs.metric_name}: ${obs.metric_value} ${obs.metric_unit} ` +
        `(${obs.provider_name}, ${obs.data_category}, ${obs.observed_at.slice(0, 10)})`
    );
}

function buildDeterministicAnswer(params: {
  prop: PropertyRecord;
  assessment: AssessmentRecord | null;
  openActions: ActionRecord[];
  docs: GuidanceDocument[];
  observedLines: string[];
}): string {
  const { prop, assessment, openActions, docs, observedLines } = params;
  const sections: string[] = [];

  sections.push(
    `Property context: ${prop.name} (${prop.building_type.replace(/_/g, " ")}) in ` +
      `${prop.city || "registered coordinates"} (${prop.latitude.toFixed(3)}, ${prop.longitude.toFixed(3)}).`
  );

  if (assessment) {
    sections.push(
      `Latest assessment (${assessment.assessed_at.slice(0, 10)}, confidence: ${assessment.confidence_level}): ` +
        `Overall ${assessment.overall_tier.toUpperCase()} (${assessment.overall_score}/100) — ` +
        `Flood ${assessment.flood_score}/100 (${assessment.flood_tier}), ` +
        `Heat ${assessment.heat_score}/100 (${assessment.heat_tier}), ` +
        `Storm ${assessment.storm_score}/100 (${assessment.storm_tier}), ` +
        `Drought ${assessment.drought_score}/100 (${assessment.drought_tier}).`
    );
    if (observedLines.length > 0) {
      sections.push(`Observed inputs: ${observedLines.slice(0, 4).join("; ")}.`);
    }
  } else {
    sections.push(
      "No environmental assessment has been executed yet for this property. " +
        "Run a live assessment first so hazard indicators reflect measured weather and hydrological data."
    );
  }

  const vulnNotes: string[] = [];
  if (prop.has_basement) vulnNotes.push("basement present");
  if (prop.ground_floor_elevation_m <= 0.5) {
    vulnNotes.push(`low ground-floor elevation (${prop.ground_floor_elevation_m.toFixed(2)}m)`);
  }
  if (prop.drainage_condition === "poor" || prop.drainage_condition === "unknown") {
    vulnNotes.push(`drainage condition '${prop.drainage_condition}'`);
  }
  if (!prop.backup_power) vulnNotes.push("no backup power");
  if (vulnNotes.length > 0) {
    sections.push(`Key structural vulnerability factors recorded: ${vulnNotes.join(", ")}.`);
  }

  if (openActions.length > 0) {
    const topTasks = openActions
      .slice(0, 3)
      .map((a) => `[${a.priority.toUpperCase()}] ${a.title}`)
      .join("; ");
    sections.push(`Top open actions for your team: ${topTasks}.`);
  }

  const guidanceLines = docs.map(
    (doc) => `- [${doc.source_id}] ${doc.title} (${doc.organization}): ${doc.excerpt}`
  );
  sections.push(`Evidence-grounded guidance:\n${guidanceLines.join("\n")}`);

  return sections.join("\n\n");
}

export async function answerPropertyQuestion(params: {
  question: string;
  prop: PropertyRecord;
  assessment: AssessmentRecord | null;
  observations: ObservationRecord[];
  openActions: ActionRecord[];
}): Promise<AdvisorAnswerResponse> {
  const { question, prop, assessment, observations, openActions } = params;
  const ranked = rankHazards(assessment);
  const docs = retrieveRelevantGuidance(question, ranked, 3);
  const observedLines = formatObservedMetrics(observations);

  const deterministicText = buildDeterministicAnswer({
    prop,
    assessment,
    openActions,
    docs,
    observedLines,
  });

  let answerText = deterministicText;
  let synthesisMode = "deterministic_grounded_rag";
  const llmPrompt = `User Question: ${question}\n\nVerified Context:\n${deterministicText}`;

  const openaiKey = (process.env.OPENAI_API_KEY || "").trim();
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  const openaiModel = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const geminiModel = process.env.GEMINI_MODEL || "gemini-2.0-flash";

  if (openaiKey) {
    try {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: openaiModel,
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content:
                "You are Kivora AI Advisor. Answer concisely using ONLY the provided property data, " +
                "measured observations, and cited reference snippets. Never invent risk probabilities, " +
                "forecasts, or emergency instructions. Cite sources as [SOURCE_ID].",
            },
            { role: "user", content: llmPrompt },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const out = data.choices?.[0]?.message?.content?.trim();
        if (out) {
          answerText = out;
          synthesisMode = `openai:${openaiModel}`;
        }
      }
    } catch {
      synthesisMode = "deterministic_grounded_rag";
    }
  } else if (geminiKey) {
    try {
      const url = new URL(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`
      );
      url.searchParams.set("key", geminiKey);
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    "You are Kivora AI Advisor. Answer concisely using ONLY the provided property data, " +
                    "measured observations, and cited reference snippets. Never invent probabilities or " +
                    "forecasts. Cite sources as [SOURCE_ID].\n\n" +
                    llmPrompt,
                },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const out = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (out) {
          answerText = out;
          synthesisMode = `gemini:${geminiModel}`;
        }
      }
    } catch {
      synthesisMode = "deterministic_grounded_rag";
    }
  }

  const citations: CitationItem[] = docs.map((doc) => ({
    source_id: doc.source_id,
    title: doc.title,
    organization: doc.organization,
    url: doc.url,
    excerpt: doc.excerpt,
    evidence_type: "public_guidance",
  }));

  return {
    answer: answerText,
    synthesis_mode: synthesisMode,
    property_id: prop.id,
    assessment_id: assessment ? assessment.id : null,
    citations,
    observed_metrics_used: observedLines.slice(0, 6),
    disclaimer: ADVISOR_DISCLAIMER,
  };
}
