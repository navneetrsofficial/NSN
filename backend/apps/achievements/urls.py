from django.urls import path
from apps.achievements.views.achievement_views import AchievementListView

urlpatterns = [
    path('', AchievementListView.as_view(), name='achievement_list'),
]
