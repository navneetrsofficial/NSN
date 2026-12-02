import uuid
from django.db import models
from django.contrib.auth.models import User

class UserRoom(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='room')
    wallpaper_id = models.CharField(max_length=100, default='neon_grid')
    flooring_id = models.CharField(max_length=100, default='dark_wood')
    lighting_effect = models.CharField(max_length=50, default='cyber_cyan')
    room_theme = models.CharField(max_length=50, default='cyberpunk')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Virtual Room ({self.room_theme})"

class PlacedFurniture(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room = models.ForeignKey(UserRoom, on_delete=models.CASCADE, related_name='placed_items')
    item_code = models.CharField(max_length=100)
    slot_position = models.CharField(max_length=50, default='center')
    rotation = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.item_code} at {self.slot_position}"
