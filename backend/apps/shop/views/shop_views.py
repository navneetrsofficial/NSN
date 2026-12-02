import random
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.shop.models.item import ShopItem
from apps.xp_system.models.stats import UserStats
from apps.inventory.services.inventory_service import InventoryService

DEFAULT_SHOP_ITEMS = [
    {"id": "cyber_desk", "name": "Hologram Cyber Desk", "category": "furniture", "price_coins": 120, "price_gems": 0, "rarity": "rare", "description": "Floating holographic terminal desk with ambient reactive glow.", "icon_name": "Monitor"},
    {"id": "neon_chair", "name": "Ergo Jet Gaming Throne", "category": "furniture", "price_coins": 150, "price_gems": 0, "rarity": "rare", "description": "Anti-gravity suspension chair for maximum focus ergonomics.", "icon_name": "Armchair"},
    {"id": "bonsai_cyber", "name": "Quantum Neon Bonsai", "category": "furniture", "price_coins": 80, "price_gems": 0, "rarity": "common", "description": "Bioluminescent plant that pulses when you complete daily tasks.", "icon_name": "Flower2"},
    {"id": "arcade_cabinet", "name": "Retro Pixel Arcade Machine", "category": "furniture", "price_coins": 300, "price_gems": 5, "rarity": "epic", "description": "Vintage coin-op arcade running productivity retro minigames.", "icon_name": "Gamepad2"},
    {"id": "theme_synthwave", "name": "Synthwave Sunset Wallpaper", "category": "wallpaper", "price_coins": 180, "price_gems": 0, "rarity": "rare", "description": "Vibrant violet and orange neon grid horizon for your room.", "icon_name": "Palette"},
    {"id": "pet_wizard_hat", "name": "Archmage Pet Hat", "category": "pet_cosmetic", "price_coins": 200, "price_gems": 2, "rarity": "epic", "description": "Sparkling pointed wizard hat that perches proudly on your pet's head.", "icon_name": "Sparkles"},
    {"id": "xp_potion_double", "name": "Hyperfocus Elixir", "category": "booster", "price_coins": 100, "price_gems": 1, "rarity": "rare", "description": "Instantly grants +100 XP and refreshes your avatar energy.", "icon_name": "FlaskConical"},
    {"id": "dragon_crown", "name": "Crown of the Dragon Lord", "category": "avatar_gear", "price_coins": 500, "price_gems": 15, "rarity": "legendary", "description": "Mythical blazing golden tiara radiating royal authority.", "icon_name": "Crown"},
]

class ShopCatalogView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        return Response(DEFAULT_SHOP_ITEMS)

class ShopPurchaseView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        item_id = request.data.get('item_id')
        item = next((i for i in DEFAULT_SHOP_ITEMS if i["id"] == item_id), None)
        if not item:
            return Response({"error": "Item not found"}, status=status.HTTP_404_NOT_FOUND)

        stats, _ = UserStats.objects.get_or_create(user=request.user)
        if stats.coins < item["price_coins"] or stats.gems < item["price_gems"]:
            return Response({"error": "Insufficient coins or gems!"}, status=status.HTTP_400_BAD_REQUEST)

        stats.coins -= item["price_coins"]
        stats.gems -= item["price_gems"]
        stats.save()

        InventoryService.add_item(request.user, item["id"], item["category"])

        return Response({
            "status": "purchased",
            "item": item,
            "remaining_coins": stats.coins,
            "remaining_gems": stats.gems
        })

class MysteryBoxView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        cost_coins = 150
        stats, _ = UserStats.objects.get_or_create(user=request.user)
        if stats.coins < cost_coins:
            return Response({"error": "Need 150 coins to roll Mystery Box"}, status=status.HTTP_400_BAD_REQUEST)

        stats.coins -= cost_coins
        stats.save()

        # Random roll
        roll = random.random()
        if roll < 0.05:
            rarity = "legendary"
        elif roll < 0.25:
            rarity = "epic"
        elif roll < 0.60:
            rarity = "rare"
        else:
            rarity = "common"

        eligible = [i for i in DEFAULT_SHOP_ITEMS if i["rarity"] == rarity] or DEFAULT_SHOP_ITEMS
        won_item = random.choice(eligible)
        InventoryService.add_item(request.user, won_item["id"], won_item["category"])

        return Response({
            "status": "unboxed",
            "item": won_item,
            "rarity": rarity,
            "remaining_coins": stats.coins
        })
