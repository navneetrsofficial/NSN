from apps.achievements.models.achievement import UserAchievement

ACHIEVEMENT_DEFINITIONS = {
    'first_step': {
        'title': 'First Spark',
        'description': 'Complete your very first task',
        'badge_icon': 'Zap',
        'xp_reward': 50,
        'coin_reward': 25,
        'gem_reward': 0,
    },
    'streak_week_7': {
        'title': 'Week Warrior',
        'description': 'Maintain an active daily streak for 7 days',
        'badge_icon': 'Flame',
        'xp_reward': 200,
        'coin_reward': 100,
        'gem_reward': 5,
    },
    'boss_slayer_first': {
        'title': 'Dragonbane',
        'description': 'Defeat your first epic Boss Battle',
        'badge_icon': 'Sword',
        'xp_reward': 500,
        'coin_reward': 300,
        'gem_reward': 20,
    },
    'zen_master': {
        'title': 'Zen Master',
        'description': 'Complete a 50-minute deep focus session',
        'badge_icon': 'Headphones',
        'xp_reward': 150,
        'coin_reward': 75,
        'gem_reward': 5,
    }
}

class AchievementService:
    @classmethod
    def unlock(cls, user, key):
        if key not in ACHIEVEMENT_DEFINITIONS:
            return None
        if UserAchievement.objects.filter(user=user, achievement_key=key).exists():
            return None

        defn = ACHIEVEMENT_DEFINITIONS[key]
        ach = UserAchievement.objects.create(
            user=user,
            achievement_key=key,
            title=defn['title'],
            description=defn['description'],
            badge_icon=defn['badge_icon'],
            xp_reward=defn['xp_reward'],
            coin_reward=defn['coin_reward'],
            gem_reward=defn['gem_reward']
        )
        return ach
