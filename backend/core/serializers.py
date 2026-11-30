from rest_framework import serializers
from .models import Evidence, Hypothesis, IncidentCase, IncidentEvent

class EvidenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Evidence
        fields = ["id", "reference", "kind", "source", "occurred_at", "content", "description"]

class IncidentEventSerializer(serializers.ModelSerializer):
    evidence_reference = serializers.CharField(source="evidence.reference", read_only=True, default=None)

    class Meta:
        model = IncidentEvent
        fields = ["id", "evidence_reference", "occurred_at", "service", "event_type", "title", "detail"]

class HypothesisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hypothesis
        fields = ["id", "title", "explanation", "confidence", "is_primary"]

class IncidentCaseSerializer(serializers.ModelSerializer):
    evidence_count = serializers.IntegerField(read_only=True)
    event_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = IncidentCase
        fields = [
            "id", "reference", "title", "category", "summary", "severity",
            "status", "detected_at", "impact_label", "is_demo",
            "evidence_count", "event_count",
        ]

class IncidentCaseDetailSerializer(IncidentCaseSerializer):
    evidence = EvidenceSerializer(many=True, read_only=True)
    events = IncidentEventSerializer(many=True, read_only=True)
    hypotheses = HypothesisSerializer(many=True, read_only=True)

    class Meta(IncidentCaseSerializer.Meta):
        fields = IncidentCaseSerializer.Meta.fields + ["evidence", "events", "hypotheses"]