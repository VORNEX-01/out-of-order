from datetime import timedelta

from django.utils import timezone
from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import AuthenticationFailed


class ExpiringTokenAuthentication(TokenAuthentication):
    keyword = "Token"
    token_lifetime = timedelta(hours=12)

    def authenticate_credentials(self, key):
        user, token = super().authenticate_credentials(key)
        if timezone.now() - token.created > self.token_lifetime:
            token.delete()
            raise AuthenticationFailed("Session expired. Sign in again.")
        return user, token
