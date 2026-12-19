import { test } from "node:test";
import assert from "node:assert/strict";
import {
  summariseSnapshot,
  compareSnapshots,
  weeklyReview,
} from "./insights";
import type { EngagementSnapshot } from "./types";

// Real first reel, Blackshades, checked 15 and 16 December 2026.
const day1: EngagementSnapshot = {
  id: "s1", postId: "blackshades", capturedAt: "2026-12-15T19:45:00+01:00",
  views: 227, likes: 3, saves: 3, comments: 0, nonFollowerViews: 218, avgWatchSeconds: 36,
};
const day2: EngagementSnapshot = {
  ...day1, id: "s2", capturedAt: "2026-12-16T19:45:00+01:00",
  views: 262, likes: 4, saves: 4, nonFollowerViews: null, avgWatchSeconds: null,
};

test("Blackshades day 1 reads as remake-worthy", () => {
  const s = summariseSnapshot(day1);
  assert.equal(s.savesPerThousandViews, 13.2);
  assert.equal(s.nonFollowerSharePct, 96);
  assert.equal(s.engagementRatePct, 2.6);
  assert.equal(s.verdict, "remake-worthy");
});

test("growth between checks", () => {
  assert.deepEqual(compareSnapshots(day1, day2), {
    viewsDelta: 35, likesDelta: 1, savesDelta: 1, viewsGrowthPct: 15.4,
  });
});

test("unknown follower split is not treated as zero", () => {
  const s = summariseSnapshot(day2);
  assert.equal(s.nonFollowerSharePct, null);
  assert.equal(s.verdict, "remake-worthy");
});

test("zero views does not divide by zero", () => {
  const s = summariseSnapshot({ ...day1, views: 0, nonFollowerViews: 0 });
  assert.equal(s.engagementRatePct, 0);
  assert.equal(s.verdict, "flat");
});

test("weekly review uses only the latest snapshot per post", () => {
  const review = weeklyReview([day1, day2]);
  assert.equal(review.postsReviewed, 1);
  assert.equal(review.totalViews, 262);
  assert.equal(review.totalSaves, 4);
  assert.equal(review.bestPostId, "blackshades");
});
