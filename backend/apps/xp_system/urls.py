from django.urls import path
from apps.xp_system.views.xp_views import UserStatsView

urlpatterns = [
    path('stats/', UserStatsView.as_view(), name='user_stats'),
]
