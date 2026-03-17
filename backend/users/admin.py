from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
	fieldsets = UserAdmin.fieldsets + (
		(
			'Additional info',
			{
				'fields': ('phone_number', 'location', 'gender', 'role', 'merchant_id'),
			},
		),
	)
	list_display = ('email', 'username', 'first_name', 'last_name', 'role', 'is_staff')

# Register your models here.
