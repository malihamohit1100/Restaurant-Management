from rest_framework import serializers
from .models import FoodItem

class FoodItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    class Meta:
        model = FoodItem
        fields = (
            "id",
            "category",
            "category_name",
            "name",
            "description",
            "image",
            "price",
            "preparation_time",
            "is_available",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Food price must be greater than zero."
            )
        return value