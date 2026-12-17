import type { Lang, Page } from "../../../types/app";
import { courses } from "../../../data";

export interface CourseDetailHeaderProps {
  course: (typeof courses)[0];
  lang: Lang;
  setPage: (page: Page) => void;
}

export function CourseDetailHeader({
  course,
  lang,
}: CourseDetailHeaderProps) {
  const info = lang === "ar" ? course.ar : course.en;

  const copy =
    lang === "ar"
      ? { instructor: "المدرّس", level: "المستوى", files: "الملفات" }
      : { instructor: "Instructor", level: "Level", files: "Files" };

  return (
    <header className="border-b border-line pb-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] text-ink-3">
        <span className="border border-line px-2 py-0.5 font-medium text-accent">
          {course.code}
        </span>
        <span>{info.dept}</span>
      </div>

      <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
        {info.name}
      </h1>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-2 sm:text-base">
        {info.desc}
      </p>

      <dl className="mt-7 grid gap-px border border-line bg-line sm:grid-cols-3">
        <div className="bg-surface px-4 py-3">
          <dt className="text-[11px] text-ink-3">{copy.instructor}</dt>
          <dd className="mt-1 text-sm font-medium text-ink">
            {info.instructor}
          </dd>
        </div>
        <div className="bg-surface px-4 py-3">
          <dt className="text-[11px] text-ink-3">{copy.level}</dt>
          <dd className="mt-1 text-sm font-medium text-ink">{info.level}</dd>
        </div>
        <div className="bg-surface px-4 py-3">
          <dt className="text-[11px] text-ink-3">{copy.files}</dt>
          <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-ink">
            {course.resourceCount}
          </dd>
        </div>
      </dl>
    </header>
  );
}

export default CourseDetailHeader;
