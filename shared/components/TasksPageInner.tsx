"use client";

import { useState } from "react";
import type { Lesson } from "../lib/types";
import { LessonTasks } from "./LessonTasks";

export default function TasksPageInner({
  lessons,
  he,
  storagePrefix,
}: {
  lessons: Lesson[];
  he?: boolean;
  storagePrefix?: string;
}) {
  const source = lessons;
  const [active, setActive] = useState<string>(source[0]?.slug ?? "");
  const lesson = source.find((l) => l.slug === active) ?? source[0];
  if (!lesson) return null;

  return (
    <div className="wrap">
      <div className="task-tabs" role="tablist" aria-label="Lessons">
        {source.map((l) => (
          <button
            key={l.slug}
            type="button"
            role="tab"
            aria-selected={l.slug === active}
            className={`task-tab${l.slug === active ? " active" : ""}`}
            onClick={() => setActive(l.slug)}
          >
            {he ? `שיעור ${l.num}` : `Lesson ${l.num}`} · {l.title.split(":")[0]}
          </button>
        ))}
      </div>
      <div className="panel">
        <div className="task-group-head">
          <h2>
            {he ? `שיעור ${lesson.num}` : `Lesson ${lesson.num}`}: {lesson.title}
          </h2>
        </div>
        <p className="muted-note">{lesson.summary}</p>
        <LessonTasks lesson={lesson} he={he} storagePrefix={storagePrefix} />
      </div>
    </div>
  );
}
