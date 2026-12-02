# NSN — Not-So-Normal To-Do-List
## Master Implementation Plan & System Specification

---

## 1. Core Vision

NSN is not a normal to-do list.

It is a combination of:

* **Productivity System**
* **RPG Progression Game**
* **Virtual Pet Simulator**
* **Focus Environment**
* **Achievement Platform**
* **Team Collaboration System**
* **Project Management Platform**

The goal is to make productivity feel rewarding, emotional, interactive, social, and addictive.

The user should feel like they are progressing a character, pet, team, and project simultaneously.

---

## 2. User Onboarding

When a new user creates an account:

### Step 1: Choose Avatar
Examples:
* Cyber Warrior
* Space Ranger
* Shadow Ninja
* Arcane Scholar
* Tech Engineer

### Step 2: Choose Pet
Examples:
* Dragon
* Fox
* Cat
* Owl
* Robot

### Step 3: Choose Theme
Examples:
* Cyberpunk
* Fantasy
* Minimal
* Space
* Nature

### Step 4: Welcome Ceremony
Display celebration animation.

**Rewards:**
* 100 XP
* 250 Gold
* Starter Title: *New Challenger*
* Starter Room
* Starter Pet

**Starter Quests:**
* [x] Choose Avatar
* [x] Choose Pet
* [ ] Complete First Task
* [ ] Complete First Focus Session
* [ ] Create First Goal

---

## 3. Main Navigation

The core application navigation consists of:

* **Dashboard**
* **My Tasks**
* **Focus Mode**
* **Projects**
* **Teams**
* **Analytics**
* **Profile**

---

## 4. Dashboard

Dashboard acts as the user's command center.

**Display:**
* Current Level
* Current XP
* Current Pet
* Pet Happiness
* Current Goal Boss
* Current Streak
* Today's Tasks
* Weekly Progress
* Recent Achievements
* Current Team Projects
* Upcoming Deadlines

---

## 5. Task System

### Task Types:
* **Normal Task**
* **Priority Task**
* **Recurring Task**
* **Focus Task**
* **Team Task**
* **Boss Quest**

### Task Fields:
* Title
* Description
* Difficulty
* Category
* Deadline
* XP Reward
* Gold Reward
* Attachments
* Proof Requirement
* Status

---

## 6. Task Completion System

When a task is completed:
1. Animation plays.
2. Coins burst.
3. XP flies upward.
4. Confetti appears.
5. Sound effect plays.
6. Rewards granted.
7. Pet reacts.
8. Boss takes damage.
9. Statistics update.
10. Achievements checked.

---

## 7. NSN Economy System

### Design Philosophy
The economy must remain simple, understandable, and rewarding.

Avoid creating unnecessary currencies such as:
* Diamonds
* Crystals
* Energy
* Keys
* Tokens
* Tickets
* Premium Currency Variants

Too many currencies create confusion and reduce engagement.

**NSN will only use four progression resources:**
* **XP**
* **Gold**
* **Gems**
* **Pet XP**

Each resource has a unique purpose and should never overlap with another resource.

---

### 1. XP (User Progression Currency)

#### Purpose
* XP represents the user's personal growth and productivity.
* XP is used exclusively for leveling up the user.
* **XP can never be spent.** It only accumulates.

#### XP Sources
Users earn XP from:
* Completing Tasks
* Completing Focus Sessions
* Approved Team Tasks
* Boss Damage
* Boss Kills
* Achievements
* Project Milestones

**Examples:**
* Easy Task: `+25 XP`
* Medium Task: `+50 XP`
* Hard Task: `+100 XP`
* Focus Session: `+75 XP`
* Boss Kill: `+500 XP`

#### XP Usage
XP automatically contributes to: **User Level** (XP → Level Up).

Leveling unlocks:
* Titles
* Achievement Milestones
* Profile Recognition
* Progression Status

*XP is never used as a spendable currency.*

---

### 2. Gold (Main Spendable Currency)

#### Purpose
* Gold is the primary currency used for customization, pet care, and cosmetic progression.
* Gold is earned frequently and intended to be spent regularly.

