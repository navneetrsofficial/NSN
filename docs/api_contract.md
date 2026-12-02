# NSN REST & WebSocket API Contract

## Base URLs
- **REST API Base URL**: `/api/v1/`
- **WebSocket Gateway**: `ws://localhost:8000/ws/`

---

## 1. Authentication (`/api/v1/auth/`)

### `POST /api/v1/auth/register/`
Create a new player account and automatically initialize their UserProfile, UserStats, Pet (Egg stage), UserRoom, and Streak tracker.

**Request Body:**
```json
{
  "username": "dragon_slayer",
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "e3b0c442-98fc-1c14-9af0-24420bfa0001",
    "username": "dragon_slayer",
    "email": "user@example.com"
  },
  "tokens": {
    "refresh": "eyJhbGciOiJIUzI1NiIsIn...",
    "access": "eyJhbGciOiJIUzI1NiIsIn..."
  },
  "profile": {
    "display_name": "dragon_slayer",
    "title": "Novice Adventurer",
    "level": 1,
    "coins": 100,
    "gems": 10
  }
}
```

### `POST /api/v1/auth/token/` (JWT Login)
Obtains JWT access and refresh token pair.

### `GET /api/v1/auth/profile/`
Returns current authenticated player's full character sheet, stats, level, pet status, and active equipment.

---

## 2. Tasks & Boss Battles (`/api/v1/tasks/`)

### `GET /api/v1/tasks/`
Query parameters:
- `is_completed`: boolean (`true` | `false`)
- `task_type`: string (`normal` | `quest` | `epic` | `boss` | `focus`)
- `search`: string

**Response (200 OK):**
```json
[
  {
    "id": "7b0d7729-ec45-4293-81e0-634679be11f4",
    "title": "Build React Components",
    "description": "Construct reusable UI cards with animations",
    "task_type": "quest",
    "priority": "high",
    "difficulty": "hard",
    "xp_reward": 150,
    "coin_reward": 50,
    "gem_reward": 2,
    "is_completed": false,
    "boss_battle_id": "c1f10738-bfbe-458f-b98a-989da3b97081",
    "boss_damage": 75,
    "subtasks": [
      { "id": "1", "title": "Setup Button props", "is_completed": true },
      { "id": "2", "title": "Add Framer Motion variants", "is_completed": false }
    ],
    "created_at": "2026-09-26T08:00:00Z"
  }
]
```

### `POST /api/v1/tasks/`
Create a new task or quest.

### `PATCH /api/v1/tasks/{id}/complete/`
Completes task, triggers sound payload, calculates XP/Coins bonuses, deals boss damage, feeds active pet, increments streak, and checks unlocked achievements.

**Response (200 OK):**
```json
{
  "task_id": "7b0d7729-ec45-4293-81e0-634679be11f4",
  "status": "completed",
  "rewards": {
    "xp_gained": 150,
    "coins_gained": 50,
    "gems_gained": 2,
    "did_level_up": true,
    "new_level": 2,
    "unlocked_achievements": [
      { "key": "first_quest_cleared", "name": "Adventurer Steps Forth" }
    ],
    "pet_evolution_delta": 5,
    "boss_damage_dealt": 75,
    "boss_defeated": false
  }
}
```

### `GET /api/v1/tasks/bosses/`
Fetch active and historical boss encounters with current HP bars and loot tables.

### `POST /api/v1/tasks/bosses/`
Summon a new boss encounter with customizable hitpoints and sub-quests.

---

## 3. Focus Timer (`/api/v1/timer/`)

### `POST /api/v1/timer/session/start/`
Start a monitored focus session with an atmospheric room preset (`rain`, `cyberpunk`, `library`, `spaceship`, `forest`, `mountain_cabin`).

### `POST /api/v1/timer/session/finish/`
Finalize focus session, awarding bonus XP based on duration and boosting pet happiness.

---

## 4. Companion Pets (`/api/v1/pets/`)

### `GET /api/v1/pets/current/`
Retrieve pet species, stage (`egg`, `baby`, `juvenile`, `evolved`, `mythic`), hunger, happiness, and current mood dialogue lines.

### `POST /api/v1/pets/feed/`
Spend coins/food items to feed pet, boosting happiness and loyalty.

### `POST /api/v1/pets/evolve/`
Trigger evolution ceremony once `evolution_progress` reaches 100%.

---

## 5. Virtual Room (`/api/v1/room/`)

### `GET /api/v1/room/`
Returns the user's decorated room state, including active wallpaper, flooring, ambient lighting shader presets, and all placed furniture coordinates.

### `POST /api/v1/room/furniture/place/`
Add or reposition an owned furniture item inside the room grid.

---

## 6. Shop & Economy (`/api/v1/shop/`)

### `GET /api/v1/shop/items/`
List catalog of purchasable wallpapers, furniture, pet skins, audio packs, and mystery boxes.

### `POST /api/v1/shop/purchase/`
Spend gold or gems to acquire items.

### `POST /api/v1/shop/mystery-box/open/`
Roll for randomized loot drops (common, rare, epic, legendary items/trophies) with guaranteed roll pity counters.

---

## 7. Analytics (`/api/v1/analytics/`)

### `GET /api/v1/analytics/summary/`
Returns productivity heatmap data, 30-day completion curves, category distributions, focus duration reports, and personal best records.

---

## 8. WebSockets Specification (`ws://localhost:8000/ws/social/`)

### Real-Time Channels
1. **Focus Room Broadcast**: Sync communal timer ticks and ambient status with guild members.
2. **Global & Guild Chat**: Send live reactions and cheer messages.
3. **Boss Raid Real-Time Updates**: Multiple players attacking collaborative community world bosses.
