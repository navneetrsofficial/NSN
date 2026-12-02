from django.urls import path
from apps.pets.views.pet_views import UserPetView, PetFeedView, PetEvolveView

urlpatterns = [
    path('current/', UserPetView.as_view(), name='current_pet'),
    path('feed/', PetFeedView.as_view(), name='feed_pet'),
    path('evolve/', PetEvolveView.as_view(), name='evolve_pet'),
]