#### Gold Sources
Users earn Gold from:
* Task Completion
* Focus Sessions
* Boss Kills
* Achievements
* Approved Team Contributions
* Project Milestones

**Examples:**
* Easy Task: `+10 Gold`
* Medium Task: `+25 Gold`
* Hard Task: `+50 Gold`
* Boss Kill: `+100 Gold`
* Achievement: `+50 Gold`

#### Gold Uses

##### Pet Food
* Basic Food: `20 Gold`
* Premium Food: `50 Gold`
* Legendary Food: `100 Gold`

*Feeding pets maintains health and happiness.*

##### Pet Cosmetics
Users can customize pets with purely cosmetic items:
* Dragon Hat: `500 Gold`
* Fox Cape: `750 Gold`
* Robot Antenna: `600 Gold`
* Royal Dragon Crown: `1500 Gold`
* Mystic Owl Wings: `1200 Gold`
* Cyber Tail Effect: `1000 Gold`

##### Profile Cosmetics
* Profile Banner: `1000 Gold`
* Animated Border: `1500 Gold`
* Custom Title Color: `750 Gold`
* Profile Background: `1200 Gold`
* Name Glow Effect: `2000 Gold`

##### Focus Atmosphere Unlocks
* Default Atmosphere: **Rainy Cafe** (Free)
* Cyber Neon: `1000 Gold`
* Ancient Library: `1500 Gold`
* Deep Space: `2000 Gold`
* Woodland Flow: `1500 Gold`
* Mountain Hearth: `1800 Gold`

*Unlocking atmospheres grants access to new visuals, sounds, and focus environments.*

---

### 3. Gems (Rare Currency)

#### Purpose
* Gems are the rarest resource in NSN.
* **Gems cannot be purchased.**
* Gems are earned through major accomplishments.
* Gems are used only for prestigious or special actions.

#### Gem Sources
* Boss Kills: `+5 Gems`
* Pet Reaches Level 50: `+10 Gems`
* 100 Day Streak: `+15 Gems`
* Major Achievements: `+5 Gems`
* Project Completion Milestones: `+8 Gems`

#### Gem Uses
* **Rename Pet:** `5 Gems`
* **Pet Revival:** If a pet dies from neglect, cost is `50 Gems` to restore pet.
* **Exclusive Profile Effects:** `20 Gems` (Particle Effects, Legendary Borders, Mythic Name Effects).
* **Exclusive Themes:** `30 Gems` (Celestial Theme, Inferno Theme, Void Theme).

---

### 4. Pet XP

#### Purpose
* Pet XP is completely separate from User XP.
* Pet XP only affects pet progression.
* **Pet XP can never be spent.**

#### Pet XP Sources
Users earn Pet XP from:
* Completing Tasks
* Focus Sessions
* Boss Damage
* Feeding Pets
* Achievements

**Example Reward Split:**
* Task Completion: `+50 User XP` | `+25 Gold` | `+10 Pet XP`

#### Pet Evolution
* Maximum Pet Level: **100**
* Every 10 levels, the pet evolves into a new form changing appearance, animations, effects, sounds, and artwork.

---

### Team Economy: Contribution Score

#### Definition
Contribution Score is **not a currency**. It is a statistic measuring a member's actual verified contribution to projects (e.g., *Navneet: 85%*, *Rigger: 60%*, *Chubba: 72%*).

#### Contribution Rules
* Contribution increases **only when Leader Approves Submitted Work**.
* Contribution is **NOT** granted when a task is assigned, started, or preliminarily submitted.
* Approval is strictly required to ensure scores represent verified work.

---

### Core Reward Loop

$$\text{Complete Task} \longrightarrow \text{Gain XP} \longrightarrow \text{Gain Gold} \longrightarrow \text{Gain Pet XP} \longrightarrow \text{Boss Takes Damage} \longrightarrow \text{Pet Happiness} \uparrow \longrightarrow \text{Achievements Update} \longrightarrow \text{Level Up} \longrightarrow \text{Unlock Rewards}$$

---

