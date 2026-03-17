from django.urls import path

from .views import AdminUserDetailView, AdminUserListView, ChangeRoleView, MyTokenObtainPairView, RegisterView, UserProfileView


urlpatterns = [
    path('login/', MyTokenObtainPairView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('admin/users/', AdminUserListView.as_view(), name='admin-users'),
    path('admin/users/<int:pk>/', AdminUserDetailView.as_view(), name='admin-user-detail'),
    path('change-role/', ChangeRoleView.as_view(), name='change-role'),
]
