export type Participant = {
  id: string;
  name: string;
  initials: string;
  role: string;
  muted: boolean;
  camera: boolean;
  speaking?: boolean;
};

export type Room = {
  id: string;
  name: string;
  subject: string;
  topic: string;
  host: string;
  members: number;
  capacity: number;
  status: "live" | "scheduled" | "idle";
  focusScore: number;
  tags: string[];
  startsIn?: string;
};

export const currentUser = {
  name: "Zeenat Ara",
  initials: "ZA",
  handle: "@zeenat",
  major: "Electronics & Communication Engineering",
  year: "3rd year",
  university: "Jadavpur University",
  streak: 12,
  focusHours: 46.5,
};

export const rooms: Room[] = [
  {
    id: "dsa-grind",
    name: "DSA Grind Night",
    subject: "Computer Science",
    topic: "Graphs & shortest paths",
    host: "Arnav M.",
    members: 6,
    capacity: 8,
    status: "live",
    focusScore: 87,
    tags: ["Coding", "Interview prep"],
  },
  {
    id: "signals-lab",
    name: "Signals & Systems Lab",
    subject: "Electronics",
    topic: "Fourier transforms worksheet",
    host: "Priya K.",
    members: 4,
    capacity: 6,
    status: "live",
    focusScore: 92,
    tags: ["Problem sets", "Whiteboard"],
  },
  {
    id: "organic-chem",
    name: "Organic Chemistry Review",
    subject: "Chemistry",
    topic: "Reaction mechanisms",
    host: "Devansh R.",
    members: 3,
    capacity: 10,
    status: "scheduled",
    focusScore: 78,
    tags: ["Exam prep"],
    startsIn: "in 45 min",
  },
  {
    id: "thesis-cowork",
    name: "Thesis Co-working",
    subject: "Open study",
    topic: "Silent pomodoro, cameras on",
    host: "Meera S.",
    members: 9,
    capacity: 12,
    status: "live",
    focusScore: 95,
    tags: ["Pomodoro", "Quiet"],
  },
  {
    id: "linear-algebra",
    name: "Linear Algebra Doubts",
    subject: "Mathematics",
    topic: "Eigenvalues & diagonalisation",
    host: "Rahul T.",
    members: 0,
    capacity: 8,
    status: "idle",
    focusScore: 71,
    tags: ["Doubt clearing"],
  },
  {
    id: "ml-paper-club",
    name: "ML Paper Club",
    subject: "Computer Science",
    topic: "Attention is all you need",
    host: "Ananya B.",
    members: 5,
    capacity: 15,
    status: "scheduled",
    focusScore: 83,
    tags: ["Reading group"],
    startsIn: "tomorrow, 18:00",
  },
];

export const participants: Participant[] = [
  { id: "p1", name: "Zeenat Ara", initials: "ZA", role: "You", muted: false, camera: true },
  {
    id: "p2",
    name: "Arnav Mehta",
    initials: "AM",
    role: "Host",
    muted: false,
    camera: true,
    speaking: true,
  },
  { id: "p3", name: "Priya Kapoor", initials: "PK", role: "Member", muted: true, camera: true },
  { id: "p4", name: "Devansh Roy", initials: "DR", role: "Member", muted: false, camera: false },
  { id: "p5", name: "Meera Shah", initials: "MS", role: "Member", muted: true, camera: true },
  { id: "p6", name: "Rahul Tiwari", initials: "RT", role: "Member", muted: true, camera: false },
];

export const chatMessages = [
  { id: "c1", author: "Arnav Mehta", time: "19:02", text: "Starting with Dijkstra, then A*." },
  { id: "c2", author: "Priya Kapoor", time: "19:04", text: "Can we redo the relaxation step?" },
  { id: "c3", author: "You", time: "19:05", text: "Pasting my code in the pad now." },
  {
    id: "c4",
    author: "Meera Shah",
    time: "19:11",
    text: "Heap-based version is way faster on the dense graph.",
  },
];

export const aiSummary = {
  headline: "Graph algorithms — 1h 42m session",
  bullets: [
    "Covered Dijkstra with a binary heap, including the relaxation invariant.",
    "Compared A* heuristics; admissibility was the main sticking point.",
    "Worked through 4 practice problems, 3 solved fully.",
  ],
  actions: [
    "Zeenat: re-implement Dijkstra without a priority queue for intuition.",
    "Priya: revisit negative-weight edges and Bellman-Ford.",
    "Group: bring one hard graph problem to Thursday's room.",
  ],
};

export const schedule = [
  {
    id: "s1",
    title: "Signals & Systems Lab",
    day: "Today",
    time: "19:00 — 20:30",
    with: "Priya, Devansh",
    type: "Study room",
  },
  {
    id: "s2",
    title: "DSA Grind Night",
    day: "Today",
    time: "21:00 — 23:00",
    with: "Arnav +5",
    type: "Study room",
  },
  {
    id: "s3",
    title: "Solo deep work",
    day: "Tomorrow",
    time: "07:30 — 09:00",
    with: "Just you",
    type: "Focus block",
  },
  {
    id: "s4",
    title: "ML Paper Club",
    day: "Tomorrow",
    time: "18:00 — 19:30",
    with: "Ananya +8",
    type: "Reading group",
  },
  {
    id: "s5",
    title: "Organic Chem Review",
    day: "Saturday",
    time: "11:00 — 13:00",
    with: "Devansh +2",
    type: "Exam prep",
  },
];

export const focusTrend = [
  { day: "Mon", hours: 2.4, focus: 72 },
  { day: "Tue", hours: 3.8, focus: 81 },
  { day: "Wed", hours: 1.6, focus: 64 },
  { day: "Thu", hours: 4.2, focus: 88 },
  { day: "Fri", hours: 3.1, focus: 79 },
  { day: "Sat", hours: 5.4, focus: 93 },
  { day: "Sun", hours: 2.9, focus: 85 },
];

export const subjectSplit = [
  { subject: "Algorithms", hours: 14 },
  { subject: "Signals", hours: 9 },
  { subject: "Maths", hours: 7 },
  { subject: "Chemistry", hours: 5 },
  { subject: "Reading", hours: 3 },
];

export const goals = [
  { id: "g1", label: "20 focus hours this week", value: 14.6, target: 20, unit: "h" },
  { id: "g2", label: "Finish graph problem set", value: 7, target: 10, unit: " problems" },
  { id: "g3", label: "Fourier revision", value: 3, target: 4, unit: " chapters" },
];

export const studyBuddies = [
  { id: "b1", name: "Arnav Mehta", initials: "AM", subject: "Algorithms", match: 96 },
  { id: "b2", name: "Priya Kapoor", initials: "PK", subject: "Signals", match: 91 },
  { id: "b3", name: "Ananya Bose", initials: "AB", subject: "Machine Learning", match: 88 },
  { id: "b4", name: "Devansh Roy", initials: "DR", subject: "Chemistry", match: 74 },
];
