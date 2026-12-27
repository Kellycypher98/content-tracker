"use client";

import { useEffect, useMemo, useState } from "react";
import type { EngagementSnapshot, Idea, IdeaStatus } from "../lib/types";
import { STATUSES, createIdea, moveIdea } from "../lib/pipeline";
import { seedIdeas, seedSnapshots } from "../lib/seed";
import {
  latestSnapshots,
  summariseSnapshot,
  weeklyReview,
} from "../lib/insights";

const STORAGE_KEY = "content-tracker-v1";
const THEME_KEY = "content-tracker-theme";

type Theme = "system" | "light" | "dark";

interface TrackerState {
  ideas: Idea[];
  snapshots: EngagementSnapshot[];
}

const fmt = (n: number) => n.toLocaleString("en-GB");

export default function Home() {
  const [ideas, setIdeas] = useState<Idea[]>(seedIdeas);
  const [snapshots, setSnapshots] =
    useState<EngagementSnapshot[]>(seedSnapshots);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [hook, setHook] = useState("");
  const [titleError, setTitleError] = useState("");
  const [postId, setPostId] = useState(seedIdeas[0].id);
  const [metrics, setMetrics] = useState({
    views: "",
    likes: "",
    saves: "",
    comments: "",
    nonFollowerViews: "",
  });
  const [metricsError, setMetricsError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<IdeaStatus | "all">("all");
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TrackerState;
        if (Array.isArray(parsed.ideas) && Array.isArray(parsed.snapshots)) {
          setIdeas(parsed.ideas);
          setSnapshots(parsed.snapshots);
          if (parsed.ideas[0]) setPostId(parsed.ideas[0].id);
        }
      }
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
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

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") {
      root.removeAttribute("data-theme");
      window.localStorage.removeItem(THEME_KEY);
    } else {
      root.setAttribute("data-theme", theme);
      window.localStorage.setItem(THEME_KEY, theme);
    }
  }, [theme]);

  const review = useMemo(() => weeklyReview(snapshots), [snapshots]);
  const latest = useMemo(() => latestSnapshots(snapshots), [snapshots]);
  const bestIdea = ideas.find((idea) => idea.id === review.bestPostId);

  const visibleIdeas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ideas.filter((idea) => {
      if (stageFilter !== "all" && idea.status !== stageFilter) return false;
      if (!q) return true;
      return [idea.title, idea.topic ?? "", idea.hook ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [ideas, query, stageFilter]);

  function addIdea(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setTitleError("Give the idea a title first.");
      return;
    }
    setTitleError("");
    const idea = createIdea({ title, topic, hook });
    setIdeas((current) => [idea, ...current]);
    setTitle("");
    setTopic("");
    setHook("");
    setNotice(`Added "${idea.title}" to Idea.`);
  }

  function addSnapshot(event: React.FormEvent) {
    event.preventDefault();
    const fields = ["views", "likes", "saves", "comments"] as const;
    const missing = fields.filter((f) => metrics[f] === "");
    if (missing.length > 0) {
      setMetricsError(
        `Enter ${missing.join(", ")} from the Instagram check. Use 0 if it showed none.`,
      );
      return;
    }
    const number = (value: string) => Math.max(0, Number(value) || 0);
    const views = number(metrics.views);
    const nonFollowerViews =
      metrics.nonFollowerViews === ""
        ? null
        : number(metrics.nonFollowerViews);
    if (nonFollowerViews !== null && nonFollowerViews > views) {
      setMetricsError(
        "Non-follower views cannot be higher than total views. Check the numbers.",
      );
      return;
    }
    setMetricsError("");
    const snapshot: EngagementSnapshot = {
      id: `snapshot-${Date.now()}`,
      postId,
      capturedAt: new Date().toISOString(),
      views,
      likes: number(metrics.likes),
      saves: number(metrics.saves),
      comments: number(metrics.comments),
      nonFollowerViews,
      avgWatchSeconds: null,
    };
    setSnapshots((current) => [...current, snapshot]);
    setMetrics({
      views: "",
      likes: "",
      saves: "",
      comments: "",
      nonFollowerViews: "",
    });
    const idea = ideas.find((i) => i.id === postId);
    setNotice(
      `Snapshot saved for "${idea?.title ?? "reel"}": ${fmt(views)} views.`,
    );
  }

  function resetDemo() {
    setIdeas(seedIdeas);
    setSnapshots(seedSnapshots);
    setPostId(seedIdeas[0].id);
    setQuery("");
    setStageFilter("all");
    setNotice("Demo data restored.");
  }

  return (
    <>
      <a className="skip-link" href="#pipeline">
        Skip to pipeline
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <p className="wordmark">Content Tracker</p>
          <div className="topbar-actions">
            <span className="mono-chip">local-first</span>
            <div
              className="theme-toggle"
              role="group"
              aria-label="Colour theme"
            >
              {(["system", "light", "dark"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={theme === t}
                  onClick={() => setTheme(t)}
                >
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main>
        <div className="intro">
          <h1>Pipeline and proof, on one page.</h1>
          <p>
            Every idea from hook to reviewed reel, with saves per 1,000 views
            deciding what earns a remake. Data stays in this browser.
          </p>
        </div>

        <section className="summary" aria-label="Weekly summary">
          <div className="summary-cell">
            <strong>{fmt(ideas.length)}</strong>
            <span>ideas in pipeline</span>
          </div>
          <div className="summary-cell">
            <strong>{fmt(review.totalViews)}</strong>
            <span>views, latest check per reel</span>
          </div>
          <div className="summary-cell">
            <strong>{fmt(review.totalSaves)}</strong>
            <span>saves, latest check per reel</span>
          </div>
          <div className="summary-cell">
            <strong>{fmt(review.remakeWorthy)}</strong>
            <span>remake-worthy</span>
          </div>
          <div className="summary-next">
            <span className="summary-next-label">Next action</span>
            <p>{review.nextAction}</p>
          </div>
        </section>

        <p className="notice" role="status" aria-live="polite">
          {notice}
        </p>

        <section aria-labelledby="pipeline-heading" id="pipeline">
          <div className="section-head">
            <div>
              <h2 id="pipeline-heading">Pipeline</h2>
              <p aria-live="polite">
                {visibleIdeas.length} of {ideas.length} ideas shown
              </p>
            </div>
            <button className="btn btn-quiet" type="button" onClick={resetDemo}>
              Reset demo data
            </button>
          </div>

          <div className="filters">
            <label className="search">
              <span className="visually-hidden">Search ideas</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, topic or hook"
              />
            </label>
            <div className="pills" role="group" aria-label="Filter by stage">
              <button
                type="button"
                aria-pressed={stageFilter === "all"}
                onClick={() => setStageFilter("all")}
              >
                All stages
              </button>
              {STATUSES.map((status) => (
                <button
                  key={status.id}
                  type="button"
                  aria-pressed={stageFilter === status.id}
                  onClick={() => setStageFilter(status.id)}
                >
                  {status.label}
                </button>
              ))}
            </div>
            {(query || stageFilter !== "all") && (
              <button
                className="btn btn-quiet"
                type="button"
                onClick={() => {
                  setQuery("");
                  setStageFilter("all");
                }}
              >
                Clear filters
              </button>
            )}
          </div>

          {visibleIdeas.length === 0 ? (
            <div className="empty">
              <p>No ideas match that search.</p>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setQuery("");
                  setStageFilter("all");
                }}
              >
                Show everything
              </button>
            </div>
          ) : (
            <div className="board">
              {STATUSES.map((status, stageIndex) => {
                const columnIdeas = visibleIdeas.filter(
                  (i) => i.status === status.id,
                );
                return (
                  <section
                    className="column"
                    key={status.id}
                    aria-label={`${status.label}, ${columnIdeas.length} ideas`}
                  >
                    <h3>
                      {status.label}
                      <span className="count">{columnIdeas.length}</span>
                    </h3>
                    {columnIdeas.length === 0 ? (
                      <p className="column-empty">Nothing here yet.</p>
                    ) : (
                      columnIdeas.map((idea) => (
                        <article className="card" key={idea.id}>
                          {idea.topic && (
                            <p className="mono-chip">{idea.topic}</p>
                          )}
                          <h4>{idea.title}</h4>
                          {idea.hook && <p className="hook">{idea.hook}</p>}
                          <div className="card-actions">
                            <button
                              type="button"
                              disabled={stageIndex === 0}
                              aria-label={`Move ${idea.title} back`}
                              onClick={() =>
                                setIdeas((c) => moveIdea(c, idea.id, -1))
                              }
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              disabled={stageIndex === STATUSES.length - 1}
                              aria-label={`Move ${idea.title} forward`}
                              onClick={() =>
                                setIdeas((c) => moveIdea(c, idea.id, 1))
                              }
                            >
                              Next
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </section>

        <div className="work-grid">
          <section className="panel" aria-labelledby="add-idea">
            <h2 id="add-idea">Add an idea</h2>
            <form onSubmit={addIdea} noValidate>
              <label>
                Title
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="How session hijacking works"
                  aria-invalid={titleError ? true : undefined}
                  aria-describedby={titleError ? "title-error" : undefined}
                />
              </label>
              {titleError && (
                <p className="error" id="title-error">
                  {titleError}
                </p>
              )}
              <label>
                Topic
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Web security"
                />
              </label>
              <label>
                Hook
                <input
                  value={hook}
                  onChange={(e) => setHook(e.target.value)}
                  placeholder="The first line that stops the scroll"
                />
              </label>
              <button className="btn btn-primary" type="submit">
                Add to pipeline
              </button>
            </form>
          </section>

          <section className="panel" aria-labelledby="log-engagement">
            <h2 id="log-engagement">Log engagement</h2>
            <form onSubmit={addSnapshot} noValidate>
              <label>
                Reel
                <select
                  value={postId}
                  onChange={(e) => setPostId(e.target.value)}
                >
                  {ideas.map((idea) => (
                    <option key={idea.id} value={idea.id}>
                      {idea.title}
                    </option>
                  ))}
                </select>
              </label>
              <div className="metric-grid">
                {(["views", "likes", "saves", "comments"] as const).map(
                  (field) => (
                    <label key={field}>
                      {field[0].toUpperCase() + field.slice(1)}
                      <input
                        inputMode="numeric"
                        min="0"
                        type="number"
                        value={metrics[field]}
                        aria-invalid={metricsError ? true : undefined}
                        aria-describedby={
                          metricsError ? "metrics-error" : undefined
                        }
                        onChange={(e) =>
                          setMetrics({ ...metrics, [field]: e.target.value })
                        }
                      />
                    </label>
                  ),
                )}
              </div>
              <label>
                Non-follower views, if shown
                <input
                  inputMode="numeric"
                  min="0"
                  type="number"
                  value={metrics.nonFollowerViews}
                  onChange={(e) =>
                    setMetrics({
                      ...metrics,
                      nonFollowerViews: e.target.value,
                    })
                  }
                  placeholder="Leave blank if Instagram did not show it"
                />
                <span className="hint">
                  Blank stays unknown, never counted as zero.
                </span>
              </label>
              {metricsError && (
                <p className="error" id="metrics-error">
                  {metricsError}
                </p>
              )}
              <button className="btn btn-primary" type="submit">
                Save snapshot
              </button>
            </form>
          </section>
        </div>

        <section className="panel" aria-labelledby="weekly-review">
          <div className="section-head">
            <div>
              <h2 id="weekly-review">Weekly review</h2>
              <p>
                Latest snapshot per reel only, so totals never double-count.
              </p>
            </div>
            {bestIdea && (
              <p className="best">
                Best signal <strong>{bestIdea.title}</strong>
              </p>
            )}
          </div>
          {latest.length === 0 ? (
            <div className="empty">
              <p>No engagement logged yet. Publish a reel, then log its first snapshot above.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Reel</th>
                    <th scope="col" className="num">Views</th>
                    <th scope="col" className="num">Saves / 1,000</th>
                    <th scope="col" className="num">Engagement</th>
                    <th scope="col" className="num">Non-follower</th>
                    <th scope="col">Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {latest.map((snapshot) => {
                    const summary = summariseSnapshot(snapshot);
                    const idea = ideas.find((i) => i.id === snapshot.postId);
                    return (
                      <tr key={snapshot.id}>
                        <th scope="row">{idea?.title ?? snapshot.postId}</th>
                        <td className="num">{fmt(snapshot.views)}</td>
                        <td className="num">
                          {summary.savesPerThousandViews.toFixed(1)}
                        </td>
                        <td className="num">
                          {summary.engagementRatePct.toFixed(1)}%
                        </td>
                        <td className="num">
                          {summary.nonFollowerSharePct === null
                            ? "not shown"
                            : `${summary.nonFollowerSharePct.toFixed(1)}%`}
                        </td>
                        <td>
                          <span
                            className={`verdict verdict-${summary.verdict}`}
                          >
                            <span className="dot" aria-hidden="true" />
                            {summary.verdict}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          Local-first MVP. The Supabase schema with Row Level Security in this
          repo is the production data model; auth and sync are not wired yet.
        </footer>
      </main>
    </>
  );
}
