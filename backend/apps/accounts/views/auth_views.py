from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.models import User
from apps.accounts.models.profile import UserProfile
from apps.accounts.serializers.auth_serializers import UserSerializer, UserProfileSerializer, RegisterSerializer
from apps.notifications.services.notification_service import NotificationService


class CustomTokenObtainPairView(TokenObtainPairView):
    """Allows signing in with either username or 7-digit TaskNest ID (nsn_id)."""

    def post(self, request, *args, **kwargs):
        data = request.data.copy()
        identifier = (data.get('username') or '').strip()
        if identifier.isdigit() and len(identifier) == 7:
            profile = UserProfile.objects.filter(nsn_id=identifier).select_related('user').first()
            if profile:
                data['username'] = profile.user.username
        request._full_data = data
        return super().post(request, *args, **kwargs)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        NotificationService.dispatch(
            user,
            title="Welcome to TaskNest!",
            message="Complete and verify a real quest today to earn XP, Gold, and start your daily streak.",
            notification_type="quest",
        )
        refresh = RefreshToken.for_user(user)
        return Response({
            "user": UserSerializer(user).data,
            "tokens": {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class ProfileView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={'display_name': request.user.username}
        )
        if not profile.nsn_id:
            profile.save()
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    def patch(self, request):
        profile, _ = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={'display_name': request.user.username}
        )
        if not profile.nsn_id:
            profile.save()
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
