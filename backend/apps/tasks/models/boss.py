import uuid
from django.db import models
from django.contrib.auth.models import User

class BossBattle(models.Model):
    BOSS_TYPES = [
        ('cyber_dragon', 'Cyber Dragon 🐉'),
        ('glitch_hydra', 'Glitch Hydra 👾'),
        ('procrastination_golem', 'Procrastination Golem 🗿'),
        ('chronos_wraith', 'Chronos Wraith ⏳'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='boss_battles')
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True, default="A monstrous obstacle stands in your path. Complete sub-quests to strike!")
    boss_type = models.CharField(max_length=50, choices=BOSS_TYPES, default='cyber_dragon')
    max_hp = models.IntegerField(default=500)
    current_hp = models.IntegerField(default=500)
    xp_reward = models.IntegerField(default=500)
    coin_reward = models.IntegerField(default=200)
    gem_reward = models.IntegerField(default=25)
    is_defeated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    defeated_at = models.DateTimeField(null=True, blank=True)

    def take_damage(self, damage_amount):
        self.current_hp = max(0, self.current_hp - damage_amount)
        if self.current_hp == 0 and not self.is_defeated:
            self.is_defeated = True
            from django.utils import timezone
            self.defeated_at = timezone.now()
        self.save()
        return self.is_defeated

    def __str__(self):
        return f"{self.name} ({self.current_hp}/{self.max_hp} HP)"
