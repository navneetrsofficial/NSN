from django.urls import path
from apps.streaks.views.streak_views import UserStreakView

urlpatterns = [
    path('', UserStreakView.as_view(), name='user_streak'),
]
