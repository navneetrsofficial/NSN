from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from apps.achievements.models.achievement import UserAchievement
from apps.achievements.services.achievement_service import ACHIEVEMENT_DEFINITIONS

class AchievementListView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user_unlocked = {a.achievement_key: a for a in UserAchievement.objects.filter(user=request.user)}

        catalog = []
        for key, info in ACHIEVEMENT_DEFINITIONS.items():
            unlocked = key in user_unlocked
            item = {
                "key": key,
                "title": info["title"],
                "description": info["description"],
                "badge_icon": info["badge_icon"],
                "xp_reward": info["xp_reward"],
                "coin_reward": info["coin_reward"],
                "gem_reward": info["gem_reward"],
                "is_unlocked": unlocked,
                "unlocked_at": user_unlocked[key].unlocked_at if unlocked else None
            }
            catalog.append(item)

        return Response(catalog)
