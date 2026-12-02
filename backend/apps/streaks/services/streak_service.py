from datetime import date, timedelta
from django.utils import timezone


class StreakService:
    @classmethod
    def resolve_active_date(cls, client_date_str=None):
        """
        Resolves the user's local calendar date safely.
        Allows client local date only within +-1 day of server UTC date so
        local 23:59 boundaries work accurately without allowing future/past spoofing.
        """
        server_today = timezone.localdate()
        if not client_date_str:
            return server_today
        try:
            parsed = date.fromisoformat(str(client_date_str)[:10])
            if abs((parsed - server_today).days) <= 1:
                return parsed
        except (ValueError, TypeError):
            pass
        return server_today

    @classmethod
    def get_effective_status(cls, streak, client_date_str=None):
        today = cls.resolve_active_date(client_date_str)
        yesterday = today - timedelta(days=1)

        if streak.last_active_date and streak.last_active_date < yesterday:
            if streak.current_streak != 0:
                streak.current_streak = 0
                streak.save(update_fields=['current_streak'])

        completed_today = streak.last_active_date == today
        return {
            "current_streak": streak.current_streak,
            "longest_streak": streak.longest_streak,
            "last_active_date": streak.last_active_date.isoformat() if streak.last_active_date else None,
            "completed_today": completed_today,
            "can_earn_streak_today": not completed_today,
            "freeze_count": streak.freeze_count,
        }

    @classmethod
    def record_activity(cls, streak, client_date_str=None):
        """
        Strict daily streak logic:
        - Maximum +1 streak per calendar day (until 23:59 local time).
        - Re-completing tasks on the same day NEVER adds another streak point.
        - Streak increments (+1) only if user completed a verified quest yesterday
          and completes a verified quest today.
        - Missing a day resets streak to 1 upon today's completion.
        """
        today = cls.resolve_active_date(client_date_str)
        yesterday = today - timedelta(days=1)

        if streak.last_active_date == today:
            return {
                "status": "already_recorded_today",
                "streak_incremented": False,
                "current_streak": streak.current_streak,
                "longest_streak": streak.longest_streak,
                "last_active_date": streak.last_active_date.isoformat(),
                "completed_today": True,
            }

        if streak.last_active_date == yesterday:
            streak.current_streak += 1
        else:
            streak.current_streak = 1

        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak

        streak.last_active_date = today
        streak.save()

        return {
            "status": "streak_updated",
            "streak_incremented": True,
            "current_streak": streak.current_streak,
            "longest_streak": streak.longest_streak,
            "last_active_date": streak.last_active_date.isoformat(),
            "completed_today": True,
        }
