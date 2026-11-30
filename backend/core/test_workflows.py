from datetime import datetime, timezone
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from core.models import AnalystNote, AuditEntry, Evidence, IncidentCase, Hypothesis


class WorkflowApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="analyst", password="StrongPass123!")
        self.case = IncidentCase.objects.create(
            reference="INC-WRITE-01", title="Queue delay", category="Infrastructure",
            summary="Investigating queue latency.", severity="high", status="new",
            detected_at=datetime(2026, 11, 30, tzinfo=timezone.utc), is_demo=False,
        )
        self.token = self.client.post("/api/auth/token/", {
            "username": "analyst", "password": "StrongPass123!"
        }, format="json").data["token"]

    def authenticate(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token}")

    def test_write_routes_require_authentication(self):
        response = self.client.post("/api/cases/manage/", {}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_case_update_records_audit_entry(self):
        self.authenticate()
        response = self.client.patch(f"/api/cases/{self.case.pk}/manage/", {
            "status": "in_review"
        }, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "in_review")
        self.assertTrue(AuditEntry.objects.filter(case=self.case, action="case.updated").exists())

    def test_evidence_ingestion_and_note_creation_are_audited(self):
        self.authenticate()
        evidence_response = self.client.post("/api/evidence/ingest/", {
            "case": str(self.case.pk), "reference": "LOG-WRITE-01", "kind": "log",
            "source": "worker-01", "occurred_at": "2026-11-30T12:00:00Z",
            "content": {"message": "retry timeout"}, "description": "Queue worker timeout",
        }, format="json")
        self.assertEqual(evidence_response.status_code, 201)
        note_response = self.client.post(f"/api/cases/{self.case.pk}/notes/", {
            "body": "Compare worker retry window with queue saturation.", "visibility": "team"
        }, format="json")
        self.assertEqual(note_response.status_code, 201, str(note_response.data))
        self.assertEqual(AnalystNote.objects.filter(case=self.case).count(), 1)
        self.assertEqual(AuditEntry.objects.filter(case=self.case).count(), 2)

    def test_hypothesis_evidence_cannot_cross_cases(self):
        self.authenticate()
        other_case = IncidentCase.objects.create(
            reference="INC-WRITE-02", title="Other", category="Platform",
            summary="Separate incident.", detected_at=datetime(2026, 11, 29, tzinfo=timezone.utc),
        )
        hypothesis = Hypothesis.objects.create(case=self.case, title="Retry storm")
        evidence = Evidence.objects.create(
            case=other_case, reference="EV-OTHER", kind="log", source="api",
            occurred_at=datetime(2026, 11, 30, tzinfo=timezone.utc), content={},
        )
        response = self.client.post("/api/hypothesis-evidence/", {
            "hypothesis": str(hypothesis.pk), "evidence": str(evidence.pk),
            "stance": "supports", "rationale": "Cross-case link should be rejected.",
        }, format="json")
        self.assertEqual(response.status_code, 400)
