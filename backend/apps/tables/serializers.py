from rest_framework import serializers
from .models import RestaurantTable

class RestaurantTableSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantTable
        fields = (
            "id",
            "table_number",
            "capacity",
            "status",
            "description",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Table capacity must be at least one."
            )
        return value