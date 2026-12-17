import { BookOpen, Calendar, ChevronRight } from "lucide-react";
import type { NavState } from "../StudentApp";
import TopBar from "../TopBar";
import { levelsData } from "../../constants/academicData";
import { EmptyState } from "../../ui/EmptyState";
import { PageHeader } from "../../ui/PageHeader";

interface Props {
  nav: NavState;
  navigate: (s: NavState) => void;
}

export default function LevelScreen({ nav, navigate }: Props) {
  const handleSelectSemester = (
    level: { id: number; name: string },
    semester: { id: number; name: string },
  ) => {
    navigate({
      ...nav,
      screen: "courses",
      level: { id: level.id, name: level.name },
      semester: { id: semester.id, name: semester.name },
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-canvas text-ink">
      <TopBar
        breadcrumbs={[
          { label: "الرئيسية", onClick: () => navigate({ screen: "home" }) },
          {
            label: "التخصصات",
            onClick: () => navigate({ screen: "departments" }),
          },
          { label: nav.department?.name ?? "" },
        ]}
      />
      <div className="mx-auto max-w-7xl space-y-8 p-6 sm:p-8">
        <PageHeader
          eyebrow={nav.department?.nameEn || "دليل المستويات"}
          title={nav.department?.name ?? "السنوات الدراسية"}
          description="اختر السنة الدراسية والترم للمتابعة إلى المواد الدراسية."
        />

        <section aria-labelledby="levels-list-title" className="space-y-4">
          <h2
            id="levels-list-title"
            className="font-display text-xl font-semibold text-ink sm:text-2xl"
          >
            السنوات والأترام الدراسية
          </h2>

          {levelsData.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {levelsData.map((level) => (
                <section
                  key={level.id}
                  aria-labelledby={`level-${level.id}-title`}
                  className="rounded-panel border border-line bg-surface"
                >
                  <div className="border-b border-line p-5">
                    <span className="font-mono text-xs font-medium text-accent">
                      Year {level.year}
                    </span>
                    <h3
                      id={`level-${level.id}-title`}
                      className="mt-1 font-display text-xl font-semibold leading-snug text-ink"
                    >
                      {level.name}
                    </h3>
                    <p className="mt-1 text-base text-ink-2">
                      {level.coursesCount} مواد دراسية موزعة على ترمين
                    </p>
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center gap-2 text-base font-medium text-ink-3">
                      <Calendar
                        className="h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>اختر الترم</span>
                    </div>

                    {level.semesters.length > 0 ? (
                      <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
                        {level.semesters.map((sem) => (
                          <button
                            key={sem.id}
                            type="button"
                            onClick={() => handleSelectSemester(level, sem)}
                            className="focus-ring group flex min-h-24 flex-col justify-between gap-3 bg-canvas p-4 text-start transition-colors hover:bg-surface-2"
                          >
                            <span className="flex w-full items-center justify-between gap-2">
                              <span className="text-base font-medium text-ink transition-colors group-hover:text-accent">
                                {sem.name}
                              </span>
                              <ChevronRight
                                className="h-4 w-4 shrink-0 text-ink-3 transition-colors group-hover:text-accent rtl:-scale-x-100"
                                aria-hidden="true"
                              />
                            </span>

                            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-ink-2">
                              <span className="inline-flex items-center gap-1.5">
                                <BookOpen
                                  className="h-4 w-4 shrink-0 text-accent"
                                  aria-hidden="true"
                                />
                                <span>{sem.courses} مواد</span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{sem.files} ملف</span>
                            </span>

                            <span className="text-base font-medium text-accent">
                              تصفح المواد
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-base text-ink-3">
                        لا توجد ترمات متاحة لهذه السنة.
                      </p>
                    )}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="h-6 w-6" aria-hidden="true" />}
              title="لا توجد سنوات دراسية متاحة"
              description="لم تتوفر مستويات أكاديمية لهذا القسم حالياً."
            />
          )}
        </section>
      </div>
    </div>
  );
}
