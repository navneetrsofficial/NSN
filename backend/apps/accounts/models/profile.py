import random
import uuid
from django.db import models
from django.contrib.auth.models import User


def generate_unique_nsn_id():
    for _ in range(25):
        candidate = str(random.randint(1000000, 9999999))
        if not UserProfile.objects.filter(nsn_id=candidate).exists():
            return candidate
    return str(random.randint(1000000, 9999999))


class UserProfile(models.Model):
    MOOD_CHOICES = [
        ('determined', 'Determined 🔥'),
        ('energized', 'Energized ⚡'),
        ('focused', 'Deep Focus 🎯'),
        ('tired', 'Tired 😴'),
        ('victorious', 'Victorious 🏆'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    nsn_id = models.CharField(max_length=7, unique=True, null=True, blank=True)
    display_name = models.CharField(max_length=100)
    title = models.CharField(max_length=100, default='Challenger')
    avatar_preset = models.CharField(max_length=50, default='cyber-warrior')
    pet_species = models.CharField(max_length=50, default='dragon')
    pet_name = models.CharField(max_length=100, default='Cosmic Dragon')
    avatar_mood = models.CharField(max_length=30, choices=MOOD_CHOICES, default='determined')
    avatar_energy = models.IntegerField(default=100)
    bio = models.TextField(blank=True, default="Leveling up daily through deep focus and relentless execution.")
    sound_enabled = models.BooleanField(default=True)
    sound_volume = models.IntegerField(default=80)
    theme_preference = models.CharField(max_length=50, default='Gothic Noir')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.nsn_id:
            self.nsn_id = generate_unique_nsn_id()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.display_name} ({self.nsn_id})"
