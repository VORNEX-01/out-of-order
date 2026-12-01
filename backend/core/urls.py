from django.urls import path

from .views import CaseAnalysisView, CaseDetailView, CaseListView, HealthView
from .workflow_views import (
    AnalystNoteListCreateView, AuditTrailView, AuthLogoutView, AuthStatusView, CaseWriteDetailView,
    CaseWriteListView, EvidenceCreateView, EvidenceUpdateView, EventCreateView, HypothesisDetailView,
    HypothesisEvidenceCreateView, HypothesisListCreateView, ThrottledTokenView,
)

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("auth/token/", ThrottledTokenView.as_view(), name="auth-token"),
    path("auth/me/", AuthStatusView.as_view(), name="auth-status"),
    path("auth/logout/", AuthLogoutView.as_view(), name="auth-logout"),
    path("cases/", CaseListView.as_view(), name="case-list"),
    path("cases/manage/", CaseWriteListView.as_view(), name="case-create"),
    path("cases/<uuid:pk>/", CaseDetailView.as_view(), name="case-detail"),
    path("cases/<uuid:pk>/manage/", CaseWriteDetailView.as_view(), name="case-update"),
    path("cases/<uuid:pk>/analysis/", CaseAnalysisView.as_view(), name="case-analysis"),
    path("cases/<uuid:case_id>/notes/", AnalystNoteListCreateView.as_view(), name="case-notes"),
    path("cases/<uuid:case_id>/hypotheses/", HypothesisListCreateView.as_view(), name="case-hypotheses"),
    path("cases/<uuid:case_id>/hypotheses/<uuid:pk>/", HypothesisDetailView.as_view(), name="hypothesis-detail"),
    path("cases/<uuid:case_id>/audit/", AuditTrailView.as_view(), name="case-audit"),
    path("evidence/ingest/", EvidenceCreateView.as_view(), name="evidence-ingest"),
    path("evidence/<uuid:pk>/", EvidenceUpdateView.as_view(), name="evidence-update"),
    path("events/ingest/", EventCreateView.as_view(), name="event-ingest"),
    path("hypothesis-evidence/", HypothesisEvidenceCreateView.as_view(), name="hypothesis-evidence"),
]
