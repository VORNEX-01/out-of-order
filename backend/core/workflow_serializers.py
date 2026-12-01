from rest_framework import serializers
from .models import AnalystNote, Evidence, Hypothesis, IncidentCase, IncidentEvent, HypothesisEvidence


class WritableCaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = IncidentCase
        fields = ["id", "reference", "title", "category", "summary", "severity", "status", "detected_at", "impact_label"]
        read_only_fields = ["id"]

    def validate_reference(self, value):
        qs = IncidentCase.objects.filter(reference=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A case with this reference already exists.")
        return value


class WritableEvidenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Evidence
        fields = ["id", "case", "reference", "kind", "source", "occurred_at", "content", "description"]
        read_only_fields = ["id"]


class EvidenceUpdateSerializer(serializers.ModelSerializer):
    case = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Evidence
        fields = ["id", "case", "reference", "kind", "source", "occurred_at", "content", "description"]
        read_only_fields = ["id", "case"]


class WritableEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = IncidentEvent
        fields = ["id", "case", "evidence", "occurred_at", "service", "event_type", "title", "detail"]
        read_only_fields = ["id"]

    def validate(self, attrs):
        evidence = attrs.get("evidence")
        case = attrs.get("case")
        if evidence and case and evidence.case_id != case.pk:
            raise serializers.ValidationError("Linked evidence must belong to the same case.")
        return attrs


class AnalystNoteSerializer(serializers.ModelSerializer):
    case = serializers.PrimaryKeyRelatedField(read_only=True)
    author = serializers.CharField(source="author.username", read_only=True)

    class Meta:
        model = AnalystNote
        fields = ["id", "case", "body", "visibility", "author", "created_at"]
        read_only_fields = ["id", "author", "created_at"]


class HypothesisWriteSerializer(serializers.ModelSerializer):
    case = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Hypothesis
        fields = ["id", "case", "title", "explanation", "is_primary"]
        read_only_fields = ["id"]


class HypothesisEvidenceWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = HypothesisEvidence
        fields = ["id", "hypothesis", "evidence", "stance", "rationale"]
        read_only_fields = ["id"]

    def validate(self, attrs):
        hypothesis = attrs.get("hypothesis", getattr(self.instance, "hypothesis", None))
        evidence = attrs.get("evidence", getattr(self.instance, "evidence", None))
        if hypothesis and evidence and hypothesis.case_id != evidence.case_id:
            raise serializers.ValidationError("Evidence and hypothesis must belong to the same case.")
        return attrs
