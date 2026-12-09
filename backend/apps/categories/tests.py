from rest_framework.test import APITestCase
from rest_framework import status

from apps.accounts.models import User
from .models import Category


class CategoryAPITests(APITestCase):

    def setUp(self):
        self.admin = User.objects.create_superuser(
            email="admin@test.com",
            password="TestPassword123!",
        )

        self.customer = User.objects.create_user(
            email="customer@test.com",
            password="TestPassword123!",
        )

        self.category = Category.objects.create(
            name="Burgers",
        )

    def test_public_can_view_categories(self):
        response = self.client.get("/api/categories/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_customer_cannot_create_category(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            "/api/categories/",
            {"name": "Pizza"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_admin_can_create_category(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            "/api/categories/",
            {"name": "Pizza"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )