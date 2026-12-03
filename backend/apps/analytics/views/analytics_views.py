from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.analytics.services.analytics_service import AnalyticsService


class AnalyticsSummaryView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        range_type = request.query_params.get('range', 'weekly')
        if range_type not in ('weekly', 'monthly', 'yearly'):
            range_type = 'weekly'
        client_date = request.query_params.get('client_date')
        summary = AnalyticsService.get_summary(request.user, range_type=range_type, client_date=client_date)
        return Response(summary)


class AnalyticsRecordView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        tasks_completed = int(request.data.get('tasks_completed', 0) or 0)
        focus_minutes = int(request.data.get('focus_minutes', 0) or 0)
        xp_earned = int(request.data.get('xp_earned', 0) or 0)
        coins_earned = int(request.data.get('coins_earned', 0) or 0)
        client_date = request.data.get('client_date')

        snap = AnalyticsService.record_activity(
            request.user,
            tasks_completed=tasks_completed,
            focus_minutes=focus_minutes,
            xp_earned=xp_earned,
            coins_earned=coins_earned,
            client_date=client_date,
        )
        return Response({
            "date": snap.date.isoformat(),
            "tasks_completed": snap.tasks_completed,
            "focus_minutes": snap.focus_minutes,
            "xp_earned": snap.xp_earned,
        }, status=status.HTTP_200_OK)
