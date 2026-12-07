from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminOrStaff, IsCustomer
from apps.cart.models import Cart
from apps.billing.models import Bill

from .models import Order, OrderItem
from .serializers import OrderSerializer

class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Order.objects.select_related(
            "customer",
            "table",
        ).prefetch_related("items")

        if self.request.user.role in ["ADMIN", "STAFF"]:
            return queryset

        return queryset.filter(customer=self.request.user)

class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Order.objects.select_related(
            "customer",
            "table",
        ).prefetch_related("items")

        if self.request.user.role in ["ADMIN", "STAFF"]:
            return queryset

        return queryset.filter(customer=self.request.user)

class PlaceOrderView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    @transaction.atomic
    def post(self, request):
        cart = get_object_or_404(
            Cart.objects.select_for_update(),
            user=request.user,
        )

        cart_items = list(
            cart.items.select_related(
                "food_item",
                "food_item__category",
            )
        )

        if not cart_items:
            return Response(
                {"detail": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order_type = request.data.get(
            "order_type",
            Order.OrderType.TAKEAWAY,
        )

        valid_types = Order.OrderType.values

        if order_type not in valid_types:
            return Response(
                {"detail": "Invalid order type."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        table = None
        table_id = request.data.get("table")

        if order_type == Order.OrderType.DINE_IN:
            if not table_id:
                return Response(
                    {"detail": "A table is required for dine-in."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            from apps.tables.models import RestaurantTable

            table = get_object_or_404(
                RestaurantTable.objects.select_for_update(),
                id=table_id,
                status=RestaurantTable.TableStatus.AVAILABLE,
            )

        elif table_id:
            return Response(
                {"detail": "Tables are only used for dine-in orders."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        delivery_address = request.data.get("delivery_address", "")

        if order_type == Order.OrderType.DELIVERY and not delivery_address:
            return Response(
                {"detail": "A delivery address is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = Decimal("0.00")

        for item in cart_items:
            if (
                not item.food_item.is_available
                or not item.food_item.category.is_active
            ):
                return Response(
                    {
                        "detail": (
                            f"{item.food_item.name} is unavailable."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            subtotal += item.food_item.price * item.quantity

        order = Order.objects.create(
            customer=request.user,
            order_type=order_type,
            table=table,
            delivery_address=delivery_address,
            subtotal=subtotal,
            total=subtotal,
            notes=request.data.get("notes", ""),
        )

        for item in cart_items:
            food = item.food_item
            price = food.price

            OrderItem.objects.create(
                order=order,
                food_item=food,
                food_name=food.name,
                unit_price=price,
                quantity=item.quantity,
                line_total=price * item.quantity,
            )

        # Create the bill automatically.
        Bill.objects.create(
            order=order,
            subtotal=subtotal,
            total=subtotal,
        )

        if table:
            table.status = "OCCUPIED"
            table.save(update_fields=["status", "updated_at"])

        cart.items.all().delete()

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )

class UpdateOrderStatusView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    # Only forward status transitions are allowed.
    ALLOWED_TRANSITIONS = {
        "PENDING": ["CONFIRMED", "CANCELLED"],
        "CONFIRMED": ["PREPARING", "CANCELLED"],
        "PREPARING": ["READY", "CANCELLED"],
        "READY": ["COMPLETED"],
        "COMPLETED": [],
        "CANCELLED": [],
    }

    def patch(self, request, pk):
        order = get_object_or_404(
            Order.objects.select_related("table"),
            pk=pk,
        )

        new_status = request.data.get("status")

        if new_status not in Order.OrderStatus.values:
            return Response(
                {"detail": "Invalid order status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        allowed = self.ALLOWED_TRANSITIONS.get(order.status, [])

        if new_status not in allowed:
            return Response(
                {
                    "detail": (
                        f"Cannot change order from "
                        f"{order.status} to {new_status}."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = new_status
        order.save(update_fields=["status", "updated_at"])

        if (
            order.table
            and new_status in ["COMPLETED", "CANCELLED"]
        ):
            order.table.status = "AVAILABLE"
            order.table.save(
                update_fields=["status", "updated_at"]
            )

        return Response(OrderSerializer(order).data)