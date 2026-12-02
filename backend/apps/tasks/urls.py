from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.tasks.views.task_views import TaskViewSet, BossBattleViewSet

router = DefaultRouter()
router.register(r'bosses', BossBattleViewSet, basename='boss_battles')
router.register(r'', TaskViewSet, basename='tasks')

urlpatterns = [
    path('', include(router.urls)),
]
