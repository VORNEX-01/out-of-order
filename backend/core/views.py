from django.db.models import Count
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import IncidentCase
from .serializers import IncidentCaseDetailSerializer, IncidentCaseSerializer
from .services.correlation import analyze_case


def visible_cases(request):
    queryset = IncidentCase.objects.all()
    if not request.user.is_authenticated:
        queryset = queryset.filter(is_demo=True)
    return queryset


class HealthView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({"status": "ok", "service": "out-of-order-api", "version": "0.2.0"})


class CaseListView(generics.ListAPIView):
    serializer_class = IncidentCaseSerializer

    def get_queryset(self):
        queryset = visible_cases(self.request).annotate(
            evidence_count=Count("evidence", distinct=True),
            event_count=Count("events", distinct=True),
        ).order_by("-detected_at")
        status = self.request.query_params.get("status")
        severity = self.request.query_params.get("severity")
        search = self.request.query_params.get("search")
        if status:
            queryset = queryset.filter(status=status)
        if severity:
            queryset = queryset.filter(severity=severity)
        if search:
            queryset = queryset.filter(title__icontains=search) | queryset.filter(reference__icontains=search)
        return queryset.distinct()


class CaseDetailView(generics.RetrieveAPIView):
    serializer_class = IncidentCaseDetailSerializer

    def get_queryset(self):
        return visible_cases(self.request).prefetch_related("evidence", "events", "hypotheses")


class CaseAnalysisView(generics.RetrieveAPIView):
    def get_queryset(self):
        return visible_cases(self.request).prefetch_related(
            "evidence", "events", "hypotheses__evidence_links"
        )

    def retrieve(self, request, *args, **kwargs):
        return Response(analyze_case(self.get_object()))
