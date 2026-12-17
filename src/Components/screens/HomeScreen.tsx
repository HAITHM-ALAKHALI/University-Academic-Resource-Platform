import { useMemo } from "react";
import { BookOpen, ChevronRight, FolderTree, Layers } from "lucide-react";
import type { NavState } from "../StudentApp";
import TopBar from "../TopBar";
import CourseCard from "../CourseCard";
import {
  departmentsData,
  popularCoursesData,
} from "../../constants/academicData";
import { Button } from "../../ui/Button";
import { EmptyState } from "../../ui/EmptyState";
import { PageHeader } from "../../ui/PageHeader";

interface Props {
  navigate: (s: NavState) => void;
}

export default function HomeScreen({ navigate }: Props) {
  const deptList = useMemo(() => departmentsData, []);
  const courseList = useMemo(() => popularCoursesData, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-canvas text-ink">
      <TopBar breadcrumbs={[{ label: "الرئيسية" }]} />
      <div className="mx-auto max-w-7xl space-y-10 p-6 sm:p-8">
        <PageHeader
          eyebrow="بوابة الموارد الأكاديمية"
          title="مرحباً بك في دراستي"
          description="جميع المواد والملفات الدراسية في مكان منظم وسهل الوصول."
          actions={
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => navigate({ screen: "departments" })}
              leftIcon={<Layers className="h-4 w-4" aria-hidden="true" />}
            >
              عرض كل الأقسام
            </Button>
          }
        />

        <section
          aria-labelledby="home-departments-title"
          className="space-y-4"
        >
          <div className="max-w-2xl">
            <h2
              id="home-departments-title"
              className="font-display text-xl font-semibold text-ink sm:text-2xl"
            >
              تصفح حسب القسم
            </h2>
            <p className="mt-1 text-base text-ink-2">
              اختر القسم الأكاديمي للانتقال إلى سنواته الدراسية.
            </p>
          </div>

          {deptList.length > 0 ? (
            <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {deptList.map((dept) => (
                <li key={dept.id} className="bg-surface">
                  <button
                    type="button"
                    onClick={() =>
                      navigate({
                        screen: "levels",
                        department: {
                          id: dept.id,
                          name: dept.name,
                          nameEn: dept.nameEn,
                          color: dept.color,
                          icon: dept.icon,
                        },
                      })
                    }
                    className="focus-ring group flex h-full w-full flex-col bg-surface p-5 text-start transition-colors hover:bg-surface-2"
                  >
                    <span className="flex w-full items-start justify-between gap-3">
                      <span className="font-mono text-xs text-accent">
                        {String(dept.id).padStart(2, "0")}
                      </span>
                      <span className="border border-line px-2 py-0.5 font-mono text-xs font-medium text-ink-3">
                        {dept.nameEn}
                      </span>
                    </span>

                    <span className="mt-5 block flex-1">
                      <span className="block break-words font-display text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                        {dept.name}
                      </span>
                      {dept.desc && (
                        <span className="mt-1 block break-words text-base text-ink-2">
                          {dept.desc}
                        </span>
                      )}
                    </span>

                    <span className="mt-5 flex w-full items-center justify-between gap-3 border-t border-line pt-3">
                      <span className="text-base font-medium text-accent">
                        استعراض المستويات
                      </span>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<FolderTree className="h-6 w-6" aria-hidden="true" />}
              title="لا توجد أقسام لعرضها"
              description="لم تتوفر أقسام أكاديمية حالياً."
            />
          )}
        </section>

        <section aria-labelledby="home-courses-title" className="space-y-4">
          <div className="max-w-2xl">
            <h2
              id="home-courses-title"
              className="font-display text-xl font-semibold text-ink sm:text-2xl"
            >
              المواد الشائعة
            </h2>
            <p className="mt-1 text-base text-ink-2">
              أبرز المواد والمقررات الأكثر تحميلاً وتفاعلاً.
            </p>
          </div>

          {courseList.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courseList.map((course) => (
                <li key={course.id} className="h-full">
                  <CourseCard
                    course={course}
                    onSelectCourse={(selectedCourse) =>
                      navigate({
                        screen: "course-detail",
                        course: {
                          id: selectedCourse.id,
                          name: selectedCourse.name,
                          nameEn: selectedCourse.nameEn,
                          color: selectedCourse.color,
                        },
                        department: {
                          id: 1,
                          name: selectedCourse.dept,
                          nameEn: selectedCourse.dept,
                          color: selectedCourse.color,
                          icon: selectedCourse.icon,
                        },
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
              title="لا توجد مواد شائعة لعرضها"
              description="لم تتوفر مواد دراسية حالياً."
            />
          )}
        </section>
      </div>
    </div>
  );
}
