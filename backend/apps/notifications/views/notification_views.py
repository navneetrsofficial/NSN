from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from apps.notifications.models.notification import Notification
from apps.notifications.services.notification_service import NotificationService


class NotificationListView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        notes = Notification.objects.filter(user=request.user)[:30]
        unread_count = Notification.objects.filter(user=request.user, is_read=False).count()
        data = [
            {
                "id": str(n.id),
                "title": n.title,
                "message": n.message,
                "notification_type": n.notification_type,
                "is_read": n.is_read,
                "created_at": n.created_at,
            }
            for n in notes
        ]
        return Response({"unread_count": unread_count, "notifications": data})

    def patch(self, request):
        note_id = request.data.get("id")
        if note_id:
            Notification.objects.filter(id=note_id, user=request.user).update(is_read=True)
            return Response({"status": "read", "id": note_id})
        NotificationService.mark_all_read(request.user)
        return Response({"status": "all_read"})
