from rest_framework import viewsets

from apps.accounts.permissions import IsAdminOrStaff
from .models import RestaurantTable
from .serializers import RestaurantTableSerializer

class RestaurantTableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer
    permission_classes = [IsAdminOrStaff]
    filterset_fields = ["status", "capacity"]
    search_fields = ["table_number"]
    ordering_fields = ["table_number", "capacity"]