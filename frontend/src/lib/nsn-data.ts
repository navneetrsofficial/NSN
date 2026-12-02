// Demo data for NSN. Front-end only — no backend yet.

export type VerificationMode =
  | "first_quest"
  | "focus_session"
  | "boss_defeat"
  | "pet_care"
  | "proof_work";

export type Task = {
  id: string;
  title: string;
  done: boolean;
  rewardClaimed?: boolean;
  xp: number;
  gold: number;
  priority: "low" | "medium" | "high";
  due: string;
  tag: string;
  verificationMode?: VerificationMode;
  startedAt?: number | null;
  completedAt?: string | null;
  completedDate?: string | null;
  proofText?: string | null;
};

export type Member = {
  name: string;
  role: string;
  initials: string;
  nsnId: string;
};

export type ProofKind = "PDF" | "Image" | "Video" | "GitHub" | "Drive";

export type ProjectTask = {
  id: string;
  title: string;
  assignee: string;
  status: "todo" | "in_progress" | "in_review" | "changes" | "done";
  proof?: { kind: ProofKind; label: string; submitted: string };
  xp: number;
};

export type Project = {
  id: string;
  name: string;
  kind: string;
  about: string;
  progress: number;
  members: Member[];
  tasks: ProjectTask[];
};

export const user = {
  name: "Navneet Sharma",
  nsnId: "4857291",
  title: "New Challenger",
  level: 1,
  xp: 20,
  xpToNext: 100,
  gold: 250,
  gems: 12,
  streak: 0,
  totalTasks: 12,
  focusTime: "2h 15m",
  initials: "NS",
};

export const pet = {
  name: "Baby Dragon",
  species: "Dragon",
  level: 1,
  petXp: 20,
  petXpToNext: 100,
  health: 90,
  happiness: 60,
  hunger: 70,
  lastFed: "Today, 09:20",
};

export const evolutionPath = [
  { stage: "Lv. 1", label: "Baby" },
  { stage: "Lv. 10", label: "Young" },
  { stage: "Lv. 20", label: "Warrior" },
  { stage: "Lv. 30", label: "Ancient" },
  { stage: "Lv. 50", label: "Titan" },
  { stage: "Lv. 70", label: "Void" },
  { stage: "Lv. 100", label: "Mythic" },
];

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Complete your first verified quest",
    done: false,
    rewardClaimed: false,
    xp: 50,
    gold: 100,
    priority: "high",
    due: "Today",
    tag: "Onboarding",
    verificationMode: "first_quest",
  },
  {
    id: "t2",
    title: "Complete a focus session",
    done: false,
    rewardClaimed: false,
    xp: 75,
    gold: 150,
    priority: "medium",
    due: "Today",
    tag: "Focus",
    verificationMode: "focus_session",
  },
  {
    id: "t3",
    title: "Defeat Procrastination Hydra",
    done: false,
    rewardClaimed: false,
    xp: 100,
    gold: 200,
    priority: "high",
    due: "This week",
    tag: "Battle",
    verificationMode: "boss_defeat",
  },
  {
    id: "t4",
    title: "Write DBMS unit 3 notes",
    done: false,
    rewardClaimed: false,
    xp: 40,
    gold: 60,
    priority: "medium",
    due: "Today",
    tag: "Study",
    verificationMode: "proof_work",
  },
  {
    id: "t5",
    title: "Refactor auth service",
    done: false,
    rewardClaimed: false,
    xp: 90,
    gold: 120,
    priority: "high",
    due: "Today",
    tag: "Code",
    verificationMode: "proof_work",
  },
  {
    id: "t6",
    title: "Feed & care for your companion",
    done: false,
    rewardClaimed: false,
    xp: 35,
    gold: 50,
    priority: "low",
    due: "Today",
    tag: "Companion",
    verificationMode: "pet_care",
  },
];

export const achievements = [
  { name: "First Task", reward: "+50 XP", tone: "gold" },
  { name: "Focus Master", reward: "+200 XP", tone: "jade" },
  { name: "Pet Lover", reward: "+120 XP", tone: "ember" },
  { name: "Team Player", reward: "+120 XP", tone: "arcane" },
];

