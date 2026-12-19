import { test } from "node:test";
import assert from "node:assert/strict";
import { createIdea, moveIdea, pipelineCounts } from "./pipeline";
import { seedIdeas } from "./seed";

test("moving an idea advances one pipeline stage", () => {
  const moved = moveIdea(seedIdeas, "sample-phishing", 1, "2026-12-19T12:00:00Z");
  assert.equal(moved.find((i) => i.id === "sample-phishing")?.status, "scripting");
});

test("moving past the last stage stays at reviewed", () => {
  const moved = moveIdea(seedIdeas, "blackshades", 1);
  assert.equal(moved.find((i) => i.id === "blackshades")?.status, "reviewed");
});

test("pipeline counts cover every stage", () => {
  const counts = pipelineCounts(seedIdeas);
  assert.equal(counts.reviewed, 1);
  assert.equal(counts.scripting, 1);
  assert.equal(counts.idea, 1);
  assert.equal(counts.published, 0);
});

test("creating an idea trims input and starts at idea", () => {
  const idea = createIdea({ title: "  MFA fatigue  ", topic: " Authentication " });
  assert.equal(idea.title, "MFA fatigue");
  assert.equal(idea.topic, "Authentication");
  assert.equal(idea.status, "idea");
});
