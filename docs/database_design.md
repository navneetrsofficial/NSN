# NSN Database Design Specification

## Overview
NSN (Not-So-Normal To-Do-List) is a gamified productivity application combining task management, RPG progression, companion pets, virtual rooms, and social features. This document details the relational database schema implemented in Django ORM with PostgreSQL / SQLite compatibility.

---

## 1. Schema Diagram Overview

```mermaid
erDiagram
    User ||--o{ Task : owns
    User ||--o{ BossBattle : fights
    User ||--o1 UserProfile : has
    User ||--o1 UserStats : tracks
    User ||--o1 UserPet : has
    User ||--o1 UserRoom : owns
    User ||--o{ UserInventory : possesses
    User ||--o{ UserAchievement : unlocks
    User ||--o{ FocusSession : records
    User ||--o{ Notification : receives
    Task ||--o{ SubTask : contains
    BossBattle ||--o{ Task : links_to
    ShopItem ||--o{ UserInventory : instantiates
    UserRoom ||--o{ PlacedFurniture : contains
```

---

## 2. Table Specifications

### 2.1 Accounts & Profiles

#### `accounts_userprofile`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Unique profile identifier |
| `user_id` | ForeignKey(User) | Unique, CASCADE | Pointer to Django auth User |
| `display_name` | VARCHAR(100) | NOT NULL | Character / Player display name |
| `title` | VARCHAR(100) | Default: 'Novice Adventurer' | Unlocked player title |
| `avatar_preset` | VARCHAR(50) | Default: 'cyber_warrior' | Base avatar archetype |
| `avatar_mood` | VARCHAR(30) | Default: 'determined' | Current mood (happy, tired, hyper, etc.) |
| `avatar_energy` | INTEGER | Default: 100, Check <= 100 | Energy bar for focus sessions |
| `bio` | TEXT | Blank=True | Player personal bio |
| `sound_enabled` | BOOLEAN | Default: True | Master audio toggle |
| `theme_preference` | VARCHAR(30) | Default: 'dark_neon' | Theme mode |
| `created_at` | TIMESTAMP | AUTO_NOW_ADD | Profile creation date |
| `updated_at` | TIMESTAMP | AUTO_NOW | Last profile update |

#### `xp_userstats`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Stats record ID |
| `user_id` | OneToOne(User) | CASCADE | Associated user |
| `level` | INTEGER | Default: 1 | Current player level |
| `current_xp` | INTEGER | Default: 0 | Current XP within level |
| `total_xp` | BIGINT | Default: 0 | Lifetime accumulated XP |
| `coins` | INTEGER | Default: 100 | Primary currency (tasks/streaks) |
| `gems` | INTEGER | Default: 10 | Premium currency (bosses/achievements) |
| `skill_points` | INTEGER | Default: 0 | Unallocated skill tree points |
| `productivity_skill` | INTEGER | Default: 0 | Skill tree level: Productivity |
| `focus_skill` | INTEGER | Default: 0 | Skill tree level: Deep Focus |
| `vitality_skill` | INTEGER | Default: 0 | Skill tree level: Health & Energy |
| `mastery_skill` | INTEGER | Default: 0 | Skill tree level: Code & Mastery |

---

### 2.2 Tasks & Boss Battles

#### `tasks_task`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Unique task ID |
| `user_id` | ForeignKey(User) | CASCADE | Task owner |
| `title` | VARCHAR(255) | NOT NULL | Task title |
| `description` | TEXT | Blank=True | Detailed mission brief |
| `task_type` | VARCHAR(50) | Default: 'normal' | 'normal', 'quest', 'epic', 'boss', 'focus' |
| `priority` | VARCHAR(20) | Default: 'medium' | 'low', 'medium', 'high', 'urgent' |
| `difficulty` | VARCHAR(20) | Default: 'normal' | 'trivial', 'easy', 'normal', 'hard', 'legendary' |
| `xp_reward` | INTEGER | Default: 25 | XP granted upon completion |
| `coin_reward` | INTEGER | Default: 10 | Coins granted upon completion |
| `gem_reward` | INTEGER | Default: 0 | Gems granted upon completion |
| `is_completed` | BOOLEAN | Default: False | Completion status |
| `completed_at` | TIMESTAMP | NULL | Timestamp of completion |
| `due_date` | TIMESTAMP | NULL | Optional deadline |
| `boss_battle_id` | ForeignKey(BossBattle) | NULL, SET_NULL | If task inflicts boss damage |
| `boss_damage` | INTEGER | Default: 20 | Damage dealt to associated boss |
| `created_at` | TIMESTAMP | AUTO_NOW_ADD | Created timestamp |

#### `tasks_subtask`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Subtask ID |
| `task_id` | ForeignKey(Task) | CASCADE | Parent task |
| `title` | VARCHAR(255) | NOT NULL | Subtask title |
| `is_completed` | BOOLEAN | Default: False | Completion state |

#### `tasks_bossbattle`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Boss battle ID |
| `user_id` | ForeignKey(User) | CASCADE | Player taking on boss |
| `name` | VARCHAR(150) | NOT NULL | Boss Name (e.g., 'React Final Boss') |
| `boss_type` | VARCHAR(50) | Default: 'cyber_dragon' | Visual archetype |
| `max_hp` | INTEGER | Default: 500 | Total hitpoints |
| `current_hp` | INTEGER | Default: 500 | Current remaining hitpoints |
| `xp_reward` | INTEGER | Default: 500 | Completion bonus XP |
| `gem_reward` | INTEGER | Default: 25 | Completion bonus Gems |
| `is_defeated` | BOOLEAN | Default: False | Status flag |
| `created_at` | TIMESTAMP | AUTO_NOW_ADD | Encounter started |

---

### 2.3 Pets & Room Customization

#### `pets_userpet`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Pet record ID |
| `user_id` | OneToOne(User) | CASCADE | Pet guardian |
| `species` | VARCHAR(50) | Default: 'dragon' | 'dragon', 'robot', 'fox', 'owl', 'cat' |
| `name` | VARCHAR(100) | Default: 'Ignis' | Custom pet nickname |
| `stage` | VARCHAR(30) | Default: 'egg' | 'egg', 'baby', 'juvenile', 'evolved', 'mythic' |
| `happiness` | INTEGER | Default: 80, Check <= 100 | Happiness gauge (decreases with procrastination) |
| `hunger` | INTEGER | Default: 20, Check <= 100 | Hunger gauge (fed via completed tasks) |
| `evolution_progress` | INTEGER | Default: 0 | Progress toward next stage (0-100) |
| `equipped_accessory` | VARCHAR(100) | Blank=True | Item code for pet hat/costume |

#### `room_userroom`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Room record ID |
| `user_id` | OneToOne(User) | CASCADE | Room owner |
| `wallpaper_id` | VARCHAR(100) | Default: 'neon_grid' | Active wall visual |
| `flooring_id` | VARCHAR(100) | Default: 'dark_wood' | Active floor visual |
| `lighting_effect` | VARCHAR(50) | Default: 'cyber_glow' | Ambient lighting color filter |
| `room_theme` | VARCHAR(50) | Default: 'cyberpunk' | Overall theme mode |

#### `room_placedfurniture`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Placed item ID |
| `room_id` | ForeignKey(UserRoom) | CASCADE | Parent room |
| `item_code` | VARCHAR(100) | NOT NULL | Furniture item key |
| `slot_position` | VARCHAR(50) | NOT NULL | 'desk', 'wall_left', 'wall_right', 'corner', 'center' |
| `rotation` | INTEGER | Default: 0 | 0, 90, 180, 270 degrees |

---

### 2.4 Economy, Shop & Inventory

#### `shop_item`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | VARCHAR(100) | PK | Unique slug/code (e.g. 'cyber_desk_pro') |
| `name` | VARCHAR(150) | NOT NULL | Display name |
| `category` | VARCHAR(50) | NOT NULL | 'furniture', 'wallpaper', 'pet_cosmetic', 'avatar_gear', 'booster' |
| `price_coins` | INTEGER | Default: 0 | Gold cost |
| `price_gems` | INTEGER | Default: 0 | Gem cost |
| `rarity` | VARCHAR(30) | Default: 'common' | 'common', 'rare', 'epic', 'legendary' |
| `description` | TEXT | NOT NULL | Flavor & effect text |
| `icon_name` | VARCHAR(50) | NOT NULL | Lucide/SVG icon reference |

#### `inventory_userinventory`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Inventory entry ID |
| `user_id` | ForeignKey(User) | CASCADE | Owner |
| `item_code` | VARCHAR(100) | NOT NULL | Referenced item code |
| `quantity` | INTEGER | Default: 1 | Item quantity (for consumables) |
| `is_equipped` | BOOLEAN | Default: False | Currently active cosmetic |
| `acquired_at` | TIMESTAMP | AUTO_NOW_ADD | Purchase/drop date |

---

### 2.5 Focus Mode, Streaks & Achievements

#### `timer_focussession`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Session ID |
| `user_id` | ForeignKey(User) | CASCADE | User who focused |
| `duration_minutes` | INTEGER | NOT NULL | Total focused minutes |
| `room_preset` | VARCHAR(50) | Default: 'cyberpunk' | Audio/visual environment |
| `completed` | BOOLEAN | Default: True | Did not cancel early |
| `xp_earned` | INTEGER | Default: 50 | XP rewarded |
| `coins_earned` | INTEGER | Default: 20 | Coins rewarded |
| `created_at` | TIMESTAMP | AUTO_NOW_ADD | Session timestamp |

#### `streaks_userstreak`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Streak record ID |
| `user_id` | OneToOne(User) | CASCADE | Tracked user |
| `current_streak` | INTEGER | Default: 0 | Consecutive active days |
| `longest_streak` | INTEGER | Default: 0 | All-time highest streak |
| `last_active_date` | DATE | NULL | Date of last completed goal |
| `freeze_count` | INTEGER | Default: 1 | Streak freeze protections remaining |

#### `achievements_userachievement`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid4 | Unlock record ID |
| `user_id` | ForeignKey(User) | CASCADE | User who unlocked |
| `achievement_key` | VARCHAR(100) | NOT NULL | Achievement code |
| `unlocked_at` | TIMESTAMP | AUTO_NOW_ADD | Unlock timestamp |

---

## 3. Indexing & Optimization Strategy
1. Composite index on `(user_id, is_completed)` for `tasks_task` to accelerate dashboard task queries.
2. Index on `(user_id, created_at)` for `timer_focussession` for fast analytics heatmap generation.
3. Unique constraint on `(user_id, achievement_key)` to prevent duplicate achievement awards.
4. Foreign key cascading rules preserve user isolation and ensure cleanup on account deletion.
