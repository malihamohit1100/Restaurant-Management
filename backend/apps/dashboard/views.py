from decimal import Decimal

from django.db.models import Sum, Count
from django.utils import timezone

from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin
from apps.accounts.models import User
from apps.categories.models import Category
from apps.menu.models import FoodItem
from apps.orders.models import Order
from apps.billing.models import Bill
from apps.orders.serializers import OrderSerializer

class DashboardView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        today = timezone.localdate()

        total_food = FoodItem.objects.count()
        total_categories = Category.objects.count()

        total_customers = User.objects.filter(
            role="CUSTOMER"
        ).count()

        total_orders = Order.objects.count()

        today_orders = Order.objects.filter(
            created_at__date=today
        )

        today_sales = Bill.objects.filter(
            payment_status="PAID",
            paid_at__date=today,
        ).aggregate(
            total=Sum("total")
        )["total"] or Decimal("0.00")

        overall_sales = Bill.objects.filter(
            payment_status="PAID"
        ).aggregate(
            total=Sum("total")
        )["total"] or Decimal("0.00")

        recent_orders = Order.objects.select_related(
            "customer"
        ).prefetch_related(
            "items"
        )[:10]

        return Response({
            "total_food_items": total_food,
            "total_categories": total_categories,
            "total_customers": total_customers,
            "total_orders": total_orders,
            "today_orders": today_orders.count(),
            "today_sales": today_sales,
            "overall_sales": overall_sales,
            "recent_orders": OrderSerializer(
                recent_orders,
                many=True,
            ).data,
        })


class SalesReportView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        from datetime import timedelta

        end_date = timezone.localdate()
        start_date = end_date - timedelta(days=29)

        bills = Bill.objects.filter(
            payment_status="PAID",
            paid_at__date__gte=start_date,
            paid_at__date__lte=end_date,
        )

        report = (
            bills
            .values("paid_at__date")
            .annotate(
                sales=Sum("total"),
                number_of_bills=Count("id"),
            )
            .order_by("paid_at__date")
        )

        return Response({
            "start_date": start_date,
            "end_date": end_date,
            "daily_sales": list(report),
        })