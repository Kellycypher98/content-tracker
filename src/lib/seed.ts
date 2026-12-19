import type { EngagementSnapshot, Idea } from "./types";

/**
 * Seed data for the local MVP. The Blackshades figures are the real
 * first-reel check from 15 December 2026; the other cards are sample
 * pipeline items so the board is understandable on first run.
 */
export const seedIdeas: Idea[] = [
  {
    id: "blackshades",
    ownerId: "local-owner",
    title: "Blackshades: how remote-access trojans get caught",
    topic: "Malware defence",
    hook: "Someone could watch through your webcam. Here is how that malware gets caught.",
    status: "reviewed",
    createdAt: "2026-12-15T06:43:00+01:00",
    updatedAt: "2026-12-16T19:45:00+01:00",
  },
  {
    id: "sample-passkeys",
    ownerId: "local-owner",
    title: "Sample: how passkeys replace passwords",
    topic: "Authentication",
    hook: "Your next login has no password to steal.",
    status: "scripting",
    createdAt: "2026-12-19T09:00:00+01:00",
    updatedAt: "2026-12-19T09:00:00+01:00",
  },
  {
    id: "sample-phishing",
    ownerId: "local-owner",
    title: "Sample: spot a phishing login page in 10 seconds",
    topic: "Phishing",
    hook: "This login page looks real. One detail gives it away.",
    status: "idea",
    createdAt: "2026-12-19T09:05:00+01:00",
    updatedAt: "2026-12-19T09:05:00+01:00",
  },
];

export const seedSnapshots: EngagementSnapshot[] = [
  {
    id: "blackshades-day-1",
    postId: "blackshades",
    capturedAt: "2026-12-15T19:45:00+01:00",
    views: 227,
    likes: 3,
    saves: 3,
    comments: 0,
    nonFollowerViews: 218,
    avgWatchSeconds: 36,
  },
  {
    id: "blackshades-day-2",
    postId: "blackshades",
    capturedAt: "2026-12-16T19:45:00+01:00",
    views: 262,
    likes: 4,
    saves: 4,
    comments: 0,
    nonFollowerViews: null,
    avgWatchSeconds: null,
  },
];
