from datetime import date, timedelta
from django.db.models import F, Q
from django.utils import timezone
from apps.analytics.models.metrics import DailyProductivitySnapshot
from apps.social.models.social import Project, ProjectTask
from apps.streaks.models.streak import UserStreak
from apps.streaks.services.streak_service import StreakService
from apps.tasks.models.task import Task
from apps.timer.models.session import FocusSession
from apps.xp_system.models.stats import UserStats


class AnalyticsService:
    @classmethod
    def _resolve_today(cls, client_date_str=None):
        return StreakService.resolve_active_date(client_date_str)

    @classmethod
    def record_activity(
        cls,
        user,
        tasks_completed=0,
        focus_minutes=0,
        xp_earned=0,
        coins_earned=0,
        client_date=None,
    ):
        today = cls._resolve_today(client_date)
        snap, _ = DailyProductivitySnapshot.objects.get_or_create(
            user=user,
            date=today,
        )
        DailyProductivitySnapshot.objects.filter(pk=snap.pk).update(
            tasks_completed=F('tasks_completed') + max(0, int(tasks_completed or 0)),
            focus_minutes=F('focus_minutes') + max(0, int(focus_minutes or 0)),
            xp_earned=F('xp_earned') + max(0, int(xp_earned or 0)),
            coins_earned=F('coins_earned') + max(0, int(coins_earned or 0)),
        )
        snap.refresh_from_db()
        return snap

    @classmethod
    def get_summary(cls, user, range_type='weekly', client_date=None):
        today = cls._resolve_today(client_date)

        # 56 days (8 weeks) real activity heatmap
        start_56 = today - timedelta(days=55)
        snaps_qs = DailyProductivitySnapshot.objects.filter(
            user=user,
            date__gte=start_56,
            date__lte=today,
        )
        snap_by_date = {s.date: s for s in snaps_qs}

        heatmap = []
        for i in range(55, -1, -1):
            d = today - timedelta(days=i)
            s = snap_by_date.get(d)
            score = (s.tasks_completed if s else 0) + (1 if (s and s.focus_minutes >= 15) else 0)
            heatmap.append({
                "date": d.isoformat(),
                "tasks_completed": s.tasks_completed if s else 0,
                "focus_minutes": s.focus_minutes if s else 0,
                "xp_earned": s.xp_earned if s else 0,
                "level_intensity": min(4, score),
            })

        # Time-horizon series
        if range_type == 'monthly':
            focus_series, xp_series, total_focus, total_xp = cls._monthly_series(user, today)
        elif range_type == 'yearly':
            focus_series, xp_series, total_focus, total_xp = cls._yearly_series(user, today)
        else:
            focus_series, xp_series, total_focus, total_xp = cls._weekly_series(snap_by_date, today)

        # Real DB task completion counts (personal + project tasks assigned or owned)
        personal_done = Task.objects.filter(user=user, is_completed=True).count()
        personal_pending = Task.objects.filter(user=user, is_completed=False).count()
        personal_overdue = Task.objects.filter(
            user=user,
            is_completed=False,
            due_date__lt=timezone.now(),
        ).count()
        personal_open = max(0, personal_pending - personal_overdue)

        user_projects = Project.objects.filter(Q(owner=user) | Q(memberships__user=user)).distinct()
        proj_done = ProjectTask.objects.filter(project__in=user_projects, status='done').count()
        proj_open = ProjectTask.objects.filter(project__in=user_projects).exclude(status='done').count()

        done_count = personal_done + proj_done
        open_count = personal_open + proj_open
        overdue_count = personal_overdue

        # Also count snapshot completed tasks if user used verified local quests synced via /analytics/record/
        if done_count == 0:
            done_count = sum(s.tasks_completed for s in DailyProductivitySnapshot.objects.filter(user=user))

        stats, _ = UserStats.objects.get_or_create(user=user)
        streak_obj, _ = UserStreak.objects.get_or_create(user=user)
        streak_status = StreakService.get_effective_status(streak_obj, client_date)

        return {
            "range": range_type,
            "heatmap": heatmap,
            "focus_series": focus_series,
            "xp_series": xp_series,
            "total_focus_minutes": total_focus,
            "total_xp_in_range": total_xp,
            "task_counts": {
                "completed": done_count,
                "pending": open_count,
                "overdue": overdue_count,
            },
            "highlights": {
                "level": stats.level,
                "total_xp": stats.total_xp,
                "current_streak": streak_status["current_streak"],
                "longest_streak": streak_status["longest_streak"],
                "focus_sessions": FocusSession.objects.filter(user=user).count(),
                "projects_count": user_projects.count(),
            },
        }

    @classmethod
    def _weekly_series(cls, snap_by_date, today):
        # Mon..Sun of current week ending or centered cleanly over last 7 days
        focus_series = []
        xp_series = []
        cumulative_xp = 0
        total_focus = 0
        for i in range(6, -1, -1):
            d = today - timedelta(days=i)
            s = snap_by_date.get(d)
            mins = s.focus_minutes if s else 0
            xp = s.xp_earned if s else 0
            total_focus += mins
            cumulative_xp += xp
            label = d.strftime("%a")
            focus_series.append({"label": label, "mins": mins})
            xp_series.append({"label": label, "xp": cumulative_xp})
        return focus_series, xp_series, total_focus, cumulative_xp

    @classmethod
    def _monthly_series(cls, user, today):
        start = today - timedelta(days=27)
        snaps = DailyProductivitySnapshot.objects.filter(user=user, date__gte=start, date__lte=today)
        snap_map = {s.date: s for s in snaps}

        focus_series = []
        xp_series = []
        cumulative_xp = 0
        total_focus = 0
        for w in range(4):
            w_mins = 0
            w_xp = 0
            for d_off in range(7):
                d = start + timedelta(days=w * 7 + d_off)
                s = snap_map.get(d)
                if s:
                    w_mins += s.focus_minutes
                    w_xp += s.xp_earned
            total_focus += w_mins
            cumulative_xp += w_xp
            focus_series.append({"label": f"Week {w + 1}", "mins": w_mins})
            xp_series.append({"label": f"W{w + 1}", "xp": cumulative_xp})
        return focus_series, xp_series, total_focus, cumulative_xp

    @classmethod
    def _yearly_series(cls, user, today):
        year_start = date(today.year, 1, 1)
        snaps = DailyProductivitySnapshot.objects.filter(user=user, date__gte=year_start, date__lte=today)

        q_mins = [0, 0, 0, 0]
        q_xp = [0, 0, 0, 0]
        for s in snaps:
            q_idx = (s.date.month - 1) // 3
            q_mins[q_idx] += s.focus_minutes
            q_xp[q_idx] += s.xp_earned

        focus_series = []
        xp_series = []
        cumulative_xp = 0
        total_focus = 0
        for q_idx in range(4):
            total_focus += q_mins[q_idx]
            cumulative_xp += q_xp[q_idx]
            focus_series.append({"label": f"Q{q_idx + 1}", "mins": q_mins[q_idx]})
            xp_series.append({"label": f"Q{q_idx + 1}", "xp": cumulative_xp})
        return focus_series, xp_series, total_focus, cumulative_xp
