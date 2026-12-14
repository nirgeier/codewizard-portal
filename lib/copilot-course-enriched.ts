import { lessons, type Lesson, type Task, getLesson } from "./copilot-course";
import { lessonsHe } from "./copilot-course-he";
import { extraSections } from "./copilot-course-extra";
import { extraTasks as baseExtraTasks } from "./copilot-course-tasks-extra";
import { extraTasksEn as solvedTasksEn } from "./copilot-course-tasks-en";
import { extraTasksHe as solvedTasksHe } from "./copilot-course-tasks-he";
import { taskSolutionsEn } from "./copilot-course-solutions-en";
import { taskSolutionsHe } from "./copilot-course-solutions-he";

function withExtras(source: Lesson[], lang: "en" | "he"): Lesson[] {
  const base = baseExtraTasks;
  const solved = lang === "en" ? solvedTasksEn : solvedTasksHe;
  const solutions = lang === "en" ? taskSolutionsEn : taskSolutionsHe;
  const withSolution = (t: Task): Task =>
    t.solution || !solutions[t.id]
      ? t
      : { ...t, solution: solutions[t.id] };
  return source.map((lesson) => {
    const sections = extraSections[lesson.slug]?.[lang] ?? [];
    const tasks = [
      ...(base[lesson.slug]?.[lang] ?? []),
      ...(solved[lesson.slug] ?? []),
    ].map(withSolution);
    if (sections.length === 0 && tasks.length === 0) return lesson;
    return {
      ...lesson,
      sections: [...lesson.sections, ...sections],
      tasks: [...lesson.tasks.map(withSolution), ...tasks],
    };
  });
}

export const mergedLessons: Lesson[] = withExtras(lessons, "en");
export const mergedLessonsHe: Lesson[] = withExtras(lessonsHe, "he");

export const totalTasks: number = mergedLessons.reduce(
  (sum, lesson) => sum + lesson.tasks.length,
  0,
);
export const totalTasksHe: number = mergedLessonsHe.reduce(
  (sum, lesson) => sum + lesson.tasks.length,
  0,
);

export function getMergedLesson(slug: string): Lesson | undefined {
  return mergedLessons.find((l) => l.slug === slug);
}

export function getMergedLessonHe(slug: string): Lesson | undefined {
  return mergedLessonsHe.find((l) => l.slug === slug);
}

export { getLesson, getLesson as getLessonEn } from "./copilot-course";