export const trophies = [
  { name: "Hydra Slayer", detail: "Defeated Procrastination Hydra" },
  { name: "7-Day Flame", detail: "Kept a 7 day streak" },
  { name: "Night Owl", detail: "10 focus sessions after midnight" },
];

export const boss = {
  name: "Procrastination Hydra",
  phase: "Phase 2/5",
  hp: 275,
  maxHp: 500,
  ability: "Distraction Wave",
  abilityDesc: "Randomly adds distractions to your screen.",
  reward: "+900 XP · +15 Gems",
  damage: [
    { name: "Navneet", amount: 68 },
    { name: "Rohan", amount: 54 },
    { name: "Diya", amount: 47 },
    { name: "Aarav", amount: 30 },
  ],
};

export const weeklyProgress = [
  { day: "Mon", xp: 40 },
  { day: "Tue", xp: 75 },
  { day: "Wed", xp: 30 },
  { day: "Thu", xp: 95 },
  { day: "Fri", xp: 60 },
  { day: "Sat", xp: 110 },
  { day: "Sun", xp: 45 },
];

export const focusByDay = [
  { day: "Mon", mins: 45 },
  { day: "Tue", mins: 90 },
  { day: "Wed", mins: 25 },
  { day: "Thu", mins: 120 },
  { day: "Fri", mins: 75 },
  { day: "Sat", mins: 135 },
  { day: "Sun", mins: 15 },
];

export const xpCurve = [
  { week: "W1", xp: 120 },
  { week: "W2", xp: 260 },
  { week: "W3", xp: 340 },
  { week: "W4", xp: 520 },
  { week: "W5", xp: 610 },
  { week: "W6", xp: 810 },
];

export const taskCompletion = [
  { name: "Completed", value: 78, fill: "var(--jade)" },
  { name: "Pending", value: 14, fill: "var(--gold)" },
  { name: "Overdue", value: 8, fill: "var(--ember)" },
];

export const friends = [
  { name: "Rohan", nsnId: "1029384", status: "online", title: "Backend Mage" },
  { name: "Diya", nsnId: "5567012", status: "focusing", title: "Frontend Bard" },
  { name: "Bharat", nsnId: "7781245", status: "offline", title: "UI/UX Ranger" },
  { name: "Shiveksha", nsnId: "3390117", status: "online", title: "Research Scholar" },
];

export const friendRequests = [
  { name: "Aarav", nsnId: "8812004" },
  { name: "Meher", nsnId: "4420981" },
];

export const teams = [
  {
    id: "sih",
    name: "SIH Team",
    purpose: "Hackathon",
    members: 5,
    projects: 3,
    role: "Leader",
  },
  {
    id: "pixloom",
    name: "PixLoom Studio",
    purpose: "Personal",
    members: 3,
    projects: 1,
    role: "Member",
  },
  {
    id: "campus",
    name: "Campus Skill Exchange",
    purpose: "College",
    members: 4,
    projects: 2,
    role: "Reviewer",
  },
];

