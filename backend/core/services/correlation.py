import re
from itertools import combinations

IDENTIFIER_PATTERN = re.compile(r"\b(?:TX|ORD|PAY|CHK|REQ|USR)-[A-Z0-9-]{3,}\b", re.IGNORECASE)


def _evidence_text(item):
    parts = [item.reference, item.source, item.description]
    if isinstance(item.content, dict):
        parts.extend(str(value) for value in item.content.values())
    return " ".join(parts)


def _identifiers(item):
    return {value.upper() for value in IDENTIFIER_PATTERN.findall(_evidence_text(item))}


def analyze_case(case):
    """Build an explainable evidence graph and a deterministic event timeline."""
    evidence = list(case.evidence.all().order_by("occurred_at"))
    events = list(case.events.select_related("evidence").order_by("occurred_at"))

    nodes = [{
        "id": str(item.id),
        "reference": item.reference,
        "kind": item.kind,
        "source": item.source,
        "occurred_at": item.occurred_at.isoformat(),
        "identifiers": sorted(_identifiers(item)),
    } for item in evidence]

    edges = []
    for left, right in combinations(evidence, 2):
        shared = sorted(_identifiers(left) & _identifiers(right))
        seconds = abs((right.occurred_at - left.occurred_at).total_seconds())
        reason = None
        strength = 0.0
        if shared:
            reason, strength = "shared_identifier", 0.95
        elif left.source == right.source:
            reason, strength = "same_source", 0.55
        elif seconds <= 120:
            reason, strength = "temporal_proximity", 0.35
        elif seconds <= 600:
            reason, strength = "nearby_in_time", 0.18
        if reason:
            edges.append({
                "source": str(left.id),
                "target": str(right.id),
                "reason": reason,
                "strength": strength,
                "shared_identifiers": shared,
                "time_delta_seconds": int(seconds),
            })

    hypotheses = []
    for hypothesis in case.hypotheses.prefetch_related("evidence_links__evidence"):
        links = list(hypothesis.evidence_links.select_related("evidence").all())
        supports = sum(1 for link in links if link.stance == "supports")
        contradicts = sum(1 for link in links if link.stance == "contradicts")
        total = supports + contradicts
        confidence = round((supports / total) * 100, 1) if total else float(hypothesis.confidence)
        linked_evidence = [{
            "id": str(link.evidence.id),
            "reference": link.evidence.reference,
            "kind": link.evidence.kind,
            "source": link.evidence.source,
            "occurred_at": link.evidence.occurred_at.isoformat(),
            "description": link.evidence.description,
            "stance": link.stance,
            "rationale": link.rationale,
        } for link in links]
        hypotheses.append({
            "id": str(hypothesis.id),
            "title": hypothesis.title,
            "explanation": hypothesis.explanation,
            "is_primary": hypothesis.is_primary,
            "supporting_evidence": supports,
            "contradicting_evidence": contradicts,
            "confidence": confidence,
            "evidence_links": linked_evidence,
        })

    ranked_hypotheses = sorted(hypotheses, key=lambda item: item["confidence"], reverse=True)
    leading = ranked_hypotheses[0] if ranked_hypotheses else None
    if leading:
        confidence = leading["confidence"]
        confidence_band = "strong" if confidence >= 80 else "moderate" if confidence >= 60 else "limited"
        findings = {
            "status": "preliminary",
            "root_cause_candidate": leading["title"],
            "confidence": confidence,
            "confidence_band": confidence_band,
            "supporting_evidence": leading["supporting_evidence"],
            "contradicting_evidence": leading["contradicting_evidence"],
            "basis": "supporting evidence divided by all linked supporting and contradicting evidence",
        }
    else:
        findings = {
            "status": "insufficient_evidence",
            "root_cause_candidate": None,
            "confidence": 0,
            "confidence_band": "unrated",
            "supporting_evidence": 0,
            "contradicting_evidence": 0,
            "basis": "No hypothesis has been linked to evidence.",
        }

    timeline = [{
        "id": str(event.id),
        "occurred_at": event.occurred_at.isoformat(),
        "service": event.service,
        "event_type": event.event_type,
        "title": event.title,
        "detail": event.detail,
        "evidence_reference": event.evidence.reference if event.evidence else None,
    } for event in events]

    return {
        "case_reference": case.reference,
        "is_demo": case.is_demo,
        "timeline": timeline,
        "graph": {"nodes": nodes, "edges": edges},
        "hypotheses": hypotheses,
        "findings": findings,
        "summary": {
            "evidence_count": len(nodes),
            "event_count": len(timeline),
            "relationship_count": len(edges),
            "hypothesis_count": len(hypotheses),
            "method": "deterministic_rules",
        },
    }
