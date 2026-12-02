from rest_framework import serializers
from apps.tasks.models.boss import BossBattle
from apps.tasks.models.task import Task, SubTask

class SubTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubTask
        fields = ['id', 'title', 'is_completed', 'damage_contribution']

class BossBattleSerializer(serializers.ModelSerializer):
    class Meta:
        model = BossBattle
        fields = [
            'id', 'name', 'description', 'boss_type',
            'max_hp', 'current_hp', 'xp_reward', 'coin_reward',
            'gem_reward', 'is_defeated', 'created_at', 'defeated_at'
        ]

class TaskSerializer(serializers.ModelSerializer):
    subtasks = SubTaskSerializer(many=True, required=False)
    boss_details = BossBattleSerializer(source='boss_battle', read_only=True)

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'task_type', 'priority',
            'difficulty', 'category', 'xp_reward', 'coin_reward', 'gem_reward',
            'boss_battle', 'boss_details', 'boss_damage',
            'is_completed', 'completed_at', 'due_date',
            'subtasks', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'is_completed', 'completed_at', 'created_at', 'updated_at']

    def create(self, validated_data):
        subtasks_data = validated_data.pop('subtasks', [])
        task = Task.objects.create(**validated_data)
        for sub_data in subtasks_data:
            SubTask.objects.create(task=task, **sub_data)
        return task
