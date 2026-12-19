import type { Idea, IdeaStatus } from "./types";

export const STATUSES: { id: IdeaStatus; label: string }[] = [
  { id: "idea", label: "Idea" },
  { id: "scripting", label: "Scripting" },
  { id: "ready", label: "Ready" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
  { id: "reviewed", label: "Reviewed" },
];

export function moveIdea(
  ideas: Idea[],
  id: string,
  direction: -1 | 1,
  now = new Date().toISOString(),
): Idea[] {
  return ideas.map((idea) => {
    if (idea.id !== id) return idea;
    const index = STATUSES.findIndex((s) => s.id === idea.status);
    const next = STATUSES[Math.min(STATUSES.length - 1, Math.max(0, index + direction))];
    return { ...idea, status: next.id, updatedAt: now };
  });
}

export function pipelineCounts(ideas: Idea[]): Record<IdeaStatus, number> {
  const counts = Object.fromEntries(STATUSES.map((s) => [s.id, 0])) as Record<
    IdeaStatus,
    number
  >;
  for (const idea of ideas) counts[idea.status] += 1;
  return counts;
}

export function createIdea(input: {
  title: string;
  topic?: string;
  hook?: string;
}): Idea {
  const now = new Date().toISOString();
  return {
    id: `idea-${Date.now()}`,
    ownerId: "local-owner",
    title: input.title.trim(),
    topic: input.topic?.trim() || null,
    hook: input.hook?.trim() || null,
    status: "idea",
    createdAt: now,
    updatedAt: now,
  };
}
