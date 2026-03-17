from django.urls import path

from .views import CreateOrderView, OrderDetailView, UserOrderHistoryView


urlpatterns = [
	path('<int:id>/', OrderDetailView.as_view(), name='order-detail'),
    path('create/', CreateOrderView.as_view(), name='create-order'),
    path('history/', UserOrderHistoryView.as_view(), name='order-history'),
]
