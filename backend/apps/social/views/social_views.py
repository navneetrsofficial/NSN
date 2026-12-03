from django.contrib.auth.models import User
from django.db.models import Q
from django.utils import timezone
from django.utils.timesince import timesince
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models.profile import UserProfile
from apps.analytics.services.analytics_service import AnalyticsService
from apps.notifications.services.notification_service import NotificationService
from apps.social.models.social import (
    FriendRequest,
    Project,
    ProjectMember,
    ProjectMessage,
    ProjectTask,
    Team,
    TeamMember,
    WorkspaceActivity,
)
from apps.xp_system.models.stats import UserStats
from apps.xp_system.services.xp_service import XPService


def _ensure_profile(user):
    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={'display_name': user.username},
    )
    if not profile.nsn_id:
        profile.save()
    return profile


def _make_initials(name):
    parts = [p for p in (name or '').strip().split() if p]
    if not parts:
        return 'MB'
    return ''.join(p[0] for p in parts)[:2].upper()


def _find_user_by_identifier(identifier):
    clean = (identifier or '').strip()
    if not clean:
        return None
    if clean.isdigit() and len(clean) == 7:
        prof = UserProfile.objects.filter(nsn_id=clean).select_related('user').first()
        if prof:
            return prof.user
    return User.objects.filter(username__iexact=clean).first()


def _serialize_project(project, include_details=True):
    tasks_qs = project.tasks.all()
    total_tasks = tasks_qs.count()
    done_tasks = tasks_qs.filter(status='done').count()
    progress = round((done_tasks / total_tasks) * 100) if total_tasks > 0 else 0

    members = [
        {
            'id': str(m.id),
            'name': m.name,
            'role': m.role,
            'initials': m.initials,
            'nsnId': m.nsn_id,
            'username': m.user.username if m.user else None,
        }
        for m in project.memberships.all()
    ]

    data = {
        'id': str(project.id),
        'name': project.name,
        'kind': project.kind,
        'about': project.about,
        'meetingLink': project.meeting_link,
        'ownerUsername': project.owner.username,
        'progress': progress,
        'members': members,
        'tasks': [
            {
                'id': str(t.id),
                'title': t.title,
                'assignee': t.assignee,
                'status': t.status,
                'xp': t.xp,
                'proof': {
                    'kind': t.proof_kind,
                    'label': t.proof_label,
                    'submitted': f"{timesince(t.proof_submitted_at)} ago" if t.proof_submitted_at else 'Just now',
                } if t.proof_label else None,
            }
            for t in tasks_qs
        ],
    }

    if include_details:
        data['chat'] = [
            {
                'id': str(msg.id),
                'who': msg.sender_name,
                'text': msg.text,
                'when': msg.created_at.strftime('%H:%M'),
            }
            for msg in project.messages.all()
        ]
        data['activity'] = [
            {
                'who': act.actor_name,
                'what': act.action_text,
                'when': f"{timesince(act.created_at)} ago",
            }
            for act in project.activities.all()[:15]
        ]

    return data


def _user_has_project_access(user, project):
    if project.owner_id == user.id:
        return True
    return project.memberships.filter(user=user).exists()


class UserSearchView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        query = (request.query_params.get('q') or '').strip()
        if not query:
            return Response([])

        profiles = (
            UserProfile.objects.filter(
                Q(user__username__icontains=query)
                | Q(display_name__icontains=query)
                | Q(nsn_id__icontains=query)
            )
            .exclude(user=request.user)
            .select_related('user')[:10]
        )

        results = []
        for p in profiles:
            if not p.nsn_id:
                p.save()
            results.append({
                'username': p.user.username,
                'name': p.display_name or p.user.username,
                'nsnId': p.nsn_id,
                'title': p.title,
                'avatarId': p.avatar_preset,
            })
        return Response(results)


