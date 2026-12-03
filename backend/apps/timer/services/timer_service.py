from apps.analytics.services.analytics_service import AnalyticsService
from apps.timer.models.session import FocusSession
from apps.xp_system.models.stats import UserStats
from apps.xp_system.services.xp_service import XPService
from apps.streaks.models.streak import UserStreak
from apps.streaks.services.streak_service import StreakService


class TimerService:
    @classmethod
    def record_session(cls, user, duration_minutes, room_preset, notes="", client_date=None):
        # Calculate dynamic XP: 2 XP per minute focused + room completion bonus
        xp_earned = int(duration_minutes * 2) + 20
        coins_earned = int(duration_minutes * 0.8) + 10

        session = FocusSession.objects.create(
            user=user,
            duration_minutes=duration_minutes,
            room_preset=room_preset,
            xp_earned=xp_earned,
            coins_earned=coins_earned,
            notes=notes,
            completed=True
        )

        stats, _ = UserStats.objects.get_or_create(user=user)
        xp_res = XPService.add_xp(stats, xp_earned)
        currency_res = XPService.add_currency(stats, coins=coins_earned)

        streak, _ = UserStreak.objects.get_or_create(user=user)
        streak_res = StreakService.record_activity(streak, client_date)

        AnalyticsService.record_activity(
            user,
            focus_minutes=duration_minutes,
            xp_earned=xp_earned,
            coins_earned=coins_earned,
            client_date=client_date,
        )

        return {
            "session_id": str(session.id),
            "xp_earned": xp_earned,
            "coins_earned": coins_earned,
            "duration_minutes": duration_minutes,
            "room_preset": room_preset,
            "level_up": xp_res["leveled_up"],
            "new_level": xp_res["new_level"],
            "total_coins": currency_res["coins"],
            "streak": streak_res,
        }
