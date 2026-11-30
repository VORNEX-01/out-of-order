from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import Evidence, Hypothesis, HypothesisEvidence, IncidentCase, IncidentEvent

class Command(BaseCommand):
    help = "Create the clearly labelled illustrative OUT OF ORDER incident dataset."

    def handle(self, *args, **options):
        now = timezone.now()
        case_specs = [
            {
                "reference": "INC-0248", "title": "The duplicate charge", "category": "PAYMENT INTEGRITY",
                "severity": "critical", "status": "in_review", "offset": 2,
                "summary": "A retry loop appears to have crossed the payment boundary. 34 customers report duplicate captures.",
                "impact_label": "$18,420",
                "evidence": [
                    ("EV-248-01", "transaction", "payment-gateway", -8, "Gateway captured payment TX-8841."),
                    ("EV-248-02", "http", "checkout-api", -7, "Checkout retried after a gateway timeout for TX-8841."),
                    ("EV-248-03", "log", "order-service", -6, "Idempotency key was regenerated while retrying TX-8841."),
                    ("EV-248-04", "alert", "ledger-monitor", -5, "Two capture records share one customer checkout, TX-8841."),
                ],
            },
            {
                "reference": "INC-0247", "title": "Inventory afterimage", "category": "DATA CONSISTENCY",
                "severity": "high", "status": "in_review", "offset": 24,
                "summary": "Warehouse counts diverge from the order ledger after a delayed synchronization window.",
                "impact_label": "612 units",
                "evidence": [
                    ("EV-247-01", "log", "warehouse-sync", -31, "Batch sync entered retry state."),
                    ("EV-247-02", "http", "inventory-api", -27, "Stale stock snapshot served to checkout."),
                    ("EV-247-03", "note", "operations", -23, "Manual recount differs from ledger by 612 units."),
                ],
            },
            {
                "reference": "INC-0246", "title": "A quiet disappearance", "category": "ORDER LIFECYCLE",
                "severity": "high", "status": "new", "offset": 48,
                "summary": "Successful payment events have no corresponding order records in the primary service.",
                "impact_label": "19 orders",
                "evidence": [
                    ("EV-246-01", "transaction", "payment-gateway", -52, "Payment event accepted."),
                    ("EV-246-02", "alert", "message-broker", -49, "Consumer acknowledgement delayed."),
                    ("EV-246-03", "log", "order-service", -46, "No order aggregate found for payment reference."),
                ],
            },
            {
                "reference": "INC-0245", "title": "The eleven-minute gap", "category": "SERVICE DEGRADATION",
                "severity": "medium", "status": "resolved", "offset": 96,
                "summary": "A queue consumer stopped acknowledging messages while upstream health checks stayed green.",
                "impact_label": "11m 42s",
                "evidence": [
                    ("EV-245-01", "log", "queue-consumer", -111, "Worker stopped acknowledging messages."),
                    ("EV-245-02", "http", "health-monitor", -104, "Upstream health check returned 200."),
                    ("EV-245-03", "note", "platform-team", -99, "Consumer restarted and queue drained."),
                ],
            },
        ]

        for spec in case_specs:
            detected = now - timedelta(hours=spec["offset"])
            case, _ = IncidentCase.objects.update_or_create(
                reference=spec["reference"],
                defaults={
                    "title": spec["title"], "category": spec["category"],
                    "summary": spec["summary"], "severity": spec["severity"],
                    "status": spec["status"], "detected_at": detected,
                    "impact_label": spec["impact_label"], "is_demo": True,
                },
            )
            evidence_items = []
            for reference, kind, source, minutes, description in spec["evidence"]:
                evidence, _ = Evidence.objects.update_or_create(
                    case=case, reference=reference,
                    defaults={
                        "kind": kind, "source": source,
                        "occurred_at": detected + timedelta(minutes=minutes),
                        "description": description,
                        "content": {"illustrative": True, "message": description},
                    },
                )
                evidence_items.append(evidence)
                IncidentEvent.objects.update_or_create(
                    case=case, evidence=evidence,
                    defaults={
                        "occurred_at": evidence.occurred_at,
                        "service": source, "event_type": kind,
                        "title": description[:180], "detail": description,
                    },
                )
            if case.reference == "INC-0248":
                hypothesis, _ = Hypothesis.objects.update_or_create(
                    case=case, title="Retry generated a new idempotency key",
                    defaults={
                        "explanation": "A retry may have been treated as a new payment operation after the key changed.",
                        "confidence": 72.50, "is_primary": True,
                    },
                )
                for evidence in evidence_items:
                    stance = "supports" if evidence.reference in {"EV-248-02", "EV-248-03", "EV-248-04"} else "contradicts"
                    HypothesisEvidence.objects.update_or_create(
                        hypothesis=hypothesis, evidence=evidence,
                        defaults={"stance": stance, "rationale": "Illustrative relationship for the demo investigation."},
                    )
            self.stdout.write(self.style.SUCCESS(f"Seeded {case.reference} (demo data)"))

        self.stdout.write(self.style.SUCCESS("Demo incident dataset is ready."))