class FriendsListView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        my_profile = _ensure_profile(request.user)

        accepted = FriendRequest.objects.filter(
            Q(from_user=request.user) | Q(to_user=request.user),
            status='accepted',
        ).select_related('from_user', 'to_user')

        friends = []
        for rel in accepted:
            other = rel.to_user if rel.from_user_id == request.user.id else rel.from_user
            prof = _ensure_profile(other)
            friends.append({
                'id': str(rel.id),
                'username': other.username,
                'name': prof.display_name or other.username,
                'nsnId': prof.nsn_id,
                'title': prof.title or 'Challenger',
                'status': 'online',
                'avatarId': prof.avatar_preset,
            })

        incoming = FriendRequest.objects.filter(
            to_user=request.user, status='pending'
        ).select_related('from_user')

        incoming_list = []
        for req in incoming:
            prof = _ensure_profile(req.from_user)
            incoming_list.append({
                'id': str(req.id),
                'username': req.from_user.username,
                'name': prof.display_name or req.from_user.username,
                'nsnId': prof.nsn_id,
                'title': prof.title or 'Challenger',
            })

        outgoing = FriendRequest.objects.filter(
            from_user=request.user, status='pending'
        ).select_related('to_user')

        outgoing_list = []
        for req in outgoing:
            prof = _ensure_profile(req.to_user)
            outgoing_list.append({
                'id': str(req.id),
                'username': req.to_user.username,
                'name': prof.display_name or req.to_user.username,
                'nsnId': prof.nsn_id,
            })

        return Response({
            'myNsnId': my_profile.nsn_id,
            'friends': friends,
            'incomingRequests': incoming_list,
            'outgoingRequests': outgoing_list,
        })


