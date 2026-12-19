"use client";

import { useEffect, useMemo, useState } from "react";
import type { EngagementSnapshot, Idea } from "../lib/types";
import { STATUSES, createIdea, moveIdea } from "../lib/pipeline";
import { seedIdeas, seedSnapshots } from "../lib/seed";
import {
  latestSnapshots,
  summariseSnapshot,
  weeklyReview,
} from "../lib/insights";

const STORAGE_KEY = "content-tracker-v1";

interface TrackerState {
  ideas: Idea[];
  snapshots: EngagementSnapshot[];
}

export default function Home() {
  const [ideas, setIdeas] = useState<Idea[]>(seedIdeas);
  const [snapshots, setSnapshots] =
    useState<EngagementSnapshot[]>(seedSnapshots);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [hook, setHook] = useState("");
  const [postId, setPostId] = useState(seedIdeas[0].id);
  const [metrics, setMetrics] = useState({
    views: "",
    likes: "",
    saves: "",
    comments: "",
    nonFollowerViews: "",
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as TrackerState;
      if (Array.isArray(parsed.ideas) && Array.isArray(parsed.snapshots)) {
        setIdeas(parsed.ideas);
        setSnapshots(parsed.snapshots);
        if (parsed.ideas[0]) setPostId(parsed.ideas[0].id);
      }
    } catch {
      // Corrupt local data should never block the tracker; seed data stays.
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ideas, snapshots } satisfies TrackerState),
    );
  }, [ideas, snapshots]);

  const review = useMemo(() => weeklyReview(snapshots), [snapshots]);
  const latest = useMemo(() => latestSnapshots(snapshots), [snapshots]);
  const bestIdea = ideas.find((idea) => idea.id === review.bestPostId);

  function addIdea(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setIdeas((current) => [createIdea({ title, topic, hook }), ...current]);
    setTitle("");
    setTopic("");
    setHook("");
  }

  function addSnapshot(event: React.FormEvent) {
    event.preventDefault();
    const number = (value: string) => Math.max(0, Number(value) || 0);
    const snapshot: EngagementSnapshot = {
      id: `snapshot-${Date.now()}`,
      postId,
      capturedAt: new Date().toISOString(),
      views: number(metrics.views),
      likes: number(metrics.likes),
      saves: number(metrics.saves),
      comments: number(metrics.comments),
      nonFollowerViews:
        metrics.nonFollowerViews === ""
          ? null
          : number(metrics.nonFollowerViews),
      avgWatchSeconds: null,
    };
    setSnapshots((current) => [...current, snapshot]);
    setMetrics({ views: "", likes: "", saves: "", comments: "", nonFollowerViews: "" });
  }

  function resetDemo() {
    setIdeas(seedIdeas);
    setSnapshots(seedSnapshots);
    setPostId(seedIdeas[0].id);
  }

  return (
    <main>
      <header className="hero">
        <h1>Content Tracker</h1>
        <p className="lede">
          One place for the daily pipeline: idea, hook, script, post, then an
          honest read on whether the reel earned a remake.
        </p>
        <div className="stats" aria-label="Tracker summary">
          <div><strong>{ideas.length}</strong><span>ideas in pipeline</span></div>
          <div><strong>{review.totalViews}</strong><span>views, latest checks</span></div>
          <div><strong>{review.totalSaves}</strong><span>saves, latest checks</span></div>
          <div><strong>{review.remakeWorthy}</strong><span>remake-worthy</span></div>
        </div>
      </header>

      <section className="panel" aria-labelledby="add-idea">
        <h2 id="add-idea">Add an idea</h2>
        <form className="form-grid" onSubmit={addIdea}>
          <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="How session hijacking works" required /></label>
          <label>Topic<input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Web security" /></label>
          <label className="wide">Hook<input value={hook} onChange={(e) => setHook(e.target.value)} placeholder="The first line that stops the scroll" /></label>
          <button type="submit">Add to pipeline</button>
        </form>
      </section>

      <section aria-labelledby="pipeline">
        <div className="section-heading">
          <h2 id="pipeline">Pipeline</h2>
          <button className="ghost" type="button" onClick={resetDemo}>Reset demo data</button>
        </div>
        <div className="board">
          {STATUSES.map((status) => (
            <div className="column" key={status.id}>
              <h3>{status.label} <span>{ideas.filter((i) => i.status === status.id).length}</span></h3>
              {ideas.filter((i) => i.status === status.id).map((idea) => (
                <article className="card" key={idea.id}>
                  {idea.topic && <p className="topic">{idea.topic}</p>}
                  <h4>{idea.title}</h4>
                  {idea.hook && <p>{idea.hook}</p>}
                  <div className="card-actions">
                    <button type="button" aria-label={`Move ${idea.title} back`} onClick={() => setIdeas((c) => moveIdea(c, idea.id, -1))}>Back</button>
                    <button type="button" aria-label={`Move ${idea.title} forward`} onClick={() => setIdeas((c) => moveIdea(c, idea.id, 1))}>Next</button>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </section>

      <div className="two-col">
        <section className="panel" aria-labelledby="log-engagement">
          <h2 id="log-engagement">Log engagement</h2>
          <form className="form-grid" onSubmit={addSnapshot}>
            <label className="wide">Reel
              <select value={postId} onChange={(e) => setPostId(e.target.value)}>
                {ideas.map((idea) => <option key={idea.id} value={idea.id}>{idea.title}</option>)}
              </select>
            </label>
            {(["views", "likes", "saves", "comments"] as const).map((field) => (
              <label key={field}>{field[0].toUpperCase() + field.slice(1)}
                <input inputMode="numeric" min="0" type="number" value={metrics[field]} onChange={(e) => setMetrics({ ...metrics, [field]: e.target.value })} required />
              </label>
            ))}
            <label className="wide">Non-follower views, if shown
              <input inputMode="numeric" min="0" type="number" value={metrics.nonFollowerViews} onChange={(e) => setMetrics({ ...metrics, nonFollowerViews: e.target.value })} placeholder="Leave blank if Instagram did not show it" />
            </label>
            <button type="submit">Save snapshot</button>
          </form>
        </section>

        <section className="panel" aria-labelledby="weekly-review">
          <h2 id="weekly-review">Weekly review</h2>
          <p><strong>Best signal:</strong> {bestIdea?.title ?? "No reel logged yet"}</p>
          <p>{review.nextAction}</p>
          <ul className="snapshot-list">
            {latest.map((snapshot) => {
              const summary = summariseSnapshot(snapshot);
              const idea = ideas.find((i) => i.id === snapshot.postId);
              return (
                <li key={snapshot.id}>
                  <strong>{idea?.title ?? snapshot.postId}</strong>
                  <span>{snapshot.views} views · {summary.savesPerThousandViews} saves per 1,000 · {summary.engagementRatePct}% engagement</span>
                  <span className="verdict">{summary.verdict}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <footer>
        Local-first MVP. Data stays in this browser; the Supabase schema with
        Row Level Security in this repo is the production data model.
      </footer>
    </main>
  );
}
