import math
from apps.xp_system.models.stats import UserStats

class XPService:
    @classmethod
    def get_xp_for_level(cls, level):
        """XP needed to advance from level L to L+1"""
        return round(100 * (level ** 1.5))

    @classmethod
    def add_xp(cls, stats, xp_amount):
        """
        Adds XP to user stats, checking for level-ups.
        """
        stats.current_xp += xp_amount
        stats.total_xp += xp_amount
        leveled_up = False

        while True:
            xp_needed = cls.get_xp_for_level(stats.level)
            if stats.current_xp >= xp_needed:
                stats.current_xp -= xp_needed
                stats.level += 1
                stats.skill_points += 1
                leveled_up = True
            else:
                break

        stats.save()
        return {
            "leveled_up": leveled_up,
            "new_level": stats.level,
            "current_xp": stats.current_xp,
            "xp_needed": cls.get_xp_for_level(stats.level),
            "skill_points": stats.skill_points
        }

    @classmethod
    def add_currency(cls, stats, coins=0, gems=0):
        stats.coins += coins
        stats.gems += gems
        stats.save()
        return {"coins": stats.coins, "gems": stats.gems}
