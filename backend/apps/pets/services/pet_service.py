from apps.pets.models.pet import UserPet

class PetService:
    STAGE_ORDER = ['egg', 'baby', 'juvenile', 'evolved', 'mythic']

    @classmethod
    def feed_pet(cls, pet):
        pet.hunger = max(0, pet.hunger - 30)
        pet.happiness = min(100, pet.happiness + 15)
        pet.evolution_progress = min(100, pet.evolution_progress + 5)
        pet.save()
        return {
            "status": "fed",
            "happiness": pet.happiness,
            "hunger": pet.hunger,
            "evolution_progress": pet.evolution_progress
        }

    @classmethod
    def evolve_pet(cls, pet):
        current_idx = cls.STAGE_ORDER.index(pet.stage)
        if current_idx < len(cls.STAGE_ORDER) - 1:
            pet.stage = cls.STAGE_ORDER[current_idx + 1]
            pet.evolution_progress = 0
            pet.happiness = 100
            pet.save()
            return {"status": "evolved", "new_stage": pet.stage}
        return {"status": "max_stage", "current_stage": pet.stage}

    @classmethod
    def get_pet_dialogue(cls, pet):
        dialogues = {
            "egg": "The egg gently glows with mysterious energy. Complete tasks to incubate it!",
            "baby": f"{pet.name} chirps happily at your side! Ready for the next quest!",
            "juvenile": f"{pet.name} stretches its wings and cheers for your daily streak!",
            "evolved": f"{pet.name} radiates powerful aura! No boss task can overcome you!",
            "mythic": f"{pet.name} crowns you as master of productivity. Pure legend!"
        }
        return dialogues.get(pet.stage, "Ready!")
