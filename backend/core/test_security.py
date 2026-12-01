from datetime import datetime, timedelta, timezone

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.utils import timezone as django_timezone
from rest_framework.test import APITestCase

from core.models import AuditEntry, IncidentCase
from rest_framework.authtoken.models import Token


class PublicCaseIsolationTests(APITestCase):
    def setUp(self):
        self.demo = IncidentCase.objects.create(
            reference="INC-PUBLIC-DEMO", title="Public demo", category="DEMO",
            summary="Illustrative public record.", detected_at=datetime(2026, 12, 1, tzinfo=timezone.utc),
            is_demo=True,
        )
        self.private = IncidentCase.objects.create(
            reference="INC-PRIVATE-01", title="Private client incident", category="CLIENT",
            summary="Confidential investigation record.", detected_at=datetime(2026, 12, 1, tzinfo=timezone.utc),
            is_demo=False,
        )
        self.analyst = get_user_model().objects.create_user(username="private-analyst", password="StrongPass123!")
        group, _ = Group.objects.get_or_create(name="Analysts")
        self.analyst.groups.add(group)

    def authenticate(self):
        token = self.client.post("/api/auth/token/", {
            "username": "private-analyst", "password": "StrongPass123!"
        }, format="json").data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")

    def test_public_archive_only_exposes_demo_cases(self):
        response = self.client.get("/api/cases/")
        self.assertEqual(response.status_code, 200)
        references = [row["reference"] for row in response.data["results"]]
        self.assertIn(self.demo.reference, references)
        self.assertNotIn(self.private.reference, references)

    def test_public_detail_and_analysis_cannot_read_private_cases(self):
        self.assertEqual(self.client.get(f"/api/cases/{self.private.pk}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/cases/{self.private.pk}/analysis/").status_code, 404)

    def test_authenticated_analyst_can_read_private_cases(self):
        self.authenticate()
        response = self.client.get("/api/cases/")
        references = [row["reference"] for row in response.data["results"]]
        self.assertIn(self.private.reference, references)

    def test_event_ingestion_is_authenticated_scoped_and_audited(self):
        self.authenticate()
        response = self.client.post("/api/events/ingest/", {
            "case": str(self.private.pk),
            "occurred_at": "2026-12-01T12:30:00Z",
            "service": "payment-worker-01",
            "event_type": "RETRY",
            "title": "Retry scheduled",
            "detail": "Retry scheduled after upstream timeout.",
        }, format="json")
        self.assertEqual(response.status_code, 201, str(response.data))
        self.assertTrue(AuditEntry.objects.filter(case=self.private, action="event.recorded").exists())
        detail = self.client.get(f"/api/cases/{self.private.pk}/")
        self.assertEqual(detail.data["events"][0]["title"], "Retry scheduled")

    def test_expired_token_is_rejected_and_revoked(self):
        self.authenticate()
        token = Token.objects.get(user=self.analyst)
        Token.objects.filter(pk=token.pk).update(created=django_timezone.now() - timedelta(hours=13))
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 401)
        self.assertFalse(Token.objects.filter(pk=token.pk).exists())
