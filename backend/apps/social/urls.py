from django.urls import path
from apps.social.views.social_views import LeaderboardView, GuildView

urlpatterns = [
    path('leaderboard/', LeaderboardView.as_view(), name='social_leaderboard'),
    path('guilds/', GuildView.as_view(), name='social_guilds'),
]
