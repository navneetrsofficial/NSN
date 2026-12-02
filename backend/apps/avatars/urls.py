from django.urls import path
from apps.avatars.views.avatar_views import AvatarCustomizationView

urlpatterns = [
    path('customization/', AvatarCustomizationView.as_view(), name='avatar_customization'),
]
