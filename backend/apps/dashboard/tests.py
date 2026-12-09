
from rest_framework.test import APITestCase, APIClient
from rest_framework import status

from apps.accounts.models import User, UserRole


class DashboardPermissionTests(APITestCase):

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

        self.dashboard_url = "/api/dashboard/"

    def test_admin_can_access_dashboard(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    def test_customer_cannot_access_dashboard(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.dashboard_url)

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )
