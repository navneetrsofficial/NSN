from django.urls import path
from apps.notifications.views.notification_views import NotificationListView

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification_list'),
]
