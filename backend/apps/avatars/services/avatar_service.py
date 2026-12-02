from apps.avatars.models.avatar import AvatarCustomization

class AvatarService:
    @classmethod
    def get_voice_lines(cls, archetype, mood):
        lines = {
            "determined": [
                "No obstacle can stand in our path!",
                "Another task down, victory awaits!",
                "Focus sharpened. Ready for battle!"
            ],
            "energized": [
                "I'm overflowing with productivity power!",
                "Speed of light! Let's clear the entire quest board!",
                "Nothing can slow us down today!"
            ],
            "focused": [
                "Silence the noise. Execute with precision.",
                "Deep flow state engaged.",
                "Target locked on completion."
            ],
            "tired": [
                "Even legends need a brief breather...",
                "Recharge batteries soon, hero.",
                "Pace yourself; the war isn't won in a sprint."
            ],
            "victorious": [
                "Quest complete! Legendary rewards are ours!",
                "All bosses tremble before our discipline!",
                "Level up your ambition!"
            ]
        }
        return lines.get(mood, lines["determined"])
