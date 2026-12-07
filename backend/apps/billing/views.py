from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminOrStaff
from .models import Bill
from .serializers import BillSerializer

class BillListView(generics.ListAPIView):
    serializer_class = BillSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Bill.objects.select_related("order", "order__customer")

        if self.request.user.role in ["ADMIN", "STAFF"]:
            return queryset

        return queryset.filter(order__customer=self.request.user)

class BillDetailView(generics.RetrieveAPIView):
    serializer_class = BillSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Bill.objects.select_related("order", "order__customer")

        if self.request.user.role in ["ADMIN", "STAFF"]:
            return queryset

        return queryset.filter(order__customer=self.request.user)

class RecordPaymentView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    def post(self, request, pk):
        bill = get_object_or_404(
            Bill.objects.select_related("order"),
            pk=pk,
        )

        if bill.payment_status == Bill.PaymentStatus.PAID:
            return Response(
                {"detail": "This bill has already been paid."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        method = request.data.get("payment_method")

        if method not in Bill.PaymentMethod.values:
            return Response(
                {"detail": "Invalid payment method."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        bill.payment_method = method
        bill.payment_status = Bill.PaymentStatus.PAID
        bill.paid_at = timezone.now()

        bill.save(
            update_fields=[
                "payment_method",
                "payment_status",
                "paid_at",
                "updated_at",
            ]
        )

        return Response(BillSerializer(bill).data)