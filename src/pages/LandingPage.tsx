import type { Dispatch, SetStateAction } from "react";
import { ArrowRight, GraduationCap } from "lucide-react";
import type { Page, Lang } from "../types/app";
import { t, courses } from "../data";
import Navbar from "../Components/Navbar";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";

export interface LandingPageProps {
  lang: Lang;
  setLang: Dispatch<SetStateAction<Lang>>;
  setPage: Dispatch<SetStateAction<Page>>;
  openCourse: (id: string) => void;
  onOpenLogin?: () => void;
  onLogout?: () => void;
}

const stats = [
  { key: "departments", value: "640+" },
  { key: "courses", value: "3,400+" },
  { key: "resources", value: "87,000+" },
  { key: "students", value: "220,000+" },
] as const;

export default function LandingPage({
  lang,
  setLang,
  setPage,
  openCourse,
  onOpenLogin,
  onLogout,
}: LandingPageProps) {
  const tx = t[lang] || t.ar;
  const featured = courses.slice(0, 3);
  const recordCourse = featured[0];
  const recordInfo = lang === "ar" ? recordCourse.ar : recordCourse.en;

  const copy =
    lang === "ar"
      ? {
          record: "سجل المقرر",
          instructor: "المدرّس",
          level: "المستوى",
          files: "الملفات",
          view: "عرض المقرر",
          viewAll: "عرض جميع المقررات",
          figures: "أرقام المنصة",
        }
      : {
          record: "Course record",
          instructor: "Instructor",
          level: "Level",
          files: "Files",
          view: "View course",
          viewAll: "View all courses",
          figures: "Platform figures",
        };

  const handleAdminAccess = () => {
    if (onOpenLogin) {
      onOpenLogin();
    } else {
      setPage("login");
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        lang={lang}
        setLang={setLang}
        setPage={setPage}
        onSwitchAdmin={handleAdminAccess}
        onLogout={onLogout}
        currentPage="landing"
      />

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-24">
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-accent" />
            <span
              className={cn(
                "font-mono text-[11px] text-accent",
                lang === "en" && "uppercase tracking-[0.18em]",
              )}
            >
              {tx.hero.badge}
            </span>
          </div>

          <h1 className="mt-6 max-w-2xl whitespace-pre-line font-display text-4xl font-semibold leading-[1.12] text-ink sm:text-5xl lg:text-[3.5rem]">
            {tx.hero.title}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">
            {tx.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              onClick={() => setPage("course")}
              rightIcon={
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 rtl:-scale-x-100"
                />
              }
            >
              {tx.hero.browseCourses}
            </Button>
            <Button size="lg" variant="outline" onClick={handleAdminAccess}>
              {tx.hero.joinPlatform}
            </Button>
          </div>
        </div>

        {/* Live course record, not a decorative card */}
        <aside
          aria-label={copy.record}
          className="self-start border border-line bg-surface"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <span
              className={cn(
                "font-mono text-[11px] text-ink-3",
                lang === "en" && "uppercase tracking-[0.16em]",
              )}
            >
              {copy.record}
            </span>
            <span className="font-mono text-[11px] font-medium text-accent">
              {recordCourse.code}
            </span>
          </div>

          <div className="px-5 py-6">
            <p className="text-xs text-ink-3">{recordInfo.dept}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-snug text-ink">
              {recordInfo.name}
            </h2>

            <dl className="mt-6 divide-y divide-line border-t border-line text-sm">
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-ink-3">{copy.instructor}</dt>
                <dd className="text-end font-medium text-ink">
                  {recordInfo.instructor}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-ink-3">{copy.level}</dt>
                <dd className="text-end font-medium text-ink">
                  {recordInfo.level}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-ink-3">{copy.files}</dt>
                <dd className="text-end font-mono font-medium tabular-nums text-ink">
                  {recordCourse.resourceCount}
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            onClick={() => openCourse(recordCourse.id)}
            className="focus-ring flex w-full items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
          >
            {copy.view}
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 text-accent rtl:-scale-x-100"
            />
          </button>
        </aside>
      </section>

      {/* Academic structure */}
      <section
        aria-labelledby="structure-title"
        className="border-y border-line"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <h2
              id="structure-title"
              className="font-display text-2xl font-semibold text-ink sm:text-3xl"
            >
              {tx.hierarchy.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              {tx.hierarchy.subtitle}
            </p>
          </div>

          <ol className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {tx.hierarchy.levels.map((level, index) => (
              <li key={level} className="bg-canvas px-5 py-5">
                <span className="font-mono text-[11px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-3 block font-display text-lg font-semibold text-ink">
                  {level}
                </span>
                <span aria-hidden="true" className="mt-3 block h-px w-8 bg-line-strong" />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Figures */}
      <section
        aria-label={copy.figures}
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <dl className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.key} className="bg-canvas px-5 py-6">
              <dd className="font-display text-3xl font-semibold tabular-nums text-ink sm:text-4xl">
                <span dir="ltr">{stat.value}</span>
              </dd>
              <dt className="mt-1 text-xs text-ink-3">
                {tx.stats[stat.key]}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Features as an editorial index */}
      <section
        aria-labelledby="features-title"
        className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2
              id="features-title"
              className="whitespace-pre-line font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl"
            >
              {tx.features.title}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-2">
              {tx.features.subtitle}
            </p>
          </div>

          <ol className="divide-y divide-line border-y border-line">
            {tx.features.items.map((item, index) => (
              <li
                key={item.title}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-6"
              >
                <span className="font-mono text-[11px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Featured courses as a catalogue */}
      <section aria-labelledby="courses-title" className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="courses-title"
                className="font-display text-2xl font-semibold text-ink sm:text-3xl"
              >
                {tx.courses.title}
              </h2>
              <p className="mt-1 text-sm text-ink-2">{tx.courses.subtitle}</p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage("course")}
              rightIcon={
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 rtl:-scale-x-100"
                />
              }
            >
              {copy.viewAll}
            </Button>
          </div>

          <ul className="mt-8 border-t border-line">
            {featured.map((course) => {
              const info = lang === "ar" ? course.ar : course.en;

              return (
                <li key={course.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => openCourse(course.id)}
                    className="focus-ring group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-1 py-5 text-start transition-colors hover:bg-surface-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_11rem_auto] sm:px-3"
                  >
                    <span className="hidden font-mono text-[11px] text-accent sm:block">
                      {course.code}
                    </span>

                    <span className="min-w-0">
                      <span className="mb-1 block font-mono text-[10px] text-accent sm:hidden">
                        {course.code}
                      </span>
                      <span className="block truncate font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                        {info.name}
                      </span>
                      <span className="mt-1 block truncate text-xs text-ink-3">
                        {info.instructor} · {info.level}
                      </span>
                    </span>

                    <span className="hidden font-mono text-[11px] tabular-nums text-ink-3 sm:block">
                      {course.resourceCount} {tx.courses.resources}
                    </span>

                    <span className="flex items-center gap-3 justify-self-end">
                      <span className="font-mono text-[11px] tabular-nums text-ink-3 sm:hidden">
                        {course.resourceCount}
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 text-accent rtl:-scale-x-100"
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <span
              aria-hidden="true"
              className="flex h-6 w-6 items-center justify-center border border-ink bg-ink text-canvas"
            >
              <GraduationCap className="h-3.5 w-3.5" />
            </span>
            دراستي
          </p>
          <p className="text-xs text-ink-3">
            © 2024 AcadResources ·{" "}
            {lang === "ar" ? "جميع الحقوق محفوظة" : "All rights reserved"}
          </p>
        </div>
      </footer>
    </div>
  );
}
