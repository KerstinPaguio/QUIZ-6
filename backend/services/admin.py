from django.contrib import admin

from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
	list_display = ('id', 'service_name', 'seller', 'price', 'rating', 'created_at')
	search_fields = ('service_name', 'seller__email')

# Register your models here.
