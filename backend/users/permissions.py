from rest_framework import permissions


class IsRole(permissions.BasePermission):
	allowed_roles = set()

	def has_permission(self, request, view):
		return (
			request.user
			and request.user.is_authenticated
			and request.user.role in self.allowed_roles
		)


class IsAdminRole(IsRole):
	allowed_roles = {'Admin'}


class IsSellerRole(IsRole):
	allowed_roles = {'Seller'}


class IsUserRole(IsRole):
	allowed_roles = {'User'}
