from django.contrib import admin
from django.urls import path, include

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),

    # Authentication
    path("api/auth/", include("apps.accounts.urls")),

    # Restaurant management
    path("api/categories/", include("apps.categories.urls")),
    path("api/menu/", include("apps.menu.urls")),
    path("api/tables/", include("apps.tables.urls")),

    # Customer operations
    path("api/cart/", include("apps.cart.urls")),
    path("api/orders/", include("apps.orders.urls")),

    # Billing and reports
    path("api/billing/", include("apps.billing.urls")),
    path("api/dashboard/", include("apps.dashboard.urls")),

    # API documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )