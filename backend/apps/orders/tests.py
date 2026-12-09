
from decimal import Decimal

from rest_framework.test import APITestCase, APIClient
from rest_framework import status

from apps.accounts.models import User, UserRole
from apps.categories.models import Category
from apps.menu.models import FoodItem
from apps.orders.models import Order, OrderItem


class OrderAPITests(APITestCase):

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
            name="Drinks",
            is_active=True,
        )

        self.food = FoodItem.objects.create(
            category=self.category,
            name="Orange Juice",
            description="Fresh orange juice",
            price=Decimal("120.00"),
            preparation_time=5,
            is_available=True,
        )

        self.order = Order.objects.create(
            customer=self.customer,
            order_type="TAKEAWAY",
            subtotal=Decimal("240.00"),
            total=Decimal("240.00"),
        )

        self.other_order = Order.objects.create(
            customer=self.other_customer,
            order_type="TAKEAWAY",
            subtotal=Decimal("120.00"),
            total=Decimal("120.00"),
        )

        OrderItem.objects.create(
            order=self.order,
            food_item=self.food,
            food_name=self.food.name,
            unit_price=Decimal("120.00"),
            quantity=2,
            line_total=Decimal("240.00"),
        )

        self.orders_url = "/api/orders/"

    def test_customer_sees_only_own_orders(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.orders_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        results = response.data.get("results", response.data)

        returned_ids = [
            item["id"] for item in results
        ]

        self.assertIn(self.order.id, returned_ids)
        self.assertNotIn(self.other_order.id, returned_ids)

    def test_order_item_keeps_original_price_snapshot(self):
        original_price = self.order.items.first().unit_price

        self.food.price = Decimal("150.00")
        self.food.save()

        order_item = self.order.items.first()

        self.assertEqual(
            original_price,
            Decimal("120.00"),
        )

        self.assertEqual(
            order_item.unit_price,
            Decimal("120.00"),
        )
