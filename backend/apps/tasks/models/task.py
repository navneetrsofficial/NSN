import uuid
from django.db import models
from django.contrib.auth.models import User
from .boss import BossBattle

class Task(models.Model):
    TASK_TYPES = [
        ('normal', 'Standard Mission'),
        ('quest', 'Epic Quest 📜'),
        ('boss', 'Boss Objective ⚔️'),
        ('focus', 'Deep Focus Quest 🧘'),
        ('recurring', 'Daily Routine 🔄'),
    ]

    PRIORITIES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent 🚨'),
    ]

    DIFFICULTIES = [
        ('trivial', 'Trivial (+15 XP)'),
        ('easy', 'Easy (+30 XP)'),
        ('normal', 'Normal (+60 XP)'),
        ('hard', 'Hard (+120 XP)'),
        ('legendary', 'Legendary (+300 XP)'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    task_type = models.CharField(max_length=30, choices=TASK_TYPES, default='normal')
    priority = models.CharField(max_length=20, choices=PRIORITIES, default='medium')
    difficulty = models.CharField(max_length=20, choices=DIFFICULTIES, default='normal')
    category = models.CharField(max_length=50, default='General')
    xp_reward = models.IntegerField(default=50)
    coin_reward = models.IntegerField(default=20)
    gem_reward = models.IntegerField(default=0)
    boss_battle = models.ForeignKey(BossBattle, on_delete=models.SET_NULL, null=True, blank=True, related_name='linked_tasks')
    boss_damage = models.IntegerField(default=50)
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    due_date = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at'], name='task_user_created_idx'),
            models.Index(fields=['user', 'is_completed', 'due_date'], name='task_user_comp_due_idx'),
        ]

    def __str__(self):
        return f"[{self.priority.upper()}] {self.title}"

class SubTask(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='subtasks')
    title = models.CharField(max_length=255)
    is_completed = models.BooleanField(default=False)
    damage_contribution = models.IntegerField(default=25)

    def __str__(self):
        return f"{self.title} ({'✓' if self.is_completed else '○'})"
