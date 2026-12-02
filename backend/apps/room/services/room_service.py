from apps.room.models.room import UserRoom, PlacedFurniture

class RoomService:
    @classmethod
    def place_item(cls, user, item_code, slot_position="center", rotation=0):
        room, _ = UserRoom.objects.get_or_create(user=user)
        # Update or place item in slot
        placed, _ = PlacedFurniture.objects.update_or_create(
            room=room,
            slot_position=slot_position,
            defaults={'item_code': item_code, 'rotation': rotation}
        )
        return {"status": "placed", "slot": slot_position, "item_code": item_code}

    @classmethod
    def clear_slot(cls, user, slot_position):
        room, _ = UserRoom.objects.get_or_create(user=user)
        PlacedFurniture.objects.filter(room=room, slot_position=slot_position).delete()
        return {"status": "cleared", "slot": slot_position}
