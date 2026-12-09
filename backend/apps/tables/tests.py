
from rest_framework.test import APITestCase, APIClient
from rest_framework import status

from apps.accounts.models import User, UserRole
from apps.tables.models import RestaurantTable


class TablePermissionTests(APITestCase):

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

        self.table = RestaurantTable.objects.create(
            table_number=1,
            capacity=4,
            status="AVAILABLE",
        )

        self.tables_url = "/api/tables/"

    def test_customer_cannot_view_tables(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.tables_url)

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    def test_admin_can_view_tables(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.tables_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    def test_customer_cannot_create_table(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.tables_url,
            {
                "table_number": 2,
                "capacity": 4,
                "status": "AVAILABLE",
            },
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    def test_admin_can_create_table(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.tables_url,
            {
                "table_number": 3,
                "capacity": 6,
                "status": "AVAILABLE",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )
