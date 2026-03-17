from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from applications.models import SellerApplication
from services.models import Service
from subscription.models import SubscriptionTier, UserSubscription


class Command(BaseCommand):
    help = 'Seed dummy users, services, applications, and subscriptions for demo/testing.'

    def handle(self, *args, **options):
        User = get_user_model()

        admin, admin_created = User.objects.get_or_create(
            email='admin.demo@paintfinish.com',
            defaults={
                'username': 'admin_demo',
                'first_name': 'Admin',
                'last_name': 'Demo',
                'is_staff': True,
                'is_superuser': True,
                'role': User.Roles.ADMIN,
            },
        )
        if admin_created:
            admin.set_password('AdminDemo123!')
            admin.save()

        seller, seller_created = User.objects.get_or_create(
            email='seller.demo@paintfinish.com',
            defaults={
                'username': 'seller_demo',
                'first_name': 'Sofia',
                'last_name': 'Reyes',
                'phone_number': '09171234567',
                'location': 'Quezon City',
                'gender': 'Female',
                'role': User.Roles.SELLER,
                'merchant_id': 'DUMMY-MERCHANT-SELLER-001',
            },
        )
        if seller_created:
            seller.set_password('SellerDemo123!')
            seller.save()

        buyer, buyer_created = User.objects.get_or_create(
            email='user.demo@paintfinish.com',
            defaults={
                'username': 'user_demo',
                'first_name': 'Marco',
                'last_name': 'Dela Cruz',
                'phone_number': '09179876543',
                'location': 'Makati City',
                'gender': 'Male',
                'role': User.Roles.USER,
            },
        )
        if buyer_created:
            buyer.set_password('UserDemo123!')
            buyer.save()

        pending_user, pending_created = User.objects.get_or_create(
            email='applicant.pending@paintfinish.com',
            defaults={
                'username': 'applicant_pending',
                'first_name': 'Lea',
                'last_name': 'Santos',
                'phone_number': '09170000001',
                'location': 'Pasig City',
                'gender': 'Female',
                'role': User.Roles.USER,
            },
        )
        if pending_created:
            pending_user.set_password('PendingDemo123!')
            pending_user.save()

        declined_user, declined_created = User.objects.get_or_create(
            email='applicant.declined@paintfinish.com',
            defaults={
                'username': 'applicant_declined',
                'first_name': 'Paolo',
                'last_name': 'Mendoza',
                'phone_number': '09170000002',
                'location': 'Taguig City',
                'gender': 'Male',
                'role': User.Roles.USER,
            },
        )
        if declined_created:
            declined_user.set_password('DeclinedDemo123!')
            declined_user.save()

        tier_1, _ = SubscriptionTier.objects.get_or_create(
            name='Tier 1',
            defaults={'price': Decimal('3.00'), 'max_usage': 3},
        )
        tier_2, _ = SubscriptionTier.objects.get_or_create(
            name='Tier 2',
            defaults={'price': Decimal('5.00'), 'max_usage': 5},
        )
        tier_3, _ = SubscriptionTier.objects.get_or_create(
            name='Tier 3',
            defaults={'price': Decimal('10.00'), 'max_usage': 10},
        )

        UserSubscription.objects.update_or_create(
            user=buyer,
            defaults={
                'tier': tier_2,
                'usage_left': 5,
                'is_active': True,
            },
        )

        SellerApplication.objects.update_or_create(
            user=pending_user,
            defaults={
                'status': SellerApplication.Status.PENDING,
                'decline_reason': '',
            },
        )

        SellerApplication.objects.update_or_create(
            user=declined_user,
            defaults={
                'status': SellerApplication.Status.DECLINED,
                'decline_reason': 'Incomplete service portfolio samples.',
            },
        )

        self.stdout.write(self.style.SUCCESS('Dummy data seeded successfully.'))
