import uuid
from django.db import models
from django.contrib.auth.models import User

class FocusSession(models.Model):
    ROOM_CHOICES = [
        ('rain', 'Rainy Cafe 🌧️'),
        ('cyberpunk', 'Cyberpunk Neon Alley 🌆'),
        ('library', 'Ancient Grand Library 📚'),
        ('spaceship', 'Deep Space Orbital 🚀'),
        ('forest', 'Enchanted Woodland 🌲'),
        ('mountain_cabin', 'Snowy Mountain Hearth 🏔️'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='focus_sessions')
    duration_minutes = models.IntegerField(default=25)
    room_preset = models.CharField(max_length=50, choices=ROOM_CHOICES, default='rain')
    completed = models.BooleanField(default=True)
    xp_earned = models.IntegerField(default=50)
    coins_earned = models.IntegerField(default=20)
    notes = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.room_preset} ({self.duration_minutes}m)"
