from django.urls import re_path
from .consumers import FocusRoomConsumer

websocket_urlpatterns = [
    re_path(r'ws/focus/(?P<room_name>\w+)/$', FocusRoomConsumer.as_asgi()),
]
