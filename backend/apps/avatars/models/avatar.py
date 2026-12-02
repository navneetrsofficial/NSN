import uuid
from django.db import models
from django.contrib.auth.models import User

class AvatarCustomization(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='avatar_customization')
    archetype = models.CharField(max_length=50, default='cyber_warrior')
    hair_style = models.CharField(max_length=50, default='cyber_spikes')
    hair_color = models.CharField(max_length=30, default='#00f0ff')
    skin_tone = models.CharField(max_length=30, default='#ffe0bd')
    outfit_id = models.CharField(max_length=50, default='starter_suit')
    aura_effect = models.CharField(max_length=50, default='neon_pulse')
    companion_accessory = models.CharField(max_length=50, blank=True)
    voice_pack = models.CharField(max_length=50, default='heroic')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Avatar ({self.archetype})"
