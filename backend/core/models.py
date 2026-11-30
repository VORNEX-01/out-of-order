import uuid
from django.conf import settings
from django.db import models


class TimeStampedModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class IncidentCase(TimeStampedModel):
    class Severity(models.TextChoices):
        CRITICAL = "critical", "Critical"
        HIGH = "high", "High"
        MEDIUM = "medium", "Medium"
        LOW = "low", "Low"

    class Status(models.TextChoices):
        NEW = "new", "New"
        IN_REVIEW = "in_review", "In review"
        RESOLVED = "resolved", "Resolved"

    reference = models.CharField(max_length=32, unique=True)
    title = models.CharField(max_length=180)
    category = models.CharField(max_length=80)
    summary = models.TextField()
    severity = models.CharField(max_length=12, choices=Severity.choices, default=Severity.MEDIUM)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW)
    detected_at = models.DateTimeField()
    impact_label = models.CharField(max_length=80, blank=True)
    is_demo = models.BooleanField(default=True)

    class Meta:
        ordering = ["-detected_at"]

    def __str__(self):
        return f"{self.reference} — {self.title}"


class Evidence(TimeStampedModel):
    class Kind(models.TextChoices):
        LOG = "log", "Application log"
        HTTP = "http", "HTTP exchange"
        TRANSACTION = "transaction", "Transaction"
        NOTE = "note", "Investigation note"
        ALERT = "alert", "Alert"

    case = models.ForeignKey(IncidentCase, on_delete=models.CASCADE, related_name="evidence")
    reference = models.CharField(max_length=64)
    kind = models.CharField(max_length=20, choices=Kind.choices)
    source = models.CharField(max_length=120)
    occurred_at = models.DateTimeField()
    content = models.JSONField(default=dict)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["occurred_at"]
        verbose_name_plural = "evidence"

    def __str__(self):
        return f"{self.reference} ({self.kind})"


class IncidentEvent(TimeStampedModel):
    case = models.ForeignKey(IncidentCase, on_delete=models.CASCADE, related_name="events")
    evidence = models.ForeignKey(Evidence, on_delete=models.SET_NULL, null=True, blank=True, related_name="events")
    occurred_at = models.DateTimeField()
    service = models.CharField(max_length=100)
    event_type = models.CharField(max_length=80)
    title = models.CharField(max_length=180)
    detail = models.TextField(blank=True)

    class Meta:
        ordering = ["occurred_at"]


class Hypothesis(TimeStampedModel):
    case = models.ForeignKey(IncidentCase, on_delete=models.CASCADE, related_name="hypotheses")
    title = models.CharField(max_length=180)
    explanation = models.TextField(blank=True)
    confidence = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ["-confidence"]


class HypothesisEvidence(models.Model):
    class Stance(models.TextChoices):
        SUPPORTS = "supports", "Supports"
        CONTRADICTS = "contradicts", "Contradicts"

    hypothesis = models.ForeignKey(Hypothesis, on_delete=models.CASCADE, related_name="evidence_links")
    evidence = models.ForeignKey(Evidence, on_delete=models.CASCADE, related_name="hypothesis_links")
    stance = models.CharField(max_length=12, choices=Stance.choices)
    rationale = models.TextField(blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["hypothesis", "evidence"], name="unique_hypothesis_evidence")
        ]


class AnalystNote(TimeStampedModel):
    class Visibility(models.TextChoices):
        TEAM = "team", "Team"
        PRIVATE = "private", "Private"

    case = models.ForeignKey(IncidentCase, on_delete=models.CASCADE, related_name="analyst_notes")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="incident_notes")
    body = models.TextField()
    visibility = models.CharField(max_length=10, choices=Visibility.choices, default=Visibility.TEAM)

    class Meta:
        ordering = ["-created_at"]


class AuditEntry(models.Model):
    case = models.ForeignKey(IncidentCase, on_delete=models.CASCADE, related_name="audit_entries")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="incident_audit_entries")
    action = models.CharField(max_length=64)
    target_type = models.CharField(max_length=48)
    target_id = models.CharField(max_length=64, blank=True)
    changes = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
