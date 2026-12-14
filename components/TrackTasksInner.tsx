"use client";

import { useState } from "react";
import { LessonTasks } from "@/components/copilot/LessonTasks";
import type { TaskTrack } from "@/lib/k8s-tasks";

/**
 * Course Tasks page for markdown-driven courses (Kubernetes Labs): one tab
 * per task track, each rendering its tasks with checkboxes and progress
 * stored in the browser - the same experience as the Copilot course tasks.
 * Tracks are parsed server-side and passed in as props.
 */
export function TrackTasksInner({
  tracks,
  storagePrefix = "k8s-tasks",
}: {
  tracks: TaskTrack[];
  storagePrefix?: string;
}) {
  const [active, setActive] = useState<string>(tracks[0]?.slug ?? "");

  if (tracks.length === 0) return null;
  const track = tracks.find((t) => t.slug === active) ?? tracks[0];

  return (
    <div className="wrap">
      <div className="task-tabs" role="tablist" aria-label="Task tracks">
        {tracks.map((t) => (
          <button
            key={t.slug}
            type="button"
            role="tab"
            aria-selected={t.slug === active}
            className={`task-tab${t.slug === active ? " active" : ""}`}
            onClick={() => setActive(t.slug)}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div className="panel">
        <div className="task-group-head">
          <h2>{track.title}</h2>
        </div>
        {track.summary && <p className="muted-note">{track.summary}</p>}
        <LessonTasks
          lesson={{ slug: track.slug, tasks: track.tasks }}
          storagePrefix={`${storagePrefix}:track-page`}
        />
      </div>
    </div>
  );
}