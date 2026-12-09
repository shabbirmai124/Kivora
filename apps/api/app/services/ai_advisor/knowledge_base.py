from dataclasses import dataclass


@dataclass(frozen=True)
class GuidanceDocument:
    source_id: str
    hazard: str
    title: str
    organization: str
    url: str
    keywords: tuple[str, ...]
    excerpt: str


GUIDANCE_CORPUS: tuple[GuidanceDocument, ...] = (
    GuidanceDocument(
        source_id="UNDRR-FLOOD-01",
        hazard="flood",
        title="Small Business Flood Preparedness & Inventory Protection",
        organization="UNDRR / PreventionWeb",
        url="https://www.preventionweb.net/",
        keywords=("flood", "water", "drain", "drainage", "inventory", "basement", "shop", "warehouse", "elevation", "rain"),
        excerpt=(
            "Prioritize low-cost physical barriers first: clear perimeter storm drains, elevate critical stock "
            "and electrical panels above local floor flood depth, install backflow valves on basements, and "
            "keep waterproof records of suppliers and insurance."
        ),
    ),
    GuidanceDocument(
        source_id="FEMA-UTIL-02",
        hazard="flood",
        title="Protecting Building Utility Systems From Flood Damage",
        organization="FEMA",
        url="https://www.fema.gov/",
        keywords=("electrical", "panel", "generator", "utility", "pump", "flood", "basement", "equipment"),
        excerpt=(
            "Elevating electrical switchgear, HVAC compressors, and backup generators above the base flood elevation "
            "prevents prolonged downtime and post-flood replacement losses."
        ),
    ),
    GuidanceDocument(
        source_id="WHO-HEAT-03",
        hazard="heat",
        title="Heat-Health Action Plans & Workplace Cooling Guidance",
        organization="World Health Organization (WHO)",
        url="https://www.who.int/",
        keywords=("heat", "temperature", "hot", "roof", "cooling", "staff", "worker", "hydration", "thermal"),
        excerpt=(
            "Combine building thermal mitigation (reflective coatings, night flushing, shading, insulation) with "
            "operational protocols such as scheduled hydration, shaded rest periods, and early alerts during heatwaves."
        ),
    ),
    GuidanceDocument(
        source_id="READY-STORM-04",
        hazard="storm",
        title="Severe Weather & Power Continuity Planning for Businesses",
        organization="Ready.gov / Red Cross Preparedness",
        url="https://www.ready.gov/business",
        keywords=("storm", "wind", "gust", "typhoon", "cyclone", "power", "outage", "backup", "generator", "roof"),
        excerpt=(
            "Secure exterior signage, verify roof fasteners prior to storm seasons, protect critical circuits with "
            "surge suppression and tested backup power, and define safe shutdown procedures."
        ),
    ),
    GuidanceDocument(
        source_id="IPCC-DROUGHT-05",
        hazard="drought",
        title="Operational Water Stress & Drought Adaptation Options",
        organization="IPCC AR6 Working Group II",
        url="https://www.ipcc.ch/",
        keywords=("drought", "water", "dry", "shortage", "storage", "conservation", "irrigation", "farm"),
        excerpt=(
            "Reduce vulnerability to dry periods through leak detection, rainwater capture where safe, "
            "buffered water storage capacity, and demand scheduling for critical operations."
        ),
    ),
    GuidanceDocument(
        source_id="ISO-CONT-06",
        hazard="general",
        title="Organizational Resilience & Emergency Alert Governance",
        organization="UNDRR / ISO 22301 Principles",
        url="https://www.preventionweb.net/",
        keywords=("plan", "priority", "emergency", "alert", "team", "checklist", "evidence", "organization", "prepare"),
        excerpt=(
            "Assign clear owners and target deadlines for mitigation tasks, monitor official government meteorological "
            "alerts separately from analytical tools, and verify completed actions with documented evidence."
        ),
    ),
)


def retrieve_relevant_guidance(
    question: str,
    dominant_hazards: list[str],
    top_k: int = 3,
) -> list[GuidanceDocument]:
    """Score and return top guidance documents matching the question and property hazard profile."""
    tokens = {tok.strip(".,?!:;()[]\"'").lower() for tok in question.split() if len(tok) > 2}

    scored: list[tuple[float, GuidanceDocument]] = []
    for doc in GUIDANCE_CORPUS:
        score = 0.0
        for kw in doc.keywords:
            if kw in tokens or any(kw in t for t in tokens):
                score += 2.0
        if doc.hazard in dominant_hazards:
            idx = dominant_hazards.index(doc.hazard)
            score += max(0.5, 2.5 - idx * 0.6)
        if doc.hazard == "general":
            score += 0.4
        scored.append((score, doc))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [doc for _, doc in scored[:top_k]]
