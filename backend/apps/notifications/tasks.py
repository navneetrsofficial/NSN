from celery import shared_task
from django.contrib.auth.models import User
from apps.notifications.models.notification import Notification

@shared_task
def send_daily_streak_reminder():
    """Celery scheduled task to alert users about active streaks"""
    users = User.objects.filter(is_active=True)
    for u in users:
        Notification.objects.create(
            user=u,
            title="Maintain Your Streak! 🔥",
            message="Your pet is cheering for you! Complete a quest before midnight to keep your streak burning!",
            notification_type="streak"
        )
    return f"Reminders generated for {users.count()} users."

@shared_task
def send_pet_reaction_reminder(user_id, pet_name, message):
    try:
        user = User.objects.get(id=user_id)
        Notification.objects.create(
            user=user,
            title=f"{pet_name} misses you! 🐾",
            message=message,
            notification_type="pet"
        )
    except User.DoesNotExist:
        pass
