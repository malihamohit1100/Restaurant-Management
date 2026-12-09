from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from apps.accounts.permissions import IsAdmin
from .models import FoodItem
from .serializers import FoodItemSerializer

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters


class FoodItemViewSet(viewsets.ModelViewSet):
    queryset = FoodItem.objects.select_related("category")
    serializer_class = FoodItemSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = [
        "category",
        "is_available",
    ]

    search_fields = [
        "name",
        "description",
        "category__name",
    ]

    ordering_fields = [
        "name",
        "price",
        "created_at",
    ]

    ordering = ["name"]


    def get_queryset(self):
        queryset = FoodItem.objects.select_related("category")

        if (
            self.request.user.is_authenticated
            and self.request.user.role == "ADMIN"
        ):
            return queryset

        return queryset.filter(
            is_available=True,
            category__is_active=True,
        )

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [AllowAny()]

        return [IsAdmin()]