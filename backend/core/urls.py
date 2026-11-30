from django.urls import path
from .views import CaseDetailView, CaseListView, HealthView

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("cases/", CaseListView.as_view(), name="case-list"),
    path("cases/<uuid:pk>/", CaseDetailView.as_view(), name="case-detail"),
]