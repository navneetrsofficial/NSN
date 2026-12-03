from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from apps.accounts.views.auth_views import CustomTokenObtainPairView, RegisterView, ProfileView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', ProfileView.as_view(), name='user_profile'),
]
