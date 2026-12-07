from rest_framework import serializers

from apps.menu.models import FoodItem
from .models import Cart, CartItem

class CartItemSerializer(serializers.ModelSerializer):
    food_item_name = serializers.CharField(
        source="food_item.name",
        read_only=True,
    )

    unit_price = serializers.DecimalField(
        source="food_item.price",
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )

    line_total = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = CartItem
        fields = (
            "id",
            "food_item",
            "food_item_name",
            "unit_price",
            "quantity",
            "line_total",
        )
        read_only_fields = (
            "id",
            "food_item_name",
            "unit_price",
            "line_total",
        )

    def validate_food_item(self, value):
        if not value.is_available or not value.category.is_active:
            raise serializers.ValidationError(
                "This food item is currently unavailable."
            )
        return value

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Quantity must be at least one."
            )
        return value

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    subtotal = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = Cart
        fields = ("id", "items", "subtotal", "created_at", "updated_at")