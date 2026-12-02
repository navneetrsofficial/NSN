from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from apps.timer.models.session import FocusSession
from apps.timer.services.timer_service import TimerService

class FocusSessionView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        sessions = FocusSession.objects.filter(user=request.user)[:20]
        data = [
            {
                "id": str(s.id),
                "duration_minutes": s.duration_minutes,
                "room_preset": s.room_preset,
                "xp_earned": s.xp_earned,
                "coins_earned": s.coins_earned,
                "created_at": s.created_at
            }
            for s in sessions
        ]
        return Response(data)

    def post(self, request):
        duration = int(request.data.get('duration_minutes', 25))
        room = request.data.get('room_preset', 'rain')
        notes = request.data.get('notes', '')
        client_date = request.data.get('client_date')
        result = TimerService.record_session(request.user, duration, room, notes, client_date=client_date)
        return Response(result, status=status.HTTP_201_CREATED)
