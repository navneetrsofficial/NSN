from django.urls import path
from apps.analytics.views.analytics_views import AnalyticsSummaryView

urlpatterns = [
    path('summary/', AnalyticsSummaryView.as_view(), name='analytics_summary'),
]
