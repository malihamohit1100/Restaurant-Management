from django.urls import path

from .views import DashboardView, SalesReportView

urlpatterns = [
    path("", DashboardView.as_view(), name="dashboard"),
    path("sales/", SalesReportView.as_view(), name="sales-report"),
]