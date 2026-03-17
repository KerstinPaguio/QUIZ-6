from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
	MyTokenObtainPairSerializer,
	RegisterSerializer,
	UserSerializer,
)
from .permissions import IsAdminRole
User = get_user_model()


class MyTokenObtainPairView(TokenObtainPairView):
	serializer_class = MyTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
	serializer_class = RegisterSerializer
	permission_classes = [permissions.AllowAny]


class UserProfileView(APIView):
	permission_classes = [permissions.IsAuthenticated]

	def get(self, request):
		return Response(UserSerializer(request.user).data)


class AdminUserListView(generics.ListAPIView):
	queryset = User.objects.all().order_by('-id')
	serializer_class = UserSerializer
	permission_classes = [IsAdminRole]


class AdminUserDetailView(APIView):
	"""Admin only: edit (PATCH) or delete (DELETE) any user by pk."""
	permission_classes = [IsAdminRole]

	def get_object(self, pk):
		try:
			return User.objects.get(pk=pk)
		except User.DoesNotExist:
			return None

	def patch(self, request, pk):
		user = self.get_object(pk)
		if not user:
			return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
		allowed = ['first_name', 'last_name', 'email', 'phone_number', 'location', 'merchant_id']
		for field in allowed:
			if field in request.data:
				setattr(user, field, request.data[field])
		user.save()
		return Response(UserSerializer(user).data)

	def delete(self, request, pk):
		user = self.get_object(pk)
		if not user:
			return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
		user.delete()
		return Response(status=status.HTTP_204_NO_CONTENT)


class ChangeRoleView(APIView):
	"""Allows a non-Admin user to switch their own role between User and Seller."""
	permission_classes = [permissions.IsAuthenticated]

	def post(self, request):
		role = (request.data.get('role') or '').strip()
		allowed = {User.Roles.USER, User.Roles.SELLER}
		if role not in allowed:
			return Response(
				{'detail': 'Role must be either "User" or "Seller".'},
				status=status.HTTP_400_BAD_REQUEST,
			)
		if request.user.role == User.Roles.ADMIN:
			return Response(
				{'detail': 'Admin role cannot be changed.'},
				status=status.HTTP_403_FORBIDDEN,
			)
		request.user.role = role
		request.user.save(update_fields=['role'])
		return Response(UserSerializer(request.user).data)
