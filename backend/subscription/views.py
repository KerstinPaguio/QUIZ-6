from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from users.permissions import IsAdminRole, IsUserRole

from .models import SubscriptionTier, UserSubscription
from .serializers import SubscriptionTierSerializer, UserSubscriptionSerializer


def seed_default_tiers():
	defaults = [
		('Tier 1', '3.00', 3),
		('Tier 2', '5.00', 5),
		('Tier 3', '10.00', 10),
	]
	for name, price, max_usage in defaults:
		SubscriptionTier.objects.get_or_create(name=name, defaults={'price': price, 'max_usage': max_usage})


class SubscriptionTierListView(generics.ListAPIView):
	serializer_class = SubscriptionTierSerializer
	permission_classes = [IsUserRole]

	def get_queryset(self):
		seed_default_tiers()
		return SubscriptionTier.objects.all().order_by('id')


class CreateSubscriptionView(APIView):
	permission_classes = [IsUserRole]

	def post(self, request):
		tier_id = request.data.get('tier_id')
		paypal_subscription_id = request.data.get('paypal_subscription_id', '').strip()
		if not paypal_subscription_id:
			paypal_subscription_id = request.data.get('paypal_transaction_id', '').strip()
		if not tier_id:
			return Response({'detail': 'tier_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
		if not paypal_subscription_id:
			return Response({'detail': 'paypal_subscription_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

		tier = SubscriptionTier.objects.filter(id=tier_id).first()
		if not tier:
			return Response({'detail': 'Tier not found.'}, status=status.HTTP_404_NOT_FOUND)

		subscription, _ = UserSubscription.objects.update_or_create(
			user=request.user,
			defaults={
				'tier': tier,
				'usage_left': tier.max_usage,
				'is_active': True,
			},
		)

		data = UserSubscriptionSerializer(subscription).data
		data['paypal_subscription_id'] = paypal_subscription_id
		return Response(data, status=status.HTTP_201_CREATED)


class SubscriptionListView(generics.ListAPIView):
	queryset = UserSubscription.objects.select_related('user', 'tier').order_by('-subscribed_at')
	serializer_class = UserSubscriptionSerializer
	permission_classes = [IsAdminRole]


class MySubscriptionView(APIView):
	permission_classes = [IsUserRole]

	def get(self, request):
		subscription = UserSubscription.objects.filter(user=request.user).select_related('tier').first()
		if not subscription:
			return Response({'detail': 'No active subscription.'}, status=status.HTTP_404_NOT_FOUND)
		return Response(UserSubscriptionSerializer(subscription).data)
