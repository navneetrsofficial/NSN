from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.avatars.models.avatar import AvatarCustomization
from apps.avatars.services.avatar_service import AvatarService

class AvatarCustomizationView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        avatar, _ = AvatarCustomization.objects.get_or_create(user=request.user)
        mood = getattr(request.user.profile, 'avatar_mood', 'determined')
        voice_lines = AvatarService.get_voice_lines(avatar.archetype, mood)

        return Response({
            "id": str(avatar.id),
            "archetype": avatar.archetype,
            "hair_style": avatar.hair_style,
            "hair_color": avatar.hair_color,
            "skin_tone": avatar.skin_tone,
            "outfit_id": avatar.outfit_id,
            "aura_effect": avatar.aura_effect,
            "companion_accessory": avatar.companion_accessory,
            "voice_pack": avatar.voice_pack,
            "voice_lines": voice_lines
        })

    def patch(self, request):
        avatar, _ = AvatarCustomization.objects.get_or_create(user=request.user)
        for key, value in request.data.items():
            if hasattr(avatar, key):
                setattr(avatar, key, value)
        avatar.save()
        return Response({"status": "updated"})
