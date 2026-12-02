from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.room.models.room import UserRoom, PlacedFurniture
from apps.room.services.room_service import RoomService

class UserRoomView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        room, _ = UserRoom.objects.get_or_create(user=request.user)
        items = PlacedFurniture.objects.filter(room=room)
        return Response({
            "id": str(room.id),
            "wallpaper_id": room.wallpaper_id,
            "flooring_id": room.flooring_id,
            "lighting_effect": room.lighting_effect,
            "room_theme": room.room_theme,
            "placed_furniture": [
                {
                    "id": str(i.id),
                    "item_code": i.item_code,
                    "slot_position": i.slot_position,
                    "rotation": i.rotation
                }
                for i in items
            ]
        })

    def patch(self, request):
        room, _ = UserRoom.objects.get_or_create(user=request.user)
        for key in ['wallpaper_id', 'flooring_id', 'lighting_effect', 'room_theme']:
            if key in request.data:
                setattr(room, key, request.data[key])
        room.save()
        return Response({"status": "updated"})

class FurniturePlaceView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        item_code = request.data.get('item_code')
        slot = request.data.get('slot_position', 'center')
        rotation = int(request.data.get('rotation', 0))
        result = RoomService.place_item(request.user, item_code, slot, rotation)
        return Response(result, status=status.HTTP_200_OK)

    def delete(self, request):
        slot = request.data.get('slot_position')
        result = RoomService.clear_slot(request.user, slot)
        return Response(result, status=status.HTTP_200_OK)
