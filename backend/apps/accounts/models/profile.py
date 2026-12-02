import uuid
from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    AVATAR_PRESETS = [
        ('cyber_warrior', 'Cyber Warrior'),
        ('pixel_mage', 'Pixel Mage'),
        ('space_ranger', 'Space Ranger'),
        ('shadow_ninja', 'Shadow Ninja'),
        ('solar_cleric', 'Solar Cleric'),
    ]

    MOOD_CHOICES = [
        ('determined', 'Determined 🔥'),
        ('energized', 'Energized ⚡'),
        ('focused', 'Deep Focus 🎯'),
        ('tired', 'Tired 😴'),
        ('victorious', 'Victorious 🏆'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    display_name = models.CharField(max_length=100)
    title = models.CharField(max_length=100, default='Novice Adventurer')
    avatar_preset = models.CharField(max_length=50, choices=AVATAR_PRESETS, default='cyber_warrior')
    avatar_mood = models.CharField(max_length=30, choices=MOOD_CHOICES, default='determined')
    avatar_energy = models.IntegerField(default=100)
    bio = models.TextField(blank=True, default="Ready to conquer today's quest!")
    sound_enabled = models.BooleanField(default=True)
    sound_volume = models.IntegerField(default=80)
    theme_preference = models.CharField(max_length=30, default='dark_neon')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.display_name} ({self.title})"
