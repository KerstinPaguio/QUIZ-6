from rest_framework import serializers

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    sample_image = serializers.ImageField(required=False, allow_null=True)
    expert_name = serializers.SerializerMethodField()
    seller_merchant_id = serializers.CharField(source='seller.merchant_id', read_only=True)

    class Meta:
        model = Service
        fields = [
            'id',
            'seller',
            'seller_merchant_id',
            'service_name',
            'description',
            'rating',
            'price',
            'duration_of_service',
            'sample_image',
            'expert_name',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['seller', 'created_at', 'updated_at']

    def get_expert_name(self, obj):
        return f"{obj.seller.first_name} {obj.seller.last_name}".strip() or obj.seller.username
