"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/copilot-course";
import { InlineCode } from "@/components/copilot/InlineCode";
import { SolutionBody } from "@/components/copilot/SolutionBody";

interface Props {
  /** Only slug + tasks are used, so task tracks can reuse this component. */
  lesson: { slug: string; tasks: Task[] };
  storagePrefix?: string;
  he?: boolean;
}

const EN_LABELS = {
  completed: "tasks completed",
  reset: "Reset progress",
  description: "Task description",
  steps: "Steps",
  outcome: "Outcome",
  solution: "Suggested solution",
  scenario: "Scenario",
  explanation: "Explanation",
  prerequisites: "Prerequisites",
  hint: "Hint",
};
const HE_LABELS = {
  completed: "משימות הושלמו",
  reset: "איפוס ההתקדמות",
  description: "תיאור המשימה",
  steps: "שלבים לביצוע",
  outcome: "תוצר מבוקש (Outcome)",
  solution: "פתרון מוצע",
  scenario: "תרחיש",
  explanation: "הסבר",
  prerequisites: "דרישות מוקדמות",
  hint: "רמז",
};

export function LessonTasks({ lesson, storagePrefix, he }: Props) {
  const L = he ? HE_LABELS : EN_LABELS;
  const key = `${storagePrefix ?? "copilot-course"}:done:${lesson.slug}`;
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setDone(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, [key]);

  const toggleDone = (id: string) => {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const toggleOpen = (id: string) =>
    setOpen((prev) => (prev === id ? null : id));

  const reset = () => {
    setDone({});
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  };

  const doneCount = lesson.tasks.filter((t) => done[t.id]).length;

  return (
    <div>
      <div className="tasks-toolbar">
        <p className="tasks-progress">
          <span className="tasks-count">
            {doneCount}/{lesson.tasks.length} {L.completed}
          </span>
        </p>
        <button type="button" className="reset-btn" onClick={reset}>
          {L.reset}
        </button>
      </div>
      <ul className="tasks-list" style={{ listStyle: "none", padding: 0 }}>
        {lesson.tasks.map((t, i) => (
          <li
            className={`task-item${done[t.id] ? " is-done" : ""}`}
            key={t.id}
          >
            <div className="task-row-wrap">
              <span className="task-check-wrap">
                <input
                  type="checkbox"
                  className="task-check"
                  checked={!!done[t.id]}
                  onChange={() => toggleDone(t.id)}
                  aria-label={`Mark "${t.title}" as done`}
                />
              </span>
              <button
                type="button"
                className="task-toggle"
                aria-expanded={open === t.id}
                onClick={() => toggleOpen(t.id)}
              >
                <span className="task-title">
                  <span className="task-num">{i + 1}.</span>
                  <InlineCode text={t.title} />
                </span>
                <span className="task-chevron" aria-hidden="true">
                  ⌄
                </span>
              </button>
            </div>
            <div className="task-body" hidden={open !== t.id}>
              <div className="task-body-inner">
                {t.description && (
                  <div className="task-field">
                    <div className="task-label">{L.description}</div>
                    <p className="task-desc">
                      <InlineCode text={t.description} />
                    </p>
                  </div>
                )}
                {t.scenario && t.scenario.length > 0 && (
                  <div className="task-field">
                    <div className="task-label">{L.scenario}</div>
                    <ul className="task-steps">
                      {t.scenario.map((s, j) => (
                        <li key={j}>
                          <InlineCode text={s} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {t.explanation && t.explanation.length > 0 && (
                  <div className="task-field">
                    <div className="task-label">{L.explanation}</div>
                    <ul className="task-steps">
                      {t.explanation.map((s, j) => (
                        <li key={j}>
                          <InlineCode text={s} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {t.prerequisites && (
                  <div className="task-field">
                    <div className="task-label">{L.prerequisites}</div>
                    <p className="task-desc">
                      <InlineCode text={t.prerequisites} />
                    </p>
                  </div>
                )}
                {t.steps.length > 0 && (
                  <div className="task-field">
                    <div className="task-label">{L.steps}</div>
                    <ol className="task-steps">
                      {t.steps.map((s, j) => (
                        <li key={j}>
                          <InlineCode text={s} />
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {t.outcome && (
                  <div className="task-field outcome">
                    <div className="task-label">{L.outcome}</div>
                    <p className="task-desc">
                      <InlineCode text={t.outcome} />
                    </p>
                  </div>
                )}
                {t.hint && (
                  <div className="task-field">
                    <div className="task-label">{L.hint}</div>
                    <p className="task-desc">
                      <InlineCode text={t.hint} />
                    </p>
                  </div>
                )}
                {t.solution && (
                  <details className="task-solution">
                    <summary>{L.solution}</summary>
                    <div className="task-solution-body">
                      <SolutionBody text={t.solution} />
                    </div>
                  </details>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}