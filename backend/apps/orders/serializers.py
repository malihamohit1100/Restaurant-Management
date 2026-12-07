from rest_framework import serializers

from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = (
            "id",
            "food_item",
            "food_name",
            "unit_price",
            "quantity",
            "line_total",
        )

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "customer",
            "customer_email",
            "order_type",
            "table",
            "delivery_address",
            "items",
            "subtotal",
            "total",
            "status",
            "notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "order_number",
            "customer",
            "subtotal",
            "total",
            "status",
            "created_at",
            "updated_at",
        )