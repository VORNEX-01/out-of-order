from datetime import datetime, timezone
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from core.models import AnalystNote, AuditEntry, Evidence, IncidentCase, Hypothesis


class WorkflowApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="analyst", password="StrongPass123!")
        analysts, _ = Group.objects.get_or_create(name="Analysts")
        self.user.groups.add(analysts)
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

    def test_authenticated_viewer_cannot_write(self):
        viewer = get_user_model().objects.create_user(username="viewer", password="StrongPass123!")
        token = self.client.post("/api/auth/token/", {
            "username": "viewer", "password": "StrongPass123!"
        }, format="json").data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        response = self.client.patch(f"/api/cases/{self.case.pk}/manage/", {"status": "resolved"}, format="json")
        self.assertEqual(response.status_code, 403)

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

    def test_hypothesis_update_is_scoped_and_audited(self):
        self.authenticate()
        hypothesis = Hypothesis.objects.create(case=self.case, title="Retry storm")
        response = self.client.patch(f"/api/cases/{self.case.pk}/hypotheses/{hypothesis.pk}/", {
            "title": "Retry storm after timeout", "is_primary": True
        }, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(AuditEntry.objects.filter(case=self.case, action="hypothesis.updated").exists())

    def test_evidence_update_is_audited_and_cannot_move_case(self):
        self.authenticate()
        evidence = Evidence.objects.create(
            case=self.case, reference="LOG-EDIT-01", kind="log", source="worker",
            occurred_at=datetime(2026, 11, 30, tzinfo=timezone.utc), content={"state": "old"},
        )
        response = self.client.patch(f"/api/evidence/{evidence.pk}/", {
            "reference": "LOG-EDIT-02", "content": {"state": "reviewed"},
            "case": "00000000-0000-0000-0000-000000000001",
        }, format="json")
        self.assertEqual(response.status_code, 200)
        evidence.refresh_from_db()
        self.assertEqual(evidence.case_id, self.case.pk)
        self.assertEqual(evidence.reference, "LOG-EDIT-02")
        self.assertTrue(AuditEntry.objects.filter(case=self.case, action="evidence.updated").exists())

    def test_logout_revokes_the_current_token(self):
        self.authenticate()
        response = self.client.post("/api/auth/logout/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_case_creation_is_non_demo_and_audited(self):
        self.authenticate()
        response = self.client.post("/api/cases/manage/", {
            "reference": "INC-WRITE-03", "title": "New incident",
            "category": "Platform", "summary": "New case summary.",
            "severity": "medium", "status": "new",
            "detected_at": "2026-11-30T12:00:00Z", "impact_label": "3 services",
        }, format="json")
        self.assertEqual(response.status_code, 201)
        created = IncidentCase.objects.get(reference="INC-WRITE-03")
        self.assertFalse(created.is_demo)
        self.assertTrue(AuditEntry.objects.filter(case=created, action="case.created").exists())

    def test_private_notes_are_only_visible_to_their_author(self):
        self.authenticate()
        AnalystNote.objects.create(case=self.case, author=self.user, body="private detail", visibility="private")
        AnalystNote.objects.create(case=self.case, author=self.user, body="team update", visibility="team")
        other = get_user_model().objects.create_user(username="analyst-two", password="StrongPass123!")
        analysts = Group.objects.get(name="Analysts")
        other.groups.add(analysts)
        token = self.client.post("/api/auth/token/", {"username": "analyst-two", "password": "StrongPass123!"}, format="json").data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        response = self.client.get(f"/api/cases/{self.case.pk}/notes/")
        bodies = [row["body"] for row in response.data["results"]]
        self.assertEqual(bodies, ["team update"])

    def test_only_one_primary_hypothesis_remains_per_case(self):
        self.authenticate()
        previous = Hypothesis.objects.create(case=self.case, title="Old candidate", is_primary=True)
        response = self.client.post(f"/api/cases/{self.case.pk}/hypotheses/", {
            "title": "New candidate", "explanation": "Updated evidence supports this.", "is_primary": True
        }, format="json")
        self.assertEqual(response.status_code, 201)
        previous.refresh_from_db()
        self.assertFalse(previous.is_primary)
        self.assertEqual(Hypothesis.objects.filter(case=self.case, is_primary=True).count(), 1)
