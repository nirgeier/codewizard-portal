"use client";

import { useEffect, useState } from "react";
import { MarkdownBlock } from "@cw/shared/components/MarkdownBlock";
import type { TaskTrack } from "@/lib/tasks";

export default function TasksBrowser({ tracks }: { tracks: TaskTrack[] }) {
  const [active, setActive] = useState(tracks[0]?.slug ?? "");
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<string | null>(null);

  const track = tracks.find((t) => t.slug === active) ?? tracks[0];
  const key = `k8s-tasks:${track?.slug ?? "none"}:done`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      setDone(raw ? JSON.parse(raw) : {});
    } catch {
      setDone({});
    }
  }, [key]);

  if (!track) return null;

  const toggleDone = (id: string) =>
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });

  const reset = () => {
    setDone({});
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  };

  const doneCount = track.tasks.filter((t) => done[t.id]).length;

  return (
    <>
      <div className="task-tabs" role="tablist" aria-label="Task tracks">
        {tracks.map((t) => (
          <button
            key={t.slug}
            type="button"
            role="tab"
            aria-selected={t.slug === track.slug}
            className={`task-tab${t.slug === track.slug ? " active" : ""}`}
            onClick={() => {
              setActive(t.slug);
              setOpen(null);
            }}
          >
            {t.title.replace(/^Kubernetes\s+/, "").replace(/\s+Tasks$/, "")}
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="task-group-head">
          <h2>{track.title}</h2>
        </div>
        <p className="muted-note">{track.summary}</p>
        <div className="tasks-toolbar">
          <span className="tasks-count">
            {doneCount} / {track.tasks.length} tasks completed
          </span>
          <button type="button" className="reset-btn" onClick={reset}>
            Reset progress
          </button>
        </div>

        {track.tasks.map((task, i) => (
          <div key={task.id} className={`task-item${done[task.id] ? " is-done" : ""}`}>
            <div className="task-row-wrap">
              <div className="task-check-wrap">
                <input
                  className="task-check"
                  type="checkbox"
                  checked={!!done[task.id]}
                  onChange={() => toggleDone(task.id)}
                  aria-label={`Mark "${task.title}" as done`}
                />
              </div>
              <button
                type="button"
                className="task-toggle"
                aria-expanded={open === task.id}
                onClick={() => setOpen((prev) => (prev === task.id ? null : task.id))}
              >
                <span className="task-title">
                  <span className="task-num">{String(i + 1).padStart(2, "0")}.</span> {task.title}
                </span>
                <span className="task-chevron" aria-hidden="true">
                  ⌄
                </span>
              </button>
            </div>
            <div className="task-body" hidden={open !== task.id}>
              <div className="task-body-inner">
                <MarkdownBlock>{task.description}</MarkdownBlock>
                {task.solution ? (
                  <details className="task-solution">
                    <summary>Suggested solution</summary>
                    <div className="task-solution-body">
                      <MarkdownBlock>{task.solution}</MarkdownBlock>
                    </div>
                  </details>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
