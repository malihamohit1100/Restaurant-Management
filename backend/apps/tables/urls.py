from rest_framework.routers import DefaultRouter
from .views import RestaurantTableViewSet

router = DefaultRouter()
router.register("", RestaurantTableViewSet, basename="table")

urlpatterns = router.urls