# NSN XP System & Skill Tree Progression

## 1. Mathematical Level Curve

NSN uses a quadratic scaling XP curve that balances early rapid progression with rewarding long-term mastery.

### Formula
For a given level $L$:
$$\text{XP Required to reach Level } (L + 1) = \text{round}(100 \times L^{1.5})$$

$$\text{Cumulative XP for Level } L = \sum_{i=1}^{L-1} \text{round}(100 \times i^{1.5})$$

### Level Milestone Table
| Level | XP to Next Level | Cumulative XP | Unlocks & Perks |
|---|---|---|---|
| 1 | 100 | 0 | Novice Avatar, Starter Egg, Basic Room |
| 2 | 283 | 100 | +1 Skill Point, Shop Access |
| 3 | 520 | 383 | Pet Hatching, Focus Rooms Unlocked |
| 4 | 800 | 903 | +1 Skill Point, Epic Quests Unlocked |
| 5 | 1,118 | 1,703 | Boss Battles Unlocked, Mystery Box Unlocked |
| 10 | 3,162 | 11,540 | Rare Avatar Outfits, Guilds Unlocked |
| 20 | 8,944 | 64,820 | Mythic Pets, Hologram Furniture |
| 50 | 35,355 | 589,320 | Grandmaster Avatar, Legendary Room Themes |

---

## 2. XP & Currency Reward Multipliers

### Base Reward Multipliers by Task Difficulty
- **Trivial**: 10 XP, 5 Coins
- **Easy**: 25 XP, 10 Coins
- **Normal**: 50 XP, 20 Coins
- **Hard**: 120 XP, 45 Coins, 1 Gem
- **Legendary / Boss Objective**: 300 XP, 120 Coins, 5 Gems

### Streak Multipliers
- **1 - 3 Days**: 1.0x Base XP
- **4 - 7 Days**: 1.1x Base XP (+10% Bonus)
- **8 - 14 Days**: 1.25x Base XP (+25% Bonus)
- **15 - 30 Days**: 1.5x Base XP (+50% Bonus)
- **30+ Days**: 2.0x Base XP (+100% "God Mode" Bonus)

---

## 3. Skill Trees Matrix

Each level gained awards **+1 Skill Point** to allocate into customizable talent branches:

```
                      [ CORE CHARACTER ]
                              |
       +--------------+-------+-------+--------------+
       |              |               |              |
 [PRODUCTIVITY]   [DEEP FOCUS]   [VITALITY]     [MASTERY]
       |              |               |              |
Tier 1: Fast Start  Tier 1: Zen Flow Tier 1: Restful Tier 1: Quick Study
Tier 2: Multi-task  Tier 2: Sound Shield Tier 2: Energy Boost Tier 2: Boss Hunter
Tier 3: Time Warp   Tier 3: Hyperfocus Tier 3: Unbreakable Tier 3: Legendary Will
```

### 3.1 Productivity Tree
1. **Tier 1 (Fast Start)**: Completing the first task of the morning yields +50% XP.
2. **Tier 2 (Coin Magnet)**: +25% bonus coins on all completed quests.
3. **Tier 3 (Overachiever)**: Every completed daily quest has a 10% chance to drop a free Mystery Box.

### 3.2 Deep Focus Tree
1. **Tier 1 (Zen Flow)**: Focus sessions provide +20% more XP.
2. **Tier 2 (Sound Shield)**: Unlocks exclusive binaural ambient soundtrack rooms.
3. **Tier 3 (Hyperfocus)**: Eliminates pet happiness decay during active focus sessions.

### 3.3 Vitality Tree
1. **Tier 1 (Morning Fuel)**: Avatar energy recharges 2x faster.
2. **Tier 2 (Streak Shield)**: Grants 1 free monthly Streak Freeze automatically.
3. **Tier 3 (Endurance)**: Pet happiness cap increased to 120 (Max Euphoria bonus).

### 3.4 Mastery Tree
1. **Tier 1 (Critical Strike)**: Tasks have a 15% chance to deal double damage to Boss Battles.
2. **Tier 2 (Loot Hoarder)**: Rare cosmetics drop rate increased by 20%.
3. **Tier 3 (Grandmaster)**: Unlocks the Mythic Title and Golden Avatar Halo.