### Economy Summary Matrix
* **XP** $\rightarrow$ User Levels & Recognition
* **Gold** $\rightarrow$ Daily Spending, Pet Food, and Customization
* **Gems** $\rightarrow$ Rare, Prestigious Actions (Pet Revival, Exclusive Themes)
* **Pet XP** $\rightarrow$ Pet Evolution (Levels 1–100)

*No additional currencies will be introduced.*

---

## 8. Pet System

Every user owns one active pet.

### Pet Attributes:
* Level
* Health
* Happiness
* Hunger
* Evolution Stage
* Experience

### Click Interactions:
Pet can be clicked. When clicked:
* Hearts appear around pet.
* Pet performs animation.
* Pet plays sound.
* Pet displays reaction message.

**Examples:**
* **Dragon:** Tiny fire breath.
* **Cat:** Purr animation.
* **Robot:** Happy beep.

---

## 9. Pet Evolution System

* **Maximum Pet Level:** 100
* **Evolution Trigger:** Every 10 levels, the pet evolves.

### Evolution Tiers (Example: Dragon):
* **Level 1:** Baby Dragon
* **Level 10:** Young Dragon
* **Level 20:** Warrior Dragon
* **Level 30:** Ancient Dragon
* **Level 40:** Elder Dragon
* **Level 50:** Titan Dragon
* **Level 60:** Royal Dragon
* **Level 70:** Void Dragon
* **Level 80:** Celestial Dragon
* **Level 90:** Legendary Dragon
* **Level 100:** Mythic Dragon

Each evolution changes:
* Appearance
* Animation
* Effects
* Sounds
* Profile Artwork

---

## 10. Pet Feeding & Mortality System

Pet requires feeding. Food is earned through productivity.

### Neglect & Mortality Consequences:
* **After 3 days of neglect:**
  * Health begins decreasing.
  * Pet becomes sad.
  * Pet animations change.
  * Notifications appear (e.g., *"Your Dragon misses you."*, *"Your Fox is feeling hungry."*).
* **After 5 days of neglect:**
  * **Pet dies.**
  * Permanent death.
  * Dead pet is moved to:
    * **Pet Memorial Section**
    * **Profile History**

### Memorial Record Shows:
* Pet Name
* Pet Type
* Pet Level at death
* Date of Death

Users must obtain a new pet through progression mechanics defined by the product.

---

## 11. Boss System

Bosses represent major real-world goals.

### Boss Examples:
* React Overlord
* Procrastination Hydra
* Exam Titan
* Deadline Reaper
* Distraction King

### Every Boss Has:
* Name
* Artwork
* HP Bar
* Multiple Phases
* Special Abilities
* Rewards
* Difficulty

---

## 12. Boss Interface

### Display:
* **ACTIVE WORLD BOSS**
* Boss Artwork
* Boss HP Bar
* Current Phase
* Next Reward
* Boss Ability
* Recent Damage
* Critical Hits

Task completion damages the boss. Large milestones trigger critical attacks.

### Boss Defeat Grants:
* XP
* Gold
* Achievements
* Titles
* Special Rewards

---

## 13. Focus Mode

Focus Mode launches in **Fullscreen**. All distractions are removed.

### Only Visible:
* Current Task
* Timer
* Atmosphere
* Controls
* Statistics

---

## 14. Custom Timer

* User chooses: **Hours**, **Minutes**, **Seconds**.
* No rigid, fixed timer buttons.

---

## 15. Focus Atmospheres

Each atmosphere features unique visual design and generative/ambient audio:

1. **Rainy Cafe:** Rain audio, cafe ambience, warm lighting.
2. **Cyber Neon:** RGB lighting, city ambience, keyboard sounds.
3. **Ancient Library:** Quiet study environment, page turning sounds.
4. **Deep Space:** Space ambience, slow moving stars.
5. **Woodland Flow:** Birds, wind, forest ambience.
6. **Mountain Hearth:** Fireplace sounds, cozy environment.

### Completing Focus Sessions Grants:
* XP
* Gold
* Pet Happiness
* Achievements
* Statistics

---

## 16. Analytics System

Advanced visual analytics suite:

