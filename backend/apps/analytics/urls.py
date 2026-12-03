from django.urls import path
from apps.analytics.views.analytics_views import AnalyticsSummaryView, AnalyticsRecordView

urlpatterns = [
    path('summary/', AnalyticsSummaryView.as_view(), name='analytics_summary'),
    path('record/', AnalyticsRecordView.as_view(), name='analytics_record'),
]
