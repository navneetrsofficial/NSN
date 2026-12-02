from datetime import date, timedelta
from apps.analytics.models.metrics import DailyProductivitySnapshot

class AnalyticsService:
    @classmethod
    def get_summary(cls, user):
        today = date.today()
        # Generate last 30 days of heatmap activity
        days_data = []
        for i in range(29, -1, -1):
            d = today - timedelta(days=i)
            snapshot = DailyProductivitySnapshot.objects.filter(user=user, date=d).first()
            days_data.append({
                "date": d.isoformat(),
                "tasks_completed": snapshot.tasks_completed if snapshot else 0,
                "focus_minutes": snapshot.focus_minutes if snapshot else 0,
                "xp_earned": snapshot.xp_earned if snapshot else 0,
                "level_intensity": min(4, snapshot.tasks_completed) if snapshot else 0
            })

        return {
            "heatmap": days_data,
            "total_tasks_completed": sum(d["tasks_completed"] for d in days_data),
            "total_focus_minutes": sum(d["focus_minutes"] for d in days_data),
            "category_distribution": [
                {"category": "Development", "count": 18, "percentage": 45},
                {"category": "Health & Habit", "count": 12, "percentage": 30},
                {"category": "Learning", "count": 6, "percentage": 15},
                {"category": "Organization", "count": 4, "percentage": 10},
            ]
        }