export const projects: Project[] = [
  {
    id: "sih-hospital-flow",
    name: "SIH Hospital Flow",
    kind: "Hackathon",
    about:
      "Predictive hospital flow and resource optimisation using queueing models, HMIS and bed occupancy data.",
    progress: 60,
    members: [
      { name: "Navneet", role: "Leader", initials: "NS", nsnId: "4857291" },
      { name: "Rohan", role: "Backend", initials: "RO", nsnId: "1029384" },
      { name: "Diya", role: "Frontend", initials: "DI", nsnId: "5567012" },
      { name: "Bharat", role: "UI/UX", initials: "BH", nsnId: "7781245" },
      { name: "Shiveksha", role: "Research", initials: "SH", nsnId: "3390117" },
    ],
    tasks: [
      {
        id: "p1",
        title: "Design UI mockups for triage board",
        assignee: "Diya",
        status: "in_review",
        proof: { kind: "Image", label: "triage-board-v3.png", submitted: "6h ago" },
        xp: 120,
      },
      {
        id: "p2",
        title: "Bed occupancy prediction service",
        assignee: "Rohan",
        status: "in_progress",
        xp: 200,
      },
      {
        id: "p3",
        title: "Literature review on queue theory",
        assignee: "Shiveksha",
        status: "in_review",
        proof: { kind: "PDF", label: "queue-theory-review.pdf", submitted: "1d ago" },
        xp: 90,
      },
      {
        id: "p4",
        title: "Pitch deck v1",
        assignee: "Navneet",
        status: "changes",
        proof: { kind: "Drive", label: "drive.google.com/…/pitch-v1", submitted: "2d ago" },
        xp: 80,
      },
      {
        id: "p5",
        title: "Set up CI pipeline",
        assignee: "Rohan",
        status: "done",
        proof: { kind: "GitHub", label: "github.com/nsn/hospital-flow#42", submitted: "3d ago" },
        xp: 60,
      },
      { id: "p6", title: "Demo video script", assignee: "Bharat", status: "todo", xp: 50 },
    ],
  },
  {
    id: "pixloom",
    name: "PixLoom",
    kind: "Personal",
    about: "A small image-weaving toy: collage generator with gothic presets.",
    progress: 40,
    members: [
      { name: "Navneet", role: "Leader", initials: "NS", nsnId: "4857291" },
      { name: "Diya", role: "Frontend", initials: "DI", nsnId: "5567012" },
      { name: "Bharat", role: "UI/UX", initials: "BH", nsnId: "7781245" },
    ],
    tasks: [
      { id: "x1", title: "Preset engine", assignee: "Navneet", status: "in_progress", xp: 150 },
      {
        id: "x2",
        title: "Export pipeline",
        assignee: "Diya",
        status: "in_review",
        proof: { kind: "Video", label: "export-demo.mp4", submitted: "9h ago" },
        xp: 110,
      },
      { id: "x3", title: "Landing page", assignee: "Bharat", status: "todo", xp: 70 },
    ],
  },
  {
    id: "campus-skill-exchange",
    name: "Campus Skill Exchange",
    kind: "College",
    about: "Students trade skills instead of money. Verified sessions, reputation scores.",
    progress: 30,
    members: [
      { name: "Navneet", role: "Reviewer", initials: "NS", nsnId: "4857291" },
      { name: "Shiveksha", role: "Leader", initials: "SH", nsnId: "3390117" },
      { name: "Rohan", role: "Backend", initials: "RO", nsnId: "1029384" },
      { name: "Meher", role: "Outreach", initials: "ME", nsnId: "4420981" },
    ],
    tasks: [
      { id: "c1", title: "Reputation formula draft", assignee: "Shiveksha", status: "todo", xp: 90 },
      {
        id: "c2",
        title: "Session booking API",
        assignee: "Rohan",
        status: "in_review",
        proof: { kind: "GitHub", label: "github.com/nsn/skill-exchange#11", submitted: "4h ago" },
        xp: 140,
      },
    ],
  },
];

export const activity = [
  { who: "Diya", what: "completed task “Design UI mockups”", when: "6h ago" },
  { who: "Rohan", what: "joined the team", when: "4h ago" },
  { who: "Navneet", what: "approved proof for “Set up CI pipeline”", when: "3d ago" },
  { who: "Shiveksha", what: "requested changes on “Pitch deck v1”", when: "2d ago" },
];

export const chat = [
  { who: "Rohan", text: "Pushed the occupancy model, accuracy is at 0.87.", when: "10:12" },
  { who: "Diya", text: "Triage board mockups are up for review.", when: "10:40" },
  { who: "Navneet", text: "Reviewing now. Keep the gold accents subtle.", when: "10:44" },
];

export const petMemorial = [
  { name: "Ashwing", species: "Phoenix", lived: "Lv. 24 · 41 days", cause: "Left unfed 5 days" },
];

export const statusLabel: Record<ProjectTask["status"], string> = {
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  changes: "Changes requested",
  done: "Verified",
};
