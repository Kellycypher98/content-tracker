export type IdeaStatus =
  | "idea" | "scripting" | "ready" | "scheduled" | "published" | "reviewed";

export interface Idea {
  id: string; ownerId: string; title: string;
  topic: string | null; hook: string | null; status: IdeaStatus;
  createdAt: string; updatedAt: string;
}

export interface EngagementSnapshot {
  id: string; postId: string; capturedAt: string;
  views: number; likes: number; saves: number; comments: number;
  /** Null when Instagram did not show the follower split at capture time. */
  nonFollowerViews: number | null;
  avgWatchSeconds: number | null;
}

/** Saves per 1,000 views: the signal that a reel is worth remaking. */
export function savesPerThousandViews(s: EngagementSnapshot): number {
  if (s.views === 0) return 0;
  return Math.round((s.saves / s.views) * 1000 * 10) / 10;
}
