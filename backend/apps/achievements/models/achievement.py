import uuid
from django.db import models
from django.contrib.auth.models import User

class UserAchievement(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    achievement_key = models.CharField(max_length=100)
    title = models.CharField(max_length=150)
    description = models.TextField()
    badge_icon = models.CharField(max_length=50, default='Award')
    xp_reward = models.IntegerField(default=100)
    coin_reward = models.IntegerField(default=50)
    gem_reward = models.IntegerField(default=5)
    unlocked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'achievement_key')
        ordering = ['-unlocked_at']

    def __str__(self):
        return f"{self.user.username} unlocked {self.title}"
