# NSN Achievement Rules & Progression Matrix

## 1. Achievement Mechanics
Achievements in NSN trigger dynamically upon completing specific game actions (completing tasks, sustaining streaks, finishing focus sessions, defeating bosses, or collecting rare cosmetics). 

Every unlock awards:
1. **Badges**: Displayable on player profiles and leaderboards.
2. **Gold Coins**: For purchasing room items and pet supplies.
3. **Gems**: Premium currency for mystery boxes and rare avatars.
4. **Permanent Player Titles**: Equipped under user display name.

---

## 2. Core Achievement Catalog

| ID | Title | Criteria | Badge Icon | Rewards | Category |
|---|---|---|---|---|---|
| `first_step` | "First Spark" | Complete your very first task | `Zap` | +50 XP, 25 Coins | Tasks |
| `task_novice_10` | "Getting Started" | Complete 10 total tasks | `CheckCircle2` | +100 XP, 50 Coins | Tasks |
| `task_adept_50` | "Momentum Master" | Complete 50 total tasks | `Flame` | +250 XP, 150 Coins, 5 Gems | Tasks |
| `task_century_100` | "Centurion of Productivity" | Complete 100 total tasks | `Award` | +600 XP, 400 Coins, 15 Gems | Tasks |
| `task_legend_500` | "Unstoppable Force" | Complete 500 total tasks | `Crown` | +2,500 XP, 2,000 Coins, 50 Gems | Tasks |
| `streak_fire_3` | "Warm Up" | Reach a 3-day active streak | `Flame` | +75 XP, 40 Coins | Streaks |
| `streak_week_7` | "Week Warrior" | Reach a 7-day active streak | `Zap` | +200 XP, 100 Coins, 5 Gems | Streaks |
| `streak_month_30` | "Unbreakable Habit" | Reach a 30-day streak | `ShieldCheck` | +1,000 XP, 500 Coins, 25 Gems | Streaks |
| `streak_century_100` | "Iron Discipline" | Reach a 100-day streak | `Sparkles` | +5,000 XP, 2,500 Coins, 100 Gems | Streaks |
| `focus_initiate` | "Deep Diver" | Complete first 25-min focus session | `Clock` | +80 XP, 30 Coins | Focus |
| `focus_marathon_10` | "Zen Master" | Complete 10 focus sessions | `Headphones` | +300 XP, 150 Coins, 10 Gems | Focus |
| `all_nighter_survivor` | "Night Owl" | Complete a task between 12 AM and 4 AM | `Moon` | +150 XP, 80 Coins, 5 Gems | Special |
| `early_bird` | "Dawn Patrol" | Complete a task before 7 AM | `Sun` | +150 XP, 80 Coins, 5 Gems | Special |
| `boss_slayer_first` | "Dragonbane" | Defeat your first Boss Battle | `Sword` | +500 XP, 300 Coins, 20 Gems | Bosses |
| `boss_titan_5` | "Titan Conqueror" | Defeat 5 Boss Battles | `Swords` | +2,000 XP, 1,000 Coins, 60 Gems | Bosses |
| `pet_whisperer` | "Loyal Companion" | Evolve pet from Egg to Baby | `Heart` | +200 XP, 100 Coins | Pets |
| `pet_legendary` | "Mythic Bond" | Evolve pet to Mythic Stage | `Sparkles` | +2,500 XP, 1,500 Coins, 50 Gems | Pets |
| `room_designer` | "Interior Architect" | Place 5 furniture items in your room | `Home` | +150 XP, 100 Coins | Room |
| `mystery_lucky` | "Jackpot" | Pull a Legendary cosmetic from Mystery Box | `Gift` | +500 XP, 250 Coins, 20 Gems | Shop |
| `skill_specialist` | "Talent Unlocked" | Max out any skill tree branch | `Layers` | +1,500 XP, 800 Coins, 30 Gems | Progression |

---

## 3. Evaluation Pipeline & Trigger Engine

```mermaid
flowchart TD
    A[Task Completed / Timer Finished / Boss Damage] --> B[Evaluate Triggers Engine]
    B --> C{Condition Met?}
    C -->|No| D[Continue State Update]
    C -->|Yes| E[Query UserAchievement: Already Awarded?]
    E -->|Yes| D
    E -->|No| F[Insert UserAchievement]
    F --> G[Grant XP, Gold, Gems]
    F --> H[Dispatch WebSocket & Sound Event: 'achievement_unlocked']
    H --> I[Trigger Frontend Popup & Fanfare]
```
