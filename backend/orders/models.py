from django.db import models


class Order(models.Model):
	buyer = models.ForeignKey('users.CustomUser', on_delete=models.CASCADE, related_name='orders')
	service = models.ForeignKey('services.Service', on_delete=models.CASCADE, related_name='orders')
	seller = models.ForeignKey('users.CustomUser', on_delete=models.CASCADE, related_name='sales', null=True, blank=True)
	paypal_transaction_id = models.CharField(max_length=150, unique=True)
	price_paid = models.DecimalField(max_digits=10, decimal_places=2)
	date_purchased = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return f'{self.buyer.email} - {self.service.service_name}'

# Create your models here.
