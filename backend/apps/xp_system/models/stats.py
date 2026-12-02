import uuid
from django.db import models
from django.contrib.auth.models import User

class UserStats(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='stats')
    level = models.IntegerField(default=1)
    current_xp = models.IntegerField(default=0)
    total_xp = models.BigIntegerField(default=0)
    coins = models.IntegerField(default=100)
    gems = models.IntegerField(default=10)
    skill_points = models.IntegerField(default=0)

    # Skill tree allocations
    productivity_skill = models.IntegerField(default=0)
    focus_skill = models.IntegerField(default=0)
    vitality_skill = models.IntegerField(default=0)
    mastery_skill = models.IntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - Lvl {self.level} ({self.coins} Coins, {self.gems} Gems)"
