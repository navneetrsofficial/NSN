from django.urls import path
from apps.inventory.views.inventory_views import UserInventoryView

urlpatterns = [
    path('', UserInventoryView.as_view(), name='user_inventory'),
]
