from django.urls import path, include
from rest_framework.routers import DefaultRouter

from core.views import QuotationViewSet, BankViewSet, StateFederationViewSet, CityViewSet, StatsView, \
    BradescoConfigViewSet, CoveragesApiView

router = DefaultRouter()
router.register(r'quotations', QuotationViewSet, basename='quotations')
router.register(r'banks', BankViewSet, basename='banks')
router.register(r'state-federations', StateFederationViewSet, basename='state-federations')
router.register(r'cities', CityViewSet, basename='cities')
router.register(r'bradesco-configs', BradescoConfigViewSet, basename='bradesco-configs')

urlpatterns = [
    path('stats/', StatsView.as_view(), name='stats'),
    path('coverages/', CoveragesApiView.as_view(), name='coverages'),
    path('', include(router.urls))
]
