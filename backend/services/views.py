from rest_framework import generics, permissions

from users.permissions import IsSellerRole

from .models import Service
from .serializers import ServiceSerializer


class IsSellerOwner(permissions.BasePermission):
	def has_object_permission(self, request, view, obj):
		return request.user and request.user.is_authenticated and obj.seller_id == request.user.id


class ServiceListView(generics.ListAPIView):
	queryset = Service.objects.select_related('seller').order_by('-created_at')
	serializer_class = ServiceSerializer
	permission_classes = [permissions.AllowAny]


class ServiceDetailView(generics.RetrieveAPIView):
	queryset = Service.objects.select_related('seller')
	serializer_class = ServiceSerializer
	permission_classes = [permissions.AllowAny]


class SellerServiceManageView(generics.ListCreateAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [IsSellerRole]

	def get_queryset(self):
		return Service.objects.filter(seller=self.request.user).order_by('-created_at')

	def perform_create(self, serializer):
		serializer.save(seller=self.request.user)


class SellerServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [IsSellerRole, IsSellerOwner]

	def get_queryset(self):
		return Service.objects.filter(seller=self.request.user)

# Create your views here.
