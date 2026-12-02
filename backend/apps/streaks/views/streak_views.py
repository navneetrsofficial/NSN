from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.streaks.models.streak import UserStreak
from apps.streaks.services.streak_service import StreakService


class UserStreakView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        streak, _ = UserStreak.objects.get_or_create(user=request.user)
        client_date = request.query_params.get('client_date')
        data = StreakService.get_effective_status(streak, client_date)
        return Response(data)

    def post(self, request):
        # Streak updates are guarded by same-day lock and should come from verified actions
        streak, _ = UserStreak.objects.get_or_create(user=request.user)
        client_date = request.data.get('client_date')
        res = StreakService.record_activity(streak, client_date)
        return Response(res, status=status.HTTP_200_OK)
