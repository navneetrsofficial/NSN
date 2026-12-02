from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.inventory.models.inventory import UserInventory
from apps.inventory.services.inventory_service import InventoryService

class UserInventoryView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        items = UserInventory.objects.filter(user=request.user)
        data = [
            {
                "id": str(i.id),
                "item_code": i.item_code,
                "category": i.category,
                "quantity": i.quantity,
                "is_equipped": i.is_equipped,
                "acquired_at": i.acquired_at
            }
            for i in items
        ]
        return Response(data)

    def post(self, request):
        item_code = request.data.get('item_code')
        res = InventoryService.equip_toggle(request.user, item_code)
        return Response(res, status=status.HTTP_200_OK)
