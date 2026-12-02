from django.urls import path
from apps.timer.views.timer_views import FocusSessionView

urlpatterns = [
    path('session/', FocusSessionView.as_view(), name='focus_session'),
]
