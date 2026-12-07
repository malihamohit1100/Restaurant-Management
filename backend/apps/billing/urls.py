from django.urls import path

from .views import (
    BillListView,
    BillDetailView,
    RecordPaymentView,
)

urlpatterns = [
    path("", BillListView.as_view(), name="bill-list"),
    path("<int:pk>/", BillDetailView.as_view(), name="bill-detail"),
    path(
        "<int:pk>/payment/",
        RecordPaymentView.as_view(),
        name="record-payment",
    ),
]