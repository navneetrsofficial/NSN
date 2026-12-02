from django.db import models

class ShopItem(models.Model):
    RARITY_CHOICES = [
        ('common', 'Common'),
        ('rare', 'Rare 🔹'),
        ('epic', 'Epic 💜'),
        ('legendary', 'Legendary 👑'),
    ]

    CATEGORY_CHOICES = [
        ('furniture', 'Furniture & Room'),
        ('wallpaper', 'Wallpapers & Themes'),
        ('pet_cosmetic', 'Pet Accessories'),
        ('avatar_gear', 'Avatar Gear'),
        ('booster', 'Potions & Boosters'),
    ]

    id = models.CharField(primary_key=True, max_length=100)
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='furniture')
    price_coins = models.IntegerField(default=100)
    price_gems = models.IntegerField(default=0)
    rarity = models.CharField(max_length=30, choices=RARITY_CHOICES, default='common')
    description = models.TextField()
    icon_name = models.CharField(max_length=50, default='Package')

    def __str__(self):
        return f"{self.name} ({self.rarity})"
