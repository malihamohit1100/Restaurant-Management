from rest_framework.routers import DefaultRouter
from .views import FoodItemViewSet

router = DefaultRouter()
router.register("", FoodItemViewSet, basename="food")

urlpatterns = router.urls