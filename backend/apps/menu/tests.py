
from decimal import Decimal

from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status

from apps.accounts.models import User, UserRole
from apps.categories.models import Category
from apps.menu.models import FoodItem


class MenuAPITests(APITestCase):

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

        self.category = Category.objects.create(
            name="Burgers",
            is_active=True,
        )

        self.food = FoodItem.objects.create(
            category=self.category,
            name="Chicken Burger",
            description="Grilled chicken burger",
            price=Decimal("250.00"),
            preparation_time=15,
            is_available=True,
        )

        self.menu_url = "/api/menu/"

    def test_public_can_view_available_menu(self):
        response = self.client.get(self.menu_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_menu_hides_unavailable_food_from_public(self):
        self.food.is_available = False
        self.food.save()

        response = self.client.get(self.menu_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        results = response.data.get("results", response.data)

        returned_ids = [
            item["id"] for item in results
        ]

        self.assertNotIn(self.food.id, returned_ids)

    def test_customer_cannot_create_food(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.menu_url,
            {
                "category": self.category.id,
                "name": "New Burger",
                "description": "Test item",
                "price": "300.00",
                "preparation_time": 10,
                "is_available": True,
            },
            format="multipart",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    def test_admin_can_create_food(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.menu_url,
            {
                "category": self.category.id,
                "name": "Beef Burger",
                "description": "Test beef burger",
                "price": "350.00",
                "preparation_time": 20,
                "is_available": True,
            },
            format="multipart",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

    def test_invalid_zero_price_is_rejected(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.menu_url,
            {
                "category": self.category.id,
                "name": "Invalid Burger",
                "description": "Invalid price test",
                "price": "0.00",
                "preparation_time": 10,
                "is_available": True,
            },
            format="multipart",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
