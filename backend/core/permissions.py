from rest_framework.permissions import BasePermission


class CanWriteInvestigation(BasePermission):
    message = "An analyst or administrator role is required to change investigation records."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_staff or user.groups.filter(name__in=["Analysts", "Administrators"]).exists()
