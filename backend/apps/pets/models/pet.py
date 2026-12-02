import uuid
from django.db import models
from django.contrib.auth.models import User

class UserPet(models.Model):
    SPECIES_CHOICES = [
        ('dragon', 'Cosmic Dragon 🐉'),
        ('robot', 'Cyber Droid 🤖'),
        ('fox', 'Spirit Fox 🦊'),
        ('owl', 'Wise Owl 🦉'),
        ('cat', 'Neon Cat 🐱'),
    ]

    STAGE_CHOICES = [
        ('egg', 'Mystery Egg 🥚'),
        ('baby', 'Baby 🐣'),
        ('juvenile', 'Juvenile 🐾'),
        ('evolved', 'Evolved Champion ⚡'),
        ('mythic', 'Mythic Sovereign 👑'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='pet')
    species = models.CharField(max_length=50, choices=SPECIES_CHOICES, default='dragon')
    name = models.CharField(max_length=100, default='Ignis')
    stage = models.CharField(max_length=30, choices=STAGE_CHOICES, default='egg')
    happiness = models.IntegerField(default=85)
    hunger = models.IntegerField(default=15)
    evolution_progress = models.IntegerField(default=0)  # 0 to 100
    equipped_accessory = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} the {self.species} ({self.stage})"
