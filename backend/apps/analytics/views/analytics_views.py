from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from apps.analytics.services.analytics_service import AnalyticsService

class AnalyticsSummaryView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        summary = AnalyticsService.get_summary(request.user)
        return Response(summary)
