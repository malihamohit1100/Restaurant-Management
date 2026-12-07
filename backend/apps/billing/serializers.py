from rest_framework import serializers

from .models import Bill

class BillSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(
        source="order.order_number",
        read_only=True,
    )

    customer_email = serializers.EmailField(
        source="order.customer.email",
        read_only=True,
    )

    class Meta:
        model = Bill
        fields = (
            "id",
            "order",
            "order_number",
            "customer_email",
            "subtotal",
            "discount",
            "tax",
            "total",
            "payment_method",
            "payment_status",
            "paid_at",
            "created_at",
        )
        read_only_fields = (
            "id",
            "order",
            "subtotal",
            "discount",
            "tax",
            "total",
            "payment_status",
            "paid_at",
            "created_at",
        )