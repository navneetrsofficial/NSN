from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.notifications.models.notification import Notification
from apps.notifications.services.notification_service import NotificationService

class NotificationListView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        notes = Notification.objects.filter(user=request.user)[:30]
        data = [
            {
                "id": str(n.id),
                "title": n.title,
                "message": n.message,
                "notification_type": n.notification_type,
                "is_read": n.is_read,
                "created_at": n.created_at
            }
            for n in notes
        ]
        return Response(data)

    def patch(self, request):
        NotificationService.mark_all_read(request.user)
        return Response({"status": "all_read"})