class SendFriendRequestView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        identifier = request.data.get('query') or request.data.get('nsn_id') or request.data.get('username')
        target = _find_user_by_identifier(identifier)

        if not target:
            return Response(
                {'error': 'No registered user found with that 7-digit TaskNest ID or username.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        if target.id == request.user.id:
            return Response(
                {'error': 'You cannot send a friend request to yourself.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing = FriendRequest.objects.filter(
            Q(from_user=request.user, to_user=target)
            | Q(from_user=target, to_user=request.user)
        ).first()

        if existing:
            if existing.status == 'accepted':
                return Response(
                    {'error': f'{target.username} is already in your friends list.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if existing.from_user_id == request.user.id and existing.status == 'pending':
                return Response(
                    {'error': f'Friend request already sent to {target.username}.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if existing.to_user_id == request.user.id and existing.status == 'pending':
                existing.status = 'accepted'
                existing.save(update_fields=['status', 'updated_at'])
                actor_prof = _ensure_profile(request.user)
                actor_name = actor_prof.display_name or request.user.username
                NotificationService.dispatch(
                    target,
                    'Friend request accepted',
                    f'{actor_name} accepted your friend request.',
                    notification_type='system',
                )
                return Response({
                    'status': 'accepted',
                    'message': f'You and {target.username} are now friends!',
                })
            # If previously rejected, allow re-sending cleanly
            existing.from_user = request.user
            existing.to_user = target
            existing.status = 'pending'
            existing.save()
        else:
            FriendRequest.objects.create(from_user=request.user, to_user=target, status='pending')

        actor_prof = _ensure_profile(request.user)
        actor_name = actor_prof.display_name or request.user.username
        NotificationService.dispatch(
            target,
            'New friend request',
            f'{actor_name} sent you a friend request.',
            notification_type='system',
        )
        target_prof = _ensure_profile(target)
        return Response({
            'status': 'pending',
            'message': f'Friend request sent to {target_prof.display_name or target.username} (ID {target_prof.nsn_id}).',
        }, status=status.HTTP_201_CREATED)


class RespondFriendRequestView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk, action):
        try:
            freq = FriendRequest.objects.get(id=pk, to_user=request.user, status='pending')
        except FriendRequest.DoesNotExist:
            return Response({'error': 'Friend request not found.'}, status=status.HTTP_404_NOT_FOUND)

        if action == 'accept':
            freq.status = 'accepted'
            freq.save(update_fields=['status', 'updated_at'])
            actor_prof = _ensure_profile(request.user)
            actor_name = actor_prof.display_name or request.user.username
            NotificationService.dispatch(
                freq.from_user,
                'Friend request accepted',
                f'{actor_name} accepted your friend request.',
                notification_type='system',
            )
            return Response({'status': 'accepted', 'message': f'Accepted {freq.from_user.username}!'})
        elif action == 'reject':
            freq.status = 'rejected'
            freq.save(update_fields=['status', 'updated_at'])
            return Response({'status': 'rejected', 'message': 'Request declined.'})

        return Response({'error': 'Invalid action.'}, status=status.HTTP_400_BAD_REQUEST)


class RemoveFriendView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def delete(self, request, nsn_id):
        target = _find_user_by_identifier(nsn_id)
        if not target:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        deleted, _ = FriendRequest.objects.filter(
            Q(from_user=request.user, to_user=target)
            | Q(from_user=target, to_user=request.user),
            status='accepted',
        ).delete()
        if not deleted:
            return Response({'error': 'Friendship not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'status': 'removed'})


class TeamsListCreateView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        teams_qs = (
            Team.objects.filter(Q(leader=request.user) | Q(memberships__user=request.user))
            .distinct()
            .prefetch_related('memberships', 'activities')
        )

        teams_data = []
        recent_activity = []
        for t in teams_qs:
            my_membership = t.memberships.filter(user=request.user).first()
            my_role = 'Leader' if t.leader_id == request.user.id else (my_membership.role if my_membership else 'Member')
            members = [
                {
                    'id': str(m.id),
                    'name': m.name,
                    'role': m.role,
                    'initials': m.initials,
                    'nsnId': m.nsn_id,
                }
                for m in t.memberships.all()
            ]
            teams_data.append({
                'id': str(t.id),
                'name': t.name,
                'purpose': t.purpose,
                'description': t.description,
                'role': my_role,
                'membersCount': len(members),
                'members': members,
            })
            for act in t.activities.all()[:10]:
                recent_activity.append({
                    'who': act.actor_name,
                    'what': act.action_text,
                    'when': f"{timesince(act.created_at)} ago",
                })

        return Response({'teams': teams_data, 'activity': recent_activity[:15]})

    def post(self, request):
        name = (request.data.get('name') or '').strip()
        purpose = (request.data.get('purpose') or 'Hackathon').strip()
        description = (request.data.get('description') or '').strip()

        if not name:
            return Response({'error': 'Team name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        prof = _ensure_profile(request.user)
        display = prof.display_name or request.user.username

        team = Team.objects.create(
            name=name,
            purpose=purpose,
            description=description,
            leader=request.user,
        )
        TeamMember.objects.create(
            team=team,
            user=request.user,
            name=display,
            nsn_id=prof.nsn_id,
            role='Leader',
            initials=_make_initials(display),
        )
        WorkspaceActivity.objects.create(
            team=team,
            actor_name=display,
            action_text=f'created team "{team.name}"',
        )

        return Response({
            'id': str(team.id),
            'name': team.name,
            'purpose': team.purpose,
            'description': team.description,
            'role': 'Leader',
            'membersCount': 1,
            'members': [{
                'name': display,
                'role': 'Leader',
                'initials': _make_initials(display),
                'nsnId': prof.nsn_id,
            }],
        }, status=status.HTTP_201_CREATED)


class TeamAddMemberView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk):
        try:
            team = Team.objects.get(id=pk)
        except Team.DoesNotExist:
            return Response({'error': 'Team not found.'}, status=status.HTTP_404_NOT_FOUND)

        if team.leader_id != request.user.id and not team.memberships.filter(user=request.user).exists():
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        identifier = (request.data.get('nsn_id') or request.data.get('username') or request.data.get('name') or '').strip()
        role = (request.data.get('role') or 'Member').strip()
        target_user = _find_user_by_identifier(identifier)

        if target_user:
            if team.memberships.filter(user=target_user).exists():
                return Response({'error': f'{target_user.username} is already in this team.'}, status=status.HTTP_400_BAD_REQUEST)
            prof = _ensure_profile(target_user)
            member_name = prof.display_name or target_user.username
            nsn_id = prof.nsn_id
        else:
            if not identifier:
                return Response({'error': 'Provide a username or 7-digit TaskNest ID.'}, status=status.HTTP_400_BAD_REQUEST)
            member_name = identifier
            nsn_id = request.data.get('nsn_id') or ''

        member = TeamMember.objects.create(
            team=team,
            user=target_user,
            name=member_name,
            nsn_id=nsn_id,
            role=role,
            initials=_make_initials(member_name),
        )
        actor_prof = _ensure_profile(request.user)
        actor_name = actor_prof.display_name or request.user.username
        WorkspaceActivity.objects.create(
            team=team,
            actor_name=actor_name,
            action_text=f'added {member_name} to {team.name}',
        )
        if target_user and target_user.id != request.user.id:
            NotificationService.dispatch(
                target_user,
                'Added to a team',
                f'{actor_name} added you to team "{team.name}" as {role}.',
                notification_type='system',
            )

        return Response({
            'id': str(member.id),
            'name': member.name,
            'role': member.role,
            'initials': member.initials,
            'nsnId': member.nsn_id,
        }, status=status.HTTP_201_CREATED)


class ProjectsListCreateView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        projects_qs = (
            Project.objects.filter(Q(owner=request.user) | Q(memberships__user=request.user))
            .distinct()
            .prefetch_related('memberships', 'tasks')
        )
        projects_data = [_serialize_project(p, include_details=False) for p in projects_qs]
        recent_activity = [
            {
                'who': act.actor_name,
                'what': act.action_text,
                'when': f"{timesince(act.created_at)} ago",
            }
            for act in WorkspaceActivity.objects.filter(project__in=projects_qs)[:15]
        ]
        return Response({'projects': projects_data, 'activity': recent_activity})

    def post(self, request):
        name = (request.data.get('name') or '').strip()
        kind = (request.data.get('kind') or 'Hackathon').strip()
        about = (request.data.get('about') or '').strip()

        if not name:
            return Response({'error': 'Project name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        prof = _ensure_profile(request.user)
        display = prof.display_name or request.user.username

        project = Project.objects.create(
            name=name,
            kind=kind,
            about=about or f"Workspace for {name}. Plan milestones and invite members.",
            owner=request.user,
        )
        ProjectMember.objects.create(
            project=project,
            user=request.user,
            name=display,
            nsn_id=prof.nsn_id,
            role='Leader',
            initials=_make_initials(display),
        )
        WorkspaceActivity.objects.create(
            project=project,
            actor_name=display,
            action_text=f'created project "{project.name}"',
        )

        return Response(_serialize_project(project, include_details=True), status=status.HTTP_201_CREATED)


class ProjectDetailView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, pk):
        try:
            project = Project.objects.get(id=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        return Response(_serialize_project(project, include_details=True))

    def patch(self, request, pk):
        try:
            project = Project.objects.get(id=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        if 'meetingLink' in request.data:
            project.meeting_link = (request.data.get('meetingLink') or '').strip()
        if 'about' in request.data:
            project.about = (request.data.get('about') or '').strip()
        project.save()

        return Response(_serialize_project(project, include_details=True))


class ProjectAddMemberView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk):
        try:
            project = Project.objects.get(id=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        identifier = (request.data.get('nsnId') or request.data.get('username') or request.data.get('name') or '').strip()
        role = (request.data.get('role') or 'Developer').strip()
        target_user = _find_user_by_identifier(identifier)
        if not target_user and request.data.get('name'):
            target_user = _find_user_by_identifier(request.data.get('name'))

        if target_user:
            if project.memberships.filter(user=target_user).exists():
                return Response({'error': f'{target_user.username} is already a member.'}, status=status.HTTP_400_BAD_REQUEST)
            prof = _ensure_profile(target_user)
            member_name = prof.display_name or target_user.username
            nsn_id = prof.nsn_id
        else:
            raw_name = (request.data.get('name') or '').strip()
            if not raw_name:
                return Response({'error': 'Enter a registered username or 7-digit TaskNest ID.'}, status=status.HTTP_400_BAD_REQUEST)
            member_name = raw_name
            nsn_id = (request.data.get('nsnId') or '').strip() or '—'

        ProjectMember.objects.create(
            project=project,
            user=target_user,
            name=member_name,
            nsn_id=nsn_id,
            role=role,
            initials=_make_initials(member_name),
        )
        actor_prof = _ensure_profile(request.user)
        actor_name = actor_prof.display_name or request.user.username
        WorkspaceActivity.objects.create(
            project=project,
            actor_name=actor_name,
            action_text=f'invited {member_name} ({role}) to "{project.name}"',
        )
        if target_user and target_user.id != request.user.id:
            NotificationService.dispatch(
                target_user,
                'Invited to project',
                f'{actor_name} invited you to "{project.name}" as {role}.',
                notification_type='system',
            )

        return Response(_serialize_project(project, include_details=True), status=status.HTTP_201_CREATED)


class ProjectAddTaskView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk):
        try:
            project = Project.objects.get(id=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        title = (request.data.get('title') or '').strip()
        assignee = (request.data.get('assignee') or request.user.username).strip()
        xp = int(request.data.get('xp', 100) or 100)

        if not title:
            return Response({'error': 'Task title is required.'}, status=status.HTTP_400_BAD_REQUEST)

        ProjectTask.objects.create(
            project=project,
            title=title,
            assignee=assignee,
            status='todo',
            xp=max(10, min(1000, xp)),
        )
        actor_prof = _ensure_profile(request.user)
        WorkspaceActivity.objects.create(
            project=project,
            actor_name=actor_prof.display_name or request.user.username,
            action_text=f'assigned "{title}" to {assignee}',
        )

        return Response(_serialize_project(project, include_details=True), status=status.HTTP_201_CREATED)


class ProjectTaskProofView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk, task_id):
        try:
            project = Project.objects.get(id=pk)
            task = ProjectTask.objects.get(id=task_id, project=project)
        except (Project.DoesNotExist, ProjectTask.DoesNotExist):
            return Response({'error': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        proof_kind = (request.data.get('kind') or 'GitHub').strip()
        proof_label = (request.data.get('label') or '').strip()
        if not proof_label:
            return Response({'error': 'Please provide proof link or deliverable summary.'}, status=status.HTTP_400_BAD_REQUEST)

        task.proof_kind = proof_kind
        task.proof_label = proof_label
        task.proof_submitted_at = timezone.now()
        task.status = 'in_review'
        task.save()

        actor_prof = _ensure_profile(request.user)
        actor_name = actor_prof.display_name or request.user.username
        WorkspaceActivity.objects.create(
            project=project,
            actor_name=actor_name,
            action_text=f'submitted {proof_kind} proof for "{task.title}"',
        )
        if project.owner_id != request.user.id:
            NotificationService.dispatch(
                project.owner,
                'Proof submitted for review',
                f'{actor_name} submitted {proof_kind} proof for "{task.title}" in "{project.name}".',
                notification_type='quest',
            )

        return Response(_serialize_project(project, include_details=True))


class ProjectTaskReviewView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk, task_id):
        try:
            project = Project.objects.get(id=pk)
            task = ProjectTask.objects.get(id=task_id, project=project)
        except (Project.DoesNotExist, ProjectTask.DoesNotExist):
            return Response({'error': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        new_status = request.data.get('status')
        if new_status not in ('done', 'changes', 'todo', 'in_progress'):
            return Response({'error': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)

        previously_done = task.status == 'done'
        task.status = new_status
        task.save(update_fields=['status'])

        actor_prof = _ensure_profile(request.user)
        actor = actor_prof.display_name or request.user.username
        assignee_user = _find_user_by_identifier(task.assignee)

        if new_status == 'done' and not previously_done:
            coins_earned = max(10, task.xp // 3)
            stats, _ = UserStats.objects.get_or_create(user=request.user)
            XPService.add_xp(stats, task.xp)
            XPService.add_currency(stats, coins=coins_earned)
            AnalyticsService.record_activity(
                request.user,
                tasks_completed=1,
                xp_earned=task.xp,
                coins_earned=coins_earned,
            )
            WorkspaceActivity.objects.create(
                project=project,
                actor_name=actor,
                action_text=f'verified "{task.title}" (+{task.xp} XP)',
            )
            if assignee_user and assignee_user.id != request.user.id:
                NotificationService.dispatch(
                    assignee_user,
                    'Project task verified!',
                    f'{actor} verified "{task.title}" in "{project.name}" (+{task.xp} XP).',
                    notification_type='achievement',
                )
        elif new_status == 'changes':
            WorkspaceActivity.objects.create(
                project=project,
                actor_name=actor,
                action_text=f'requested changes on "{task.title}"',
            )
            if assignee_user and assignee_user.id != request.user.id:
                NotificationService.dispatch(
                    assignee_user,
                    'Changes requested',
                    f'{actor} requested changes on "{task.title}" in "{project.name}".',
                    notification_type='quest',
                )
        elif new_status == 'todo':
            WorkspaceActivity.objects.create(
                project=project,
                actor_name=actor,
                action_text=f'rejected proof for "{task.title}"',
            )

        return Response(_serialize_project(project, include_details=True))


class ProjectChatView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk):
        try:
            project = Project.objects.get(id=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not _user_has_project_access(request.user, project):
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        text = (request.data.get('text') or '').strip()
        if not text:
            return Response({'error': 'Message cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        prof = _ensure_profile(request.user)
        ProjectMessage.objects.create(
            project=project,
            sender=request.user,
            sender_name=prof.display_name or request.user.username,
            text=text,
        )

        return Response(_serialize_project(project, include_details=True), status=status.HTTP_201_CREATED)


class LeaderboardView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        entries = UserStats.objects.select_related('user', 'user__profile').order_by('-total_xp')[:10]
        data = []
        for idx, st in enumerate(entries, start=1):
            prof = _ensure_profile(st.user)
            data.append({
                'rank': idx,
                'username': st.user.username,
                'title': prof.title,
                'weekly_xp': st.total_xp,
                'level': st.level,
            })
        return Response(data)


class GuildView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        teams = Team.objects.filter(Q(leader=request.user) | Q(memberships__user=request.user)).distinct()
        return Response([
            {
                'id': str(t.id),
                'name': t.name,
                'purpose': t.purpose,
                'members_count': t.memberships.count(),
            }
            for t in teams
        ])
