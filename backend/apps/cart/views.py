from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsCustomer
from apps.menu.models import FoodItem

from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer

class CartView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart

    def get(self, request):
        cart = self.get_cart(request.user)

        return Response(CartSerializer(cart).data)

class AddCartItemView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def post(self, request):
        food_item_id = request.data.get("food_item")
        quantity = request.data.get("quantity", 1)

        try:
            quantity = int(quantity)
        except (ValueError, TypeError):
            return Response(
                {"detail": "Quantity must be a valid integer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if quantity < 1:
            return Response(
                {"detail": "Quantity must be at least one."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        food = get_object_or_404(
            FoodItem,
            id=food_item_id,
            is_available=True,
            category__is_active=True,
        )

        cart, _ = Cart.objects.get_or_create(user=request.user)

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            food_item=food,
            defaults={"quantity": quantity},
        )

        if not created:
            item.quantity += quantity
            item.save(update_fields=["quantity"])

        return Response(
            CartSerializer(cart).data,
            status=status.HTTP_200_OK,
        )

class UpdateCartItemView(generics.UpdateAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated, IsCustomer]
    http_method_names = ["patch", "put"]

    def get_queryset(self):
        return CartItem.objects.filter(cart__user=self.request.user)

class RemoveCartItemView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_queryset(self):
        return CartItem.objects.filter(cart__user=self.request.user)