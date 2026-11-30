import uuid
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="IncidentCase",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("reference", models.CharField(max_length=32, unique=True)),
                ("title", models.CharField(max_length=180)),
                ("category", models.CharField(max_length=80)),
                ("summary", models.TextField()),
                ("severity", models.CharField(choices=[("critical", "Critical"), ("high", "High"), ("medium", "Medium"), ("low", "Low")], default="medium", max_length=12)),
                ("status", models.CharField(choices=[("new", "New"), ("in_review", "In review"), ("resolved", "Resolved")], default="new", max_length=12)),
                ("detected_at", models.DateTimeField()),
                ("impact_label", models.CharField(blank=True, max_length=80)),
                ("is_demo", models.BooleanField(default=True)),
            ],
            options={"ordering": ["-detected_at"]},
        ),
        migrations.CreateModel(
            name="Evidence",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("reference", models.CharField(max_length=64)),
                ("kind", models.CharField(choices=[("log", "Application log"), ("http", "HTTP exchange"), ("transaction", "Transaction"), ("note", "Investigation note"), ("alert", "Alert")], max_length=20)),
                ("source", models.CharField(max_length=120)),
                ("occurred_at", models.DateTimeField()),
                ("content", models.JSONField(default=dict)),
                ("description", models.TextField(blank=True)),
                ("case", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="evidence", to="core.incidentcase")),
            ],
            options={"ordering": ["occurred_at"], "verbose_name_plural": "evidence"},
        ),
        migrations.CreateModel(
            name="IncidentEvent",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("occurred_at", models.DateTimeField()),
                ("service", models.CharField(max_length=100)),
                ("event_type", models.CharField(max_length=80)),
                ("title", models.CharField(max_length=180)),
                ("detail", models.TextField(blank=True)),
                ("case", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="events", to="core.incidentcase")),
                ("evidence", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="events", to="core.evidence")),
            ],
            options={"ordering": ["occurred_at"]},
        ),
        migrations.CreateModel(
            name="Hypothesis",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("title", models.CharField(max_length=180)),
                ("explanation", models.TextField(blank=True)),
                ("confidence", models.DecimalField(decimal_places=2, default=0, max_digits=5)),
                ("is_primary", models.BooleanField(default=False)),
                ("case", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="hypotheses", to="core.incidentcase")),
            ],
            options={"ordering": ["-confidence"]},
        ),
        migrations.CreateModel(
            name="HypothesisEvidence",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("stance", models.CharField(choices=[("supports", "Supports"), ("contradicts", "Contradicts")], max_length=12)),
                ("rationale", models.TextField(blank=True)),
                ("evidence", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="hypothesis_links", to="core.evidence")),
                ("hypothesis", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="evidence_links", to="core.hypothesis")),
            ],
        ),
        migrations.AddConstraint(
            model_name="hypothesisevidence",
            constraint=models.UniqueConstraint(fields=("hypothesis", "evidence"), name="unique_hypothesis_evidence"),
        ),
    ]
