from rest_framework import serializers
from django.contrib.auth.models import User
from apps.accounts.models.profile import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', required=False)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'username', 'email', 'nsn_id', 'display_name', 'title',
            'avatar_preset', 'pet_species', 'pet_name', 'avatar_mood',
            'avatar_energy', 'bio', 'sound_enabled', 'sound_volume',
            'theme_preference', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'username', 'nsn_id', 'created_at', 'updated_at']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', None)
        if user_data and 'email' in user_data:
            instance.user.email = user_data['email']
            instance.user.save(update_fields=['email'])
        return super().update(instance, validated_data)


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'profile']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        UserProfile.objects.create(
            user=user,
            display_name=validated_data['username']
        )
        return user
