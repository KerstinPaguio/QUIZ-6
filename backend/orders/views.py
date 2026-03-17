from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from services.models import Service
from users.permissions import IsUserRole

from .models import Order
from .serializers import OrderSerializer


class CreateOrderView(APIView):
	permission_classes = [IsUserRole]

	def post(self, request):
		service_id = request.data.get('service')
		paypal_transaction_id = request.data.get('paypal_transaction_id', '').strip()
		price_paid = request.data.get('price_paid')

		if not service_id or not paypal_transaction_id or price_paid is None:
			return Response(
				{'detail': 'service, paypal_transaction_id, and price_paid are required.'},
				status=status.HTTP_400_BAD_REQUEST,
			)

		service = Service.objects.filter(pk=service_id).first()
		if not service:
			return Response({'detail': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)

		if service.seller_id == request.user.id:
			return Response({'detail': 'You cannot purchase your own service.'}, status=status.HTTP_400_BAD_REQUEST)

		try:
			price_paid_value = float(price_paid)
		except (TypeError, ValueError):
			return Response({'detail': 'Invalid price_paid value.'}, status=status.HTTP_400_BAD_REQUEST)

		if price_paid_value <= 0:
			return Response({'detail': 'price_paid must be greater than 0.'}, status=status.HTTP_400_BAD_REQUEST)

		if round(price_paid_value, 2) != float(service.price):
			return Response({'detail': 'price_paid does not match service price.'}, status=status.HTTP_400_BAD_REQUEST)

		if Order.objects.filter(paypal_transaction_id=paypal_transaction_id).exists():
			return Response({'detail': 'Transaction already recorded.'}, status=status.HTTP_400_BAD_REQUEST)

		order = Order.objects.create(
			buyer=request.user,
			service=service,
			seller=service.seller,
			paypal_transaction_id=paypal_transaction_id,
			price_paid=service.price,
		)
		return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(generics.RetrieveAPIView):
	serializer_class = OrderSerializer
	permission_classes = [IsUserRole]
	lookup_url_kwarg = 'id'

	def get_queryset(self):
		return Order.objects.filter(buyer=self.request.user).select_related('service', 'service__seller', 'seller')


class UserOrderHistoryView(generics.ListAPIView):
	serializer_class = OrderSerializer
	permission_classes = [IsUserRole]

	def get_queryset(self):
		return Order.objects.filter(buyer=self.request.user).select_related('service', 'service__seller', 'seller').order_by('-date_purchased')

# Create your views here.
