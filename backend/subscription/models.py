from django.db import models


class SubscriptionTier(models.Model):
	name = models.CharField(max_length=50, unique=True)
	price = models.DecimalField(max_digits=10, decimal_places=2)
	max_usage = models.PositiveIntegerField()

	def __str__(self):
		return self.name


class UserSubscription(models.Model):
	user = models.OneToOneField('users.CustomUser', on_delete=models.CASCADE, related_name='subscription')
	tier = models.ForeignKey(SubscriptionTier, on_delete=models.PROTECT, related_name='subscriptions')
	usage_left = models.PositiveIntegerField(default=0)
	is_active = models.BooleanField(default=True)
	subscribed_at = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return f'{self.user.email} - {self.tier.name}'

# Create your models here.
