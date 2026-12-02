from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.xp_system.models.stats import UserStats
from apps.xp_system.services.xp_service import XPService

class UserStatsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        stats, _ = UserStats.objects.get_or_create(user=request.user)
        xp_needed = XPService.get_xp_for_level(stats.level)
        return Response({
            "level": stats.level,
            "current_xp": stats.current_xp,
            "xp_needed": xp_needed,
            "total_xp": stats.total_xp,
            "coins": stats.coins,
            "gems": stats.gems,
            "skill_points": stats.skill_points,
            "skills": {
                "productivity": stats.productivity_skill,
                "focus": stats.focus_skill,
                "vitality": stats.vitality_skill,
                "mastery": stats.mastery_skill
            }
        })

    def post(self, request):
        """Allocate skill points"""
        skill_name = request.data.get('skill')
        stats, _ = UserStats.objects.get_or_create(user=request.user)
        if stats.skill_points <= 0:
            return Response({"error": "No skill points available"}, status=status.HTTP_400_BAD_REQUEST)

        valid_skills = ['productivity', 'focus', 'vitality', 'mastery']
        if skill_name not in valid_skills:
            return Response({"error": "Invalid skill name"}, status=status.HTTP_400_BAD_REQUEST)

        stats.skill_points -= 1
        setattr(stats, f"{skill_name}_skill", getattr(stats, f"{skill_name}_skill") + 1)
        stats.save()
        return Response({"status": "allocated", "skill": skill_name, "points_left": stats.skill_points})