* Productivity Heatmap (GitHub-style 365-day grid)
* Weekly Tasks Graph
* Monthly Progress Graph
* Focus Time Graph
* Boss Damage Graph
* Pet Progression Graph
* Streak History
* Team Contribution Graph
* Project Activity Graph

Analytics will be visually impressive, responsive, and modern.

---

## 17. Profile System

Profile contains:
* Avatar
* Pet
* Titles
* Achievements
* Trophies
* Statistics
* Settings
* Pet Memorial
* Completed Bosses
* Evolution History

---

## 18. Removed Features

**Remove:**
* Shop
* Inventory
* All related legacy systems

*Purpose:* Keep the product streamlined and focused on core productivity, companions, and team projects.

---

## 19. Achievement System

### Categories:
* Task Achievements
* Focus Achievements
* Boss Achievements
* Pet Achievements
* Project Achievements
* Team Achievements

### Examples:
* First Task
* 100 Tasks
* 100 Focus Sessions
* First Pet Evolution
* Boss Slayer
* Team Leader
* Project Founder

---

## 20. Friends System

* Every user receives a unique **7-digit NSN ID** (e.g., `4837291`).

### Workflow:
1. Search ID
2. Send Friend Request
3. Accept Request
4. Become Friends

### Capabilities:
Friends can:
* Chat
* Join Teams
* Join Projects
* Participate in Challenges

---

## 21. Team System

Users can create teams.

### Features:
* Team Name
* Team Logo
* Leader
* Members
* Roles
* Team Statistics
* Custom Roles

### Default Roles:
* Frontend
* Backend
* AI/ML
* UI/UX
* Research
* Presentation
* Custom

---

## 22. Project System

This is the second major pillar of NSN. Projects work similarly to living repositories.

### Project Types:
* Hackathon
* College
* School
* Personal
* Custom

### Project Contains:
* Members
* Roles
* Tasks
* Files
* Updates
* Meetings
* Progress
* Deadlines
* Documentation

---

## 23. Project Workflow

1. Leader creates project.
2. Leader invites team members.
3. Members accept invitation.
4. Leader assigns roles.
5. Leader creates tasks.
6. Members complete tasks.
7. Members submit proof.
8. Leader reviews proof.
9. Leader approves or rejects work.
10. Progress updates automatically.

---

## 24. Proof Submission System

1. Member clicks: **Mark Complete**.
2. Upload / Attach:
   * PDF
   * Image
   * Video
   * Audio
   * GitHub Link
   * Drive Link
   * Document Link
3. **Status States:**
   * Pending Review
   * Approved
   * Rejected
   * Changes Requested
4. **Reward Gating:** Only approved work grants rewards.

---

## 25. Team Communication & Meeting System

Built-in team communication and meeting management embedded directly within project spaces.

### Features:
* **Real-Time Team & Project Chat:** Instant WebSocket-powered messaging channels for squads and projects.
* **Media & File Sharing:** Drag-and-drop file sharing (images, screenshots, design files, PDFs, documents).
* **Meeting Notes & Agenda:** Shared collaborative markdown notes for sprint syncs and planning.
* **Attendance Tracking:** Automated sign-in records tracking active attendees during meetings.
* **Action Items:** One-click conversion of meeting action items directly into assigned project tasks.
* **Meeting & Chat History:** Searchable archives of past discussions, shared files, and recorded minutes.
* **External Meeting Links:** Optional one-click links for external Google Meet / Zoom sessions if teams want live calls.

---

## 26. Technical & Resume Goals

NSN is architected to demonstrate:
* Authentication & Authorization (JWT + RBAC)
* REST APIs
* WebSockets (Real-time events, notifications, chat)
* File Uploads (Proof submissions & media verification)
* Team Collaboration & Role Management
* Repository-style Project Management
* Visual Analytics & Heatmaps
* Rich Gamification Mechanics (Pet Tamagotchi engine, Boss combat loops)
* Custom Modern UI/UX
* Complex State Management
* Large Scale Full-Stack System Design

### Unified Platform Synthesis:
$$\text{Productivity App} + \text{Virtual Pet Game} + \text{RPG Progression} + \text{Team Collaboration} + \text{Project Management Tool}$$

All unified within one seamless ecosystem.
