import uuid
from django.db import models
from django.contrib.auth.models import User

class UserInventory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='inventory')
    item_code = models.CharField(max_length=100)
    category = models.CharField(max_length=50, default='furniture')
    quantity = models.IntegerField(default=1)
    is_equipped = models.BooleanField(default=False)
    acquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.item_code} (x{self.quantity})"
