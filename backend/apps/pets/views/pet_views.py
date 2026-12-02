from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.pets.models.pet import UserPet
from apps.pets.services.pet_service import PetService

class UserPetView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        pet, _ = UserPet.objects.get_or_create(user=request.user)
        dialogue = PetService.get_pet_dialogue(pet)
        return Response({
            "id": str(pet.id),
            "species": pet.species,
            "name": pet.name,
            "stage": pet.stage,
            "happiness": pet.happiness,
            "hunger": pet.hunger,
            "evolution_progress": pet.evolution_progress,
            "equipped_accessory": pet.equipped_accessory,
            "dialogue": dialogue
        })

    def patch(self, request):
        pet, _ = UserPet.objects.get_or_create(user=request.user)
        for key, value in request.data.items():
            if hasattr(pet, key):
                setattr(pet, key, value)
        pet.save()
        return Response({"status": "updated"})

class PetFeedView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        pet, _ = UserPet.objects.get_or_create(user=request.user)
        result = PetService.feed_pet(pet)
        return Response(result, status=status.HTTP_200_OK)

class PetEvolveView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        pet, _ = UserPet.objects.get_or_create(user=request.user)
        result = PetService.evolve_pet(pet)
        return Response(result, status=status.HTTP_200_OK)
