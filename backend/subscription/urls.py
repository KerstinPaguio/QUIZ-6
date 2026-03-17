from django.urls import path

from .views import (
    CreateSubscriptionView,
    MySubscriptionView,
    SubscriptionListView,
    SubscriptionTierListView,
)


urlpatterns = [
    path('tiers/', SubscriptionTierListView.as_view(), name='subscription-tiers'),
    path('subscribe/', CreateSubscriptionView.as_view(), name='subscription-subscribe'),
    path('my/', MySubscriptionView.as_view(), name='my-subscription'),
    path('admin/list/', SubscriptionListView.as_view(), name='subscription-admin-list'),
]
