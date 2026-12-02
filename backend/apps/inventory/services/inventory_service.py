from apps.inventory.models.inventory import UserInventory

class InventoryService:
    @classmethod
    def add_item(cls, user, item_code, category="furniture", quantity=1):
        inv_item, created = UserInventory.objects.get_or_create(
            user=user,
            item_code=item_code,
            defaults={'category': category, 'quantity': quantity}
        )
        if not created:
            inv_item.quantity += quantity
            inv_item.save()
        return inv_item

    @classmethod
    def equip_toggle(cls, user, item_code):
        item = UserInventory.objects.filter(user=user, item_code=item_code).first()
        if not item:
            return {"error": "Item not found in inventory"}
        item.is_equipped = not item.is_equipped
        item.save()
        return {"status": "success", "is_equipped": item.is_equipped}
