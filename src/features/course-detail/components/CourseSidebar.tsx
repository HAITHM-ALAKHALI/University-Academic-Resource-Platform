import type { Lang } from "../../../types/app";
import { courses } from "../../../data";
import { cn } from "../../../ui/cn";

export interface CourseSidebarProps {
  currentCourseId: string;
  lang: Lang;
  onOpenCourse: (id: string) => void;
}

export function CourseSidebar({
  currentCourseId,
  lang,
  onOpenCourse,
}: CourseSidebarProps) {
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <h2 className="font-mono text-[11px] text-ink-3">
        {lang === "ar" ? "مقررات أخرى" : "Other courses"}
      </h2>

      <ul className="mt-3 border-t border-line">
        {courses.map((course) => {
          const info = lang === "ar" ? course.ar : course.en;
          const isActive = course.id === currentCourseId;

          return (
            <li key={course.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => onOpenCourse(course.id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "focus-ring flex w-full items-center justify-between gap-3 py-3 text-start transition-colors",
                  isActive
                    ? "text-accent"
                    : "text-ink-2 hover:text-ink",
                )}
              >
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block truncate text-sm",
                      isActive ? "font-semibold" : "font-medium",
                    )}
                  >
                    {info.name}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-ink-3">
                    {course.code}
                  </span>
                </span>

                <span className="shrink-0 font-mono text-[10px] tabular-nums text-ink-3">
                  {course.resourceCount}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default CourseSidebar;
