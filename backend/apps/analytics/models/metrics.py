import uuid
from django.db import models
from django.contrib.auth.models import User

class DailyProductivitySnapshot(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='productivity_snapshots')
    date = models.DateField()
    tasks_completed = models.IntegerField(default=0)
    focus_minutes = models.IntegerField(default=0)
    xp_earned = models.IntegerField(default=0)
    coins_earned = models.IntegerField(default=0)

    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"{self.user.username} - {self.date}: {self.tasks_completed} tasks"
