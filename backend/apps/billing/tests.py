
from decimal import Decimal

from django.utils import timezone
from rest_framework.test import APITestCase, APIClient
from rest_framework import status

from apps.accounts.models import User, UserRole
from apps.orders.models import Order
from apps.billing.models import Bill
from django.urls import reverse

class BillingAPITests(APITestCase):

    def setUp(self):
        self.client = APIClient()

        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="TestPassword123!",
            role=UserRole.ADMIN,
            is_staff=True,
            is_superuser=True,
        )

        self.customer = User.objects.create_user(
            email="customer@example.com",
            password="TestPassword123!",
            role=UserRole.CUSTOMER,
        )

        self.order = Order.objects.create(
            customer=self.customer,
            order_type="TAKEAWAY",
            subtotal=Decimal("500.00"),
            total=Decimal("500.00"),
        )

        self.bill = Bill.objects.create(
            order=self.order,
            subtotal=Decimal("500.00"),
            discount=Decimal("0.00"),
            tax=Decimal("0.00"),
            total=Decimal("500.00"),
            payment_status="PENDING",
        )

        self.payment_url = f"/api/billing/{self.bill.id}/payment/"

    def test_customer_cannot_record_payment(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.payment_url,
            {"payment_method": "CASH"},
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    def test_admin_can_record_payment(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.payment_url,
            {"payment_method": "CASH"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.bill.refresh_from_db()

        self.assertEqual(
            self.bill.payment_status,
            "PAID",
        )

    def test_already_paid_bill_cannot_be_paid_again(self):
        self.bill.payment_status = "PAID"
        self.bill.payment_method = "CASH"
        self.bill.paid_at = timezone.now()
        self.bill.save()

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.payment_url,
            {"payment_method": "CASH"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
