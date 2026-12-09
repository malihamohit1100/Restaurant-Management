from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsAdminOrStaff
from .models import RestaurantTable
from .serializers import RestaurantTableSerializer


class RestaurantTableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer

    filterset_fields = ["status", "capacity"]
    search_fields = ["table_number"]
    ordering_fields = ["table_number", "capacity"]

    def get_queryset(self):
        queryset = RestaurantTable.objects.all()

        if self.request.user.role == "CUSTOMER":
            return queryset.filter(status="AVAILABLE")

        return queryset

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [IsAuthenticated()]

        return [IsAdminOrStaff()]