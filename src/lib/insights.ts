import type { EngagementSnapshot } from "./types";
import { savesPerThousandViews } from "./types";

export interface SnapshotSummary {
  engagementRatePct: number;
  savesPerThousandViews: number;
  nonFollowerSharePct: number | null;
  verdict: "remake-worthy" | "promising" | "flat";
}

const pct = (part: number, whole: number): number =>
  whole === 0 ? 0 : Math.round((part / whole) * 1000) / 10;

/**
 * One-line read on a reel. Saves are the strongest signal: a save means
 * someone wants the explainer again. High non-follower share means the
 * hook travelled. When the follower split was not captured, the verdict
 * rests on saves alone rather than treating unknown as zero.
 */
export function summariseSnapshot(s: EngagementSnapshot): SnapshotSummary {
  const savesPerThousand = savesPerThousandViews(s);
  const nonFollowerSharePct =
    s.nonFollowerViews === null ? null : pct(s.nonFollowerViews, s.views);
  const travelled = nonFollowerSharePct !== null && nonFollowerSharePct >= 80;
  const verdict =
    savesPerThousand >= 10 && (travelled || nonFollowerSharePct === null)
      ? "remake-worthy"
      : savesPerThousand >= 5 || travelled
        ? "promising"
        : "flat";
  return {
    engagementRatePct: pct(s.likes + s.saves + s.comments, s.views),
    savesPerThousandViews: savesPerThousand,
    nonFollowerSharePct,
    verdict,
  };
}

export interface SnapshotGrowth {
  viewsDelta: number;
  likesDelta: number;
  savesDelta: number;
  viewsGrowthPct: number;
}

export function compareSnapshots(
  earlier: EngagementSnapshot,
  later: EngagementSnapshot,
): SnapshotGrowth {
  return {
    viewsDelta: later.views - earlier.views,
    likesDelta: later.likes - earlier.likes,
    savesDelta: later.saves - earlier.saves,
    viewsGrowthPct: pct(later.views - earlier.views, earlier.views),
  };
}

/** Latest snapshot per post, so totals never double-count a reel. */
export function latestSnapshots(
  snapshots: EngagementSnapshot[],
): EngagementSnapshot[] {
  const byPost = new Map<string, EngagementSnapshot>();
  for (const s of snapshots) {
    const current = byPost.get(s.postId);
    if (!current || s.capturedAt > current.capturedAt) byPost.set(s.postId, s);
  }
  return [...byPost.values()];
}

export interface WeeklyReview {
  postsReviewed: number;
  totalViews: number;
  totalSaves: number;
  remakeWorthy: number;
  bestPostId: string | null;
  nextAction: string;
}

export function weeklyReview(snapshots: EngagementSnapshot[]): WeeklyReview {
  const latest = latestSnapshots(snapshots);
  const ranked = [...latest].sort(
    (a, b) => savesPerThousandViews(b) - savesPerThousandViews(a),
  );
  const best = ranked[0] ?? null;
  const remakeWorthy = latest.filter(
    (s) => summariseSnapshot(s).verdict === "remake-worthy",
  ).length;
  return {
    postsReviewed: latest.length,
    totalViews: latest.reduce((sum, s) => sum + s.views, 0),
    totalSaves: latest.reduce((sum, s) => sum + s.saves, 0),
    remakeWorthy,
    bestPostId: best?.postId ?? null,
    nextAction: best
      ? remakeWorthy > 0
        ? "Remake the strongest topic with a sharper hook, then log a fresh snapshot after 24 hours."
        : "Keep the topic, test a stronger first-three-seconds hook, and compare saves per 1,000 views."
      : "Publish one reel and log its first engagement snapshot.",
  };
}
