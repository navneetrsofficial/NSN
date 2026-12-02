from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from apps.social.models.social import Guild, LeaderboardEntry

class LeaderboardView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        # Demo leaderboard data
        top_players = [
            {"rank": 1, "username": "CyberSamurai", "title": "Mythic Overlord", "weekly_xp": 14200, "level": 42},
            {"rank": 2, "username": "NeonDragon", "title": "Grandmaster", "weekly_xp": 11800, "level": 38},
            {"rank": 3, "username": "FocusWizard", "title": "Titan Conqueror", "weekly_xp": 9400, "level": 31},
            {"rank": 4, "username": request.user.username, "title": getattr(request.user.profile, 'title', 'Novice Adventurer'), "weekly_xp": 4500, "level": 12},
            {"rank": 5, "username": "ByteKnight", "title": "Iron Will", "weekly_xp": 3900, "level": 15},
        ]
        return Response(top_players)

class GuildView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        guilds = [
            {"name": "Shadow Coders", "tag": "SHDW", "members_count": 28, "guild_xp": 89400},
            {"name": "Dawn Productivity Clan", "tag": "DAWN", "members_count": 34, "guild_xp": 112000},
            {"name": "Zen Archmages", "tag": "ZEN", "members_count": 19, "guild_xp": 64300},
        ]
        return Response(guilds)
