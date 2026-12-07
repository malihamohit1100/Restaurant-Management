from django.db import models
from apps.categories.models import Category

class FoodItem(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="food_items",
    )

    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)

    image = models.ImageField(
        upload_to="menu/foods/",
        blank=True,
        null=True,
    )

    price = models.DecimalField(max_digits=10, decimal_places=2)

    preparation_time = models.PositiveIntegerField(
        default=15,
        help_text="Preparation time in minutes",
    )

    is_available = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ["name"]