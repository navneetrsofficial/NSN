"""
Root URL Configuration for NSN project.
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/tasks/', include('apps.tasks.urls')),
    path('api/v1/timer/', include('apps.timer.urls')),
    path('api/v1/avatars/', include('apps.avatars.urls')),
    path('api/v1/pets/', include('apps.pets.urls')),
    path('api/v1/achievements/', include('apps.achievements.urls')),
    path('api/v1/xp/', include('apps.xp_system.urls')),
    path('api/v1/streaks/', include('apps.streaks.urls')),
    path('api/v1/inventory/', include('apps.inventory.urls')),
    path('api/v1/shop/', include('apps.shop.urls')),
    path('api/v1/room/', include('apps.room.urls')),
    path('api/v1/analytics/', include('apps.analytics.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
    path('api/v1/social/', include('apps.social.urls')),
]
