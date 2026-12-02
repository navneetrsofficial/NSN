import uuid
from django.db import models
from django.contrib.auth.models import User

class Guild(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    tag = models.CharField(max_length=6, unique=True)
    description = models.TextField(blank=True)
    leader = models.ForeignKey(User, on_delete=models.CASCADE, related_name='led_guild')
    members = models.ManyToManyField(User, related_name='guilds')
    guild_xp = models.BigIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.tag}] {self.name}"

class LeaderboardEntry(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='leaderboard_entry')
    weekly_xp = models.IntegerField(default=0)
    monthly_xp = models.IntegerField(default=0)
    all_time_xp = models.BigIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-weekly_xp']
