from django.urls import path
from apps.shop.views.shop_views import ShopCatalogView, ShopPurchaseView, MysteryBoxView

urlpatterns = [
    path('items/', ShopCatalogView.as_view(), name='shop_items'),
    path('purchase/', ShopPurchaseView.as_view(), name='shop_purchase'),
    path('mystery-box/', MysteryBoxView.as_view(), name='shop_mystery_box'),
]
