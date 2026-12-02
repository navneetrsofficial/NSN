from apps.notifications.models.notification import Notification

class NotificationService:
    @classmethod
    def dispatch(cls, user, title, message, notification_type="system"):
        return Notification.objects.create(
            user=user,
            title=title,
            message=message,
            notification_type=notification_type
        )

    @classmethod
    def mark_all_read(cls, user):
        Notification.objects.filter(user=user, is_read=False).update(is_read=True)
        return True
