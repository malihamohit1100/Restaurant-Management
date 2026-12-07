from django.conf import settings
from django.db import models

from apps.menu.models import FoodItem

class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cart",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Cart - {self.user.email}"

    @property
    def subtotal(self):
        return sum(
            item.line_total
            for item in self.items.select_related("food_item")
        )

class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name="items",
    )

    food_item = models.ForeignKey(
        FoodItem,
        on_delete=models.CASCADE,
        related_name="cart_items",
    )

    quantity = models.PositiveIntegerField(default=1)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["cart", "food_item"],
                name="unique_food_item_per_cart",
            )
        ]

    @property
    def line_total(self):
        return self.food_item.price * self.quantity

    def __str__(self):
        return f"{self.food_item.name} x {self.quantity}"