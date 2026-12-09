
from decimal import Decimal

from rest_framework.test import APITestCase, APIClient
from rest_framework import status

from apps.accounts.models import User, UserRole
from apps.categories.models import Category
from apps.menu.models import FoodItem
from apps.cart.models import Cart, CartItem


class CartAPITests(APITestCase):

    def setUp(self):
        self.client = APIClient()

        self.customer = User.objects.create_user(
            email="customer@example.com",
            password="TestPassword123!",
            role=UserRole.CUSTOMER,
        )

        self.other_customer = User.objects.create_user(
            email="other@example.com",
            password="TestPassword123!",
            role=UserRole.CUSTOMER,
        )

        self.category = Category.objects.create(
            name="Pizza",
            is_active=True,
        )

        self.food = FoodItem.objects.create(
            category=self.category,
            name="Cheese Pizza",
            description="Cheese pizza",
            price=Decimal("400.00"),
            preparation_time=20,
            is_available=True,
        )

        self.cart, _ = Cart.objects.get_or_create(
            user=self.customer
        )

        self.other_cart, _ = Cart.objects.get_or_create(
            user=self.other_customer
        )

        self.cart_url = "/api/cart/"
        self.add_url = "/api/cart/items/add/"

    def test_customer_can_view_own_cart(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.cart_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    def test_customer_can_add_food_to_cart(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.add_url,
            {
                "food_item": self.food.id,
                "quantity": 2,
            },
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_200_OK,
                status.HTTP_201_CREATED,
            ],
        )

        self.assertTrue(
            CartItem.objects.filter(
                cart=self.cart,
                food_item=self.food,
            ).exists()
        )

    def test_zero_quantity_is_rejected(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.add_url,
            {
                "food_item": self.food.id,
                "quantity": 0,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_customer_cannot_access_another_users_cart_item(self):
        other_item = CartItem.objects.create(
            cart=self.other_cart,
            food_item=self.food,
            quantity=1,
        )

        self.client.force_authenticate(user=self.customer)

        response = self.client.patch(
            f"/api/cart/items/{other_item.id}/",
            {"quantity": 5},
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_403_FORBIDDEN,
                status.HTTP_404_NOT_FOUND,
            ],
        )

        other_item.refresh_from_db()
        self.assertEqual(other_item.quantity, 1)

    def test_cart_uses_database_food_price(self):
        CartItem.objects.create(
            cart=self.cart,
            food_item=self.food,
            quantity=2,
        )

        self.assertEqual(
            self.cart.subtotal,
            Decimal("800.00"),
        )
