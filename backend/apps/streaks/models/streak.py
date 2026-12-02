import uuid
from django.db import models
from django.contrib.auth.models import User

class UserStreak(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='streak')
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    last_active_date = models.DateField(null=True, blank=True)
    freeze_count = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.user.username} - {self.current_streak} days streak"
