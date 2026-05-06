from datetime import timedelta

from django.db.models import Q, Count
from django.utils.timezone import now
from rest_framework import permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from core.models import City, Bank, StateFederation, Quotation, BradescoConfig, ALL_COVERAGES
from core.serializers import CitySerializer, BankSerializer, StateFederationSerializer, QuotationSerializer, \
    BradescoConfigSerializer
from utils.filter_utils import exact_filter, string_filter, numeric_filter


class CoveragesApiView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @classmethod
    def get(cls, request, *args, **kwargs):
        return Response(
            data=ALL_COVERAGES
        )

class StatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @classmethod
    def get_date_filter(cls, date_filter):
        period = now()
        if date_filter == 'today':
            start_date = period.replace(hour=0, minute=0, second=0, microsecond=0)
            return Q(created_at__gte=start_date)
        elif date_filter == 'week':
            start_date = period.date() - timedelta(days=period.weekday())
            return Q(created_at__date__gte=start_date)
        elif date_filter == 'month':
            start_date = period.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            return Q(created_at__gte=start_date)

        return Q()

    def get(self, request, *args, **kwargs):
        period = request.query_params.get('period', 'all')
        date_filter = self.get_date_filter(period)

        status_counts = (
            Quotation.objects
            .filter(date_filter)
            .values('status')
            .annotate(count=Count('id'))
        )

        stats = dict(
            PENDING=0,
            PROCESSING=0,
            CREATED_QUOTATION=0,
            ACCEPTED=0,
        )
        for item in status_counts:
            stats[item['status']] = item['count']

        return Response(dict(stats=dict(
            total=sum(stats.values()),
            pending=stats['PENDING'],
            processing=stats['PROCESSING'],
            created_quotation=stats['CREATED_QUOTATION'],
            accepted=stats['ACCEPTED'],
        )))


class CityViewSet(ModelViewSet):
    queryset = City.objects.all().order_by('description')
    serializer_class = CitySerializer
    filterset_fields = dict(
        state_federation__id=exact_filter,
        description=string_filter
    )


class BankViewSet(ModelViewSet):
    queryset = Bank.objects.all().order_by('id')
    serializer_class = BankSerializer


class StateFederationViewSet(ModelViewSet):
    queryset = StateFederation.objects.all().order_by('description')
    serializer_class = StateFederationSerializer


class QuotationViewSet(ModelViewSet):
    queryset = Quotation.objects.all().order_by('-created_at')
    serializer_class = QuotationSerializer
    filterset_fields = dict(
        cpf=exact_filter,
        status=string_filter,
        created_at=numeric_filter,
        processed_at=numeric_filter,
        accepted_at=numeric_filter
    )

    @action(detail=True, url_path='process', methods=['PUT'])
    def process(self, request, pk, *args, **kwargs):
        self.get_serializer().do_process(pk)
        return Response(status=status.HTTP_202_ACCEPTED)

    @action(detail=True, url_path='accept', methods=['PUT'])
    def accept(self, request, pk, *args, **kwargs):
        self.get_serializer().do_accept(pk)
        return Response(status=status.HTTP_202_ACCEPTED)


class BradescoConfigViewSet(ModelViewSet):
    permission_classes = [permissions.DjangoModelPermissions]
    serializer_class = BradescoConfigSerializer
    queryset = BradescoConfig.objects.all().order_by('id')

    @action(detail=True, url_path='password', methods=['GET'])
    def password(self, request, pk, *args, **kwargs):
        instance = self.get_object()
        return Response({'password': instance.password}, status=status.HTTP_200_OK)
