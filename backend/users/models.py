from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
	class Roles(models.TextChoices):
		ADMIN = 'Admin', 'Admin'
		SELLER = 'Seller', 'Seller'
		USER = 'User', 'User'

	class Genders(models.TextChoices):
		MALE = 'Male', 'Male'
		FEMALE = 'Female', 'Female'
		OTHER = 'Other', 'Other'

	email = models.EmailField(unique=True)
	phone_number = models.CharField(max_length=20, blank=True)
	location = models.CharField(max_length=255, blank=True)
	gender = models.CharField(max_length=10, choices=Genders.choices, blank=True)
	role = models.CharField(max_length=10, choices=Roles.choices, default=Roles.USER)
	merchant_id = models.CharField(max_length=100, blank=True)

	USERNAME_FIELD = 'email'
	REQUIRED_FIELDS = ['username']

	def save(self, *args, **kwargs):
		if self.is_superuser:
			self.role = self.Roles.ADMIN
		super().save(*args, **kwargs)

# Create your models here.
