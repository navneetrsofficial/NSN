from django.urls import path
from apps.room.views.room_views import UserRoomView, FurniturePlaceView

urlpatterns = [
    path('', UserRoomView.as_view(), name='user_room'),
    path('furniture/place/', FurniturePlaceView.as_view(), name='furniture_place'),
]
