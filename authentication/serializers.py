from django.contrib.auth import get_user_model
from django.utils.timezone import now
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from rest_framework_simplejwt.tokens import RefreshToken, AccessToken

from utils.date_utils import max_today_date

User = get_user_model()


class CustomRefreshToken(RefreshToken):

    @property
    def access_token(self) -> AccessToken:
        access = super().access_token
        current = now()
        until = max_today_date() - current
        access.set_exp(claim='exp', from_time=current, lifetime=until)
        return access


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    token_class = CustomRefreshToken

    @classmethod
    def get_token(cls, user: User):
        token = super().get_token(user)
        token["full_name"] = user.get_full_name()
        return token
