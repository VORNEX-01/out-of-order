from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from .models import IncidentCase


class HealthEndpointTests(TestCase):
    def test_health_endpoint_returns_service_status(self):
        response = APIClient().get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "ok")


class CaseArchiveEndpointTests(TestCase):
    def setUp(self):
        self.case = IncidentCase.objects.create(
            reference="INC-TEST-01",
            title="A test incident",
            category="TEST",
            summary="A controlled test record.",
            severity=IncidentCase.Severity.HIGH,
            status=IncidentCase.Status.NEW,
            detected_at=timezone.now(),
            impact_label="1 test record",
            is_demo=True,
        )
        self.client = APIClient()

    def test_case_archive_lists_cases(self):
        response = self.client.get("/api/cases/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["results"][0]["reference"], "INC-TEST-01")

    def test_case_detail_includes_evidence_and_events(self):
        response = self.client.get(f"/api/cases/{self.case.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("evidence", response.data)
        self.assertIn("events", response.data)


class CaseAnalysisEndpointTests(TestCase):
    def setUp(self):
        from django.core.management import call_command
        call_command("seed_demo", verbosity=0)
        self.case = IncidentCase.objects.get(reference="INC-0248")
        self.client = APIClient()

    def test_analysis_returns_timeline_graph_and_hypotheses(self):
        response = self.client.get(f"/api/cases/{self.case.id}/analysis/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["summary"]["evidence_count"], 4)
        self.assertEqual(response.data["summary"]["event_count"], 4)
        self.assertGreater(response.data["summary"]["relationship_count"], 0)
        self.assertEqual(response.data["summary"]["method"], "deterministic_rules")
        self.assertEqual(response.data["findings"]["root_cause_candidate"], "Retry generated a new idempotency key")
        self.assertEqual(response.data["findings"]["confidence"], 75.0)
        self.assertEqual(response.data["findings"]["confidence_band"], "moderate")
        self.assertEqual(len(response.data["hypotheses"]), 1)

    def test_analysis_exposes_evidence_provenance_for_each_hypothesis(self):
        response = self.client.get(f"/api/cases/{self.case.id}/analysis/")
        self.assertEqual(response.status_code, 200)
        hypothesis = response.data["hypotheses"][0]
        self.assertIn("evidence_links", hypothesis)
        self.assertEqual(len(hypothesis["evidence_links"]), 4)
        self.assertTrue(all(link["stance"] in {"supports", "contradicts"} for link in hypothesis["evidence_links"]))
        self.assertTrue(all(link["reference"] and link["rationale"] is not None for link in hypothesis["evidence_links"]))
