from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.tasks.models.boss import BossBattle
from apps.tasks.models.task import Task
from apps.tasks.serializers.task_serializers import TaskSerializer, BossBattleSerializer
from apps.tasks.services.task_service import TaskCompletionService


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            return Task.objects.filter(user=user)
        return Task.objects.none()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post', 'patch'])
    def complete(self, request, pk=None):
        task = self.get_object()
        proof = request.data.get('proof', '')
        elapsed_seconds = int(request.data.get('elapsed_seconds', 0) or 0)
        client_date = request.data.get('client_date')

        result = TaskCompletionService.complete_task(
            request.user,
            task,
            proof=proof,
            elapsed_seconds=elapsed_seconds,
            client_date=client_date,
        )
        if result.get("status") in ("already_completed", "verification_required"):
            return Response(result, status=status.HTTP_400_BAD_REQUEST)
        return Response(result, status=status.HTTP_200_OK)


class BossBattleViewSet(viewsets.ModelViewSet):
    serializer_class = BossBattleSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            return BossBattle.objects.filter(user=user)
        return BossBattle.objects.none()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
