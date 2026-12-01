from django.db import models, transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import AnalystNote, AuditEntry, Evidence, Hypothesis, IncidentCase
from .permissions import CanWriteInvestigation
from .workflow_serializers import (
    AnalystNoteSerializer, EvidenceUpdateSerializer, HypothesisEvidenceWriteSerializer,
    HypothesisWriteSerializer, WritableCaseSerializer, WritableEvidenceSerializer,
    WritableEventSerializer,
)


class ThrottledTokenView(ObtainAuthToken):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"


def record(request, case, action, target, target_id=None, changes=None):
    AuditEntry.objects.create(
        case=case, actor=request.user, action=action,
        target_type=target, target_id=str(target_id or ""),
        changes=changes or {},
    )


def changed_fields(instance, serializer, fields):
    return {
        field: {"from": str(getattr(instance, field)), "to": str(serializer.validated_data[field])}
        for field in fields if field in serializer.validated_data
        and getattr(instance, field) != serializer.validated_data[field]
    }


class AuthStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        role = "administrator" if request.user.is_staff else (
            "analyst" if request.user.groups.filter(name__in=["Analysts", "Administrators"]).exists() else "viewer"
        )
        return Response({"authenticated": True, "username": request.user.get_username(), "role": role})


class AuthLogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        request.auth.delete()
        return Response({"logged_out": True})


class CaseWriteListView(generics.ListCreateAPIView):
    queryset = IncidentCase.objects.all().order_by("-detected_at")
    serializer_class = WritableCaseSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def perform_create(self, serializer):
        with transaction.atomic():
            case = serializer.save(is_demo=False)
            record(self.request, case, "case.created", "case", case.pk, {"reference": case.reference})


class CaseWriteDetailView(generics.RetrieveUpdateAPIView):
    queryset = IncidentCase.objects.all()
    serializer_class = WritableCaseSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def perform_update(self, serializer):
        instance = self.get_object()
        changes = changed_fields(instance, serializer, ("title", "category", "summary", "severity", "status", "impact_label"))
        with transaction.atomic():
            case = serializer.save()
            if changes:
                record(self.request, case, "case.updated", "case", case.pk, changes)


class EvidenceCreateView(generics.CreateAPIView):
    serializer_class = WritableEvidenceSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def perform_create(self, serializer):
        with transaction.atomic():
            evidence = serializer.save()
            record(self.request, evidence.case, "evidence.ingested", "evidence", evidence.pk,
                   {"reference": evidence.reference, "kind": evidence.kind})


class EvidenceUpdateView(generics.RetrieveUpdateAPIView):
    queryset = Evidence.objects.select_related("case")
    serializer_class = EvidenceUpdateSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def perform_update(self, serializer):
        instance = self.get_object()
        changes = changed_fields(instance, serializer, ("reference", "kind", "source", "occurred_at", "content", "description"))
        with transaction.atomic():
            evidence = serializer.save()
            if changes:
                record(self.request, evidence.case, "evidence.updated", "evidence", evidence.pk, changes)


class EventCreateView(generics.CreateAPIView):
    serializer_class = WritableEventSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def perform_create(self, serializer):
        with transaction.atomic():
            event = serializer.save()
            record(self.request, event.case, "event.recorded", "event", event.pk,
                   {"service": event.service, "event_type": event.event_type, "title": event.title})


class AnalystNoteListCreateView(generics.ListCreateAPIView):
    serializer_class = AnalystNoteSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def get_queryset(self):
        return AnalystNote.objects.filter(case_id=self.kwargs["case_id"]).filter(
            models.Q(visibility="team") | models.Q(author=self.request.user)
        ).select_related("author")

    def perform_create(self, serializer):
        case = get_object_or_404(IncidentCase, pk=self.kwargs["case_id"])
        with transaction.atomic():
            note = serializer.save(case=case, author=self.request.user)
            record(self.request, case, "note.created", "note", note.pk)


class HypothesisListCreateView(generics.ListCreateAPIView):
    serializer_class = HypothesisWriteSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def get_queryset(self):
        return Hypothesis.objects.filter(case_id=self.kwargs["case_id"])

    def perform_create(self, serializer):
        case = get_object_or_404(IncidentCase, pk=self.kwargs["case_id"])
        with transaction.atomic():
            hypothesis = serializer.save(case=case)
            if hypothesis.is_primary:
                Hypothesis.objects.filter(case=case).exclude(pk=hypothesis.pk).update(is_primary=False)
            record(self.request, case, "hypothesis.created", "hypothesis", hypothesis.pk)


class HypothesisDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = HypothesisWriteSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def get_queryset(self):
        return Hypothesis.objects.filter(case_id=self.kwargs["case_id"]).select_related("case")

    def perform_update(self, serializer):
        instance = self.get_object()
        changes = changed_fields(instance, serializer, ("title", "explanation", "is_primary"))
        with transaction.atomic():
            hypothesis = serializer.save()
            if hypothesis.is_primary:
                Hypothesis.objects.filter(case=hypothesis.case).exclude(pk=hypothesis.pk).update(is_primary=False)
            if changes:
                record(self.request, hypothesis.case, "hypothesis.updated", "hypothesis", hypothesis.pk, changes)


class HypothesisEvidenceCreateView(generics.CreateAPIView):
    serializer_class = HypothesisEvidenceWriteSerializer
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def perform_create(self, serializer):
        with transaction.atomic():
            link = serializer.save()
            record(self.request, link.hypothesis.case, "hypothesis.evidence_linked", "hypothesis_evidence", link.pk,
                   {"evidence": link.evidence.reference, "stance": link.stance})


class AuditTrailView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated, CanWriteInvestigation]

    def get_queryset(self):
        return AuditEntry.objects.filter(case_id=self.kwargs["case_id"]).select_related("actor").order_by("-created_at")

    def list(self, request, *args, **kwargs):
        rows = self.get_queryset()[:200]
        return Response([{
            "id": str(row.pk), "action": row.action, "target_type": row.target_type,
            "target_id": row.target_id, "actor": row.actor.get_username(),
            "changes": row.changes, "created_at": row.created_at,
        } for row in rows])
