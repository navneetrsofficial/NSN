from django.utils import timezone
from apps.analytics.services.analytics_service import AnalyticsService
from apps.notifications.services.notification_service import NotificationService
from apps.xp_system.models.stats import UserStats
from apps.xp_system.services.xp_service import XPService
from apps.streaks.models.streak import UserStreak
from apps.streaks.services.streak_service import StreakService


class TaskCompletionService:
    @classmethod
    def complete_task(cls, user, task, proof="", elapsed_seconds=0, client_date=None):
        """
        Executes verified completion logic:
        1. Rejects already-completed tasks (prevents double rewards & toggle farming)
        2. Requires real completion proof or action verification
        3. Marks task as completed permanently
        4. Deals damage to boss if linked
        5. Grants XP and Coins to UserStats
        6. Updates daily streak strictly (max +1 per day)
        """
        if task.is_completed:
            return {
                "status": "already_completed",
                "error": "Quest has already been completed and rewards were claimed.",
            }

        proof_clean = (proof or "").strip()
        if task.task_type not in ('focus', 'boss') and len(proof_clean) < 10:
            return {
                "status": "verification_required",
                "error": "Please enter completion proof (at least 10 characters) before claiming rewards.",
            }

        task.is_completed = True
        task.completed_at = timezone.now()
        if proof_clean:
            task.description = (task.description + f"\n[Verified Proof]: {proof_clean}").strip()
        task.save()

        xp_gained = task.xp_reward
        coins_gained = task.coin_reward
        gems_gained = task.gem_reward
        boss_damage = 0
        boss_defeated = False

        # Handle Boss Damage
        if task.boss_battle and not task.boss_battle.is_defeated:
            boss_defeated = task.boss_battle.take_damage(task.boss_damage)
            boss_damage = task.boss_damage
            if boss_defeated:
                xp_gained += task.boss_battle.xp_reward
                coins_gained += task.boss_battle.coin_reward
                gems_gained += task.boss_battle.gem_reward

        stats, _ = UserStats.objects.get_or_create(user=user)
        xp_res = XPService.add_xp(stats, xp_gained)
        currency_res = XPService.add_currency(stats, coins=coins_gained, gems=gems_gained)

        streak, _ = UserStreak.objects.get_or_create(user=user)
        streak_res = StreakService.record_activity(streak, client_date)

        AnalyticsService.record_activity(
            user,
            tasks_completed=1,
            xp_earned=xp_gained,
            coins_earned=coins_gained,
            client_date=client_date,
        )
        if xp_res["leveled_up"]:
            NotificationService.dispatch(
                user,
                title=f"Level {xp_res['new_level']} Reached!",
                message=f"You leveled up by completing '{task.title}'.",
                notification_type="achievement",
            )

        return {
            "status": "completed",
            "task_id": str(task.id),
            "xp_gained": xp_gained,
            "coins_gained": coins_gained,
            "gems_gained": gems_gained,
            "boss_damage": boss_damage,
            "boss_defeated": boss_defeated,
            "level_up": xp_res["leveled_up"],
            "new_level": xp_res["new_level"],
            "total_coins": currency_res["coins"],
            "total_gems": currency_res["gems"],
            "streak": streak_res,
        }
