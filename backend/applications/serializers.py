from rest_framework import serializers

from .models import SellerApplication


class SellerApplicationSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = SellerApplication
        fields = [
            'id',
            'user',
            'user_name',
            'user_email',
            'status',
            'decline_reason',
            'created_at',
        ]
        read_only_fields = ['user', 'status', 'decline_reason', 'created_at']

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip()
