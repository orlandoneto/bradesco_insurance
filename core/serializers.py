from django.db import transaction
from rest_framework import serializers
from core.tasks import process_quotation, accept_quotation

from core.models import City, StateFederation, Bank, Quotation, BradescoConfig


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = '__all__'


class StateFederationSerializer(serializers.ModelSerializer):
    class Meta:
        model = StateFederation
        fields = '__all__'


class BankSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bank
        fields = '__all__'


class QuotationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quotation
        fields = '__all__'

    def create(self, validated_data):
        with transaction.atomic():
            quotation = Quotation.objects.create(**validated_data)

        self.do_process(quotation.id)
        return quotation

    @classmethod
    def do_process(cls, pk):
        process_quotation.apply_async(
            args=(str(pk),),
            queue="proposal_queue",
            routing_key="proposal",
        )

    @classmethod
    def do_accept(cls, pk):
        accept_quotation.apply_async(
            args=(str(pk),),
            queue="digital_accept_queue",
            routing_key="digital_accept",
        )


class BradescoConfigSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = BradescoConfig
        exclude = ('_password',)
