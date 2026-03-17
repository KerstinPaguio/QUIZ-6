from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from users.permissions import IsAdminRole, IsUserRole

from .models import SellerApplication
from .serializers import SellerApplicationSerializer
User = get_user_model()


class SubmitApplicationView(APIView):
	permission_classes = [IsUserRole]

	def get(self, request):
		application = SellerApplication.objects.filter(user=request.user).first()
		if not application:
			return Response({'detail': 'No application yet.'}, status=status.HTTP_404_NOT_FOUND)
		return Response(SellerApplicationSerializer(application).data)

	def post(self, request):
		application, created = SellerApplication.objects.get_or_create(user=request.user)
		if not created:
			if application.status == SellerApplication.Status.DECLINED:
				application.status = SellerApplication.Status.PENDING
				application.decline_reason = ''
				application.save()
				return Response(SellerApplicationSerializer(application).data)
			return Response(
				{'detail': 'Application already submitted.'},
				status=status.HTTP_400_BAD_REQUEST,
			)
		return Response(SellerApplicationSerializer(application).data, status=status.HTTP_201_CREATED)


class ListApplicationView(generics.ListAPIView):
	queryset = SellerApplication.objects.select_related('user').order_by('-created_at')
	serializer_class = SellerApplicationSerializer
	permission_classes = [IsAdminRole]


class ApproveApplicationView(APIView):
	permission_classes = [IsAdminRole]

	def post(self, request, pk):
		merchant_id = request.data.get('merchant_id', '').strip()
		if not merchant_id:
			return Response({'merchant_id': 'This field is required.'}, status=status.HTTP_400_BAD_REQUEST)

		application = get_object_or_404(SellerApplication.objects.select_related('user'), pk=pk)
		application.status = SellerApplication.Status.APPROVED
		application.decline_reason = ''
		application.save()

		user = application.user
		user.role = User.Roles.SELLER
		user.merchant_id = merchant_id
		user.save()
		return Response(SellerApplicationSerializer(application).data)


class DeclineApplicationView(APIView):
	permission_classes = [IsAdminRole]

	def post(self, request, pk):
		decline_reason = request.data.get('decline_reason', '').strip()
		if not decline_reason:
			return Response({'decline_reason': 'This field is required.'}, status=status.HTTP_400_BAD_REQUEST)

		application = get_object_or_404(SellerApplication.objects.select_related('user'), pk=pk)
		application.status = SellerApplication.Status.DECLINED
		application.decline_reason = decline_reason
		application.save()

		user = application.user
		user.role = User.Roles.USER
		user.save()
		return Response(SellerApplicationSerializer(application).data)

# Create your views here.
