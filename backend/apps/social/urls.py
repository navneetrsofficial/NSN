from django.urls import path
from apps.social.views.social_views import (
    FriendsListView,
    GuildView,
    LeaderboardView,
    ProjectAddMemberView,
    ProjectAddTaskView,
    ProjectChatView,
    ProjectDetailView,
    ProjectTaskProofView,
    ProjectTaskReviewView,
    ProjectsListCreateView,
    RemoveFriendView,
    RespondFriendRequestView,
    SendFriendRequestView,
    TeamAddMemberView,
    TeamsListCreateView,
    UserSearchView,
)

urlpatterns = [
    path('leaderboard/', LeaderboardView.as_view(), name='social_leaderboard'),
    path('guilds/', GuildView.as_view(), name='social_guilds'),
    path('users/search/', UserSearchView.as_view(), name='social_user_search'),

    # Friends
    path('friends/', FriendsListView.as_view(), name='social_friends'),
    path('friends/request/', SendFriendRequestView.as_view(), name='social_friend_request'),
    path('friends/requests/<uuid:pk>/<str:action>/', RespondFriendRequestView.as_view(), name='social_friend_respond'),
    path('friends/<str:nsn_id>/', RemoveFriendView.as_view(), name='social_friend_remove'),

    # Teams
    path('teams/', TeamsListCreateView.as_view(), name='social_teams'),
    path('teams/<uuid:pk>/members/', TeamAddMemberView.as_view(), name='social_team_add_member'),

    # Projects
    path('projects/', ProjectsListCreateView.as_view(), name='social_projects'),
    path('projects/<uuid:pk>/', ProjectDetailView.as_view(), name='social_project_detail'),
    path('projects/<uuid:pk>/members/', ProjectAddMemberView.as_view(), name='social_project_add_member'),
    path('projects/<uuid:pk>/tasks/', ProjectAddTaskView.as_view(), name='social_project_add_task'),
    path('projects/<uuid:pk>/tasks/<uuid:task_id>/submit_proof/', ProjectTaskProofView.as_view(), name='social_project_submit_proof'),
    path('projects/<uuid:pk>/tasks/<uuid:task_id>/review/', ProjectTaskReviewView.as_view(), name='social_project_review_task'),
    path('projects/<uuid:pk>/chat/', ProjectChatView.as_view(), name='social_project_chat'),
]
