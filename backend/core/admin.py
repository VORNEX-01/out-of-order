from django.contrib import admin
from .models import Evidence, Hypothesis, HypothesisEvidence, IncidentCase, IncidentEvent

class EvidenceInline(admin.TabularInline):
    model = Evidence
    extra = 0

class EventInline(admin.TabularInline):
    model = IncidentEvent
    extra = 0

@admin.register(IncidentCase)
class IncidentCaseAdmin(admin.ModelAdmin):
    list_display = ("reference", "title", "severity", "status", "detected_at", "is_demo")
    list_filter = ("severity", "status", "category", "is_demo")
    search_fields = ("reference", "title", "summary")
    inlines = [EvidenceInline, EventInline]

@admin.register(Evidence)
class EvidenceAdmin(admin.ModelAdmin):
    list_display = ("reference", "case", "kind", "source", "occurred_at")
    list_filter = ("kind", "source")
    search_fields = ("reference", "description")

admin.site.register(IncidentEvent)
admin.site.register(Hypothesis)
admin.site.register(HypothesisEvidence)