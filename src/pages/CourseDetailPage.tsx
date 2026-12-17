import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Page, Lang } from "../types/app";
import { courses, t } from "../data";
import Navbar from "../Components/Navbar";
import { Breadcrumbs, type BreadcrumbItem } from "../ui/Breadcrumbs";
import CourseDetailHeader from "../features/course-detail/components/CourseDetailHeader";
import CourseResourceTabs from "../features/course-detail/components/CourseResourceTabs";
import type { TabKey } from "../features/course-detail/components/tabKeys";
import CourseResourceList from "../features/course-detail/components/CourseResourceList";
import CourseSidebar from "../features/course-detail/components/CourseSidebar";

export interface CourseDetailPageProps {
  lang: Lang;
  setLang: Dispatch<SetStateAction<Lang>>;
  setPage: Dispatch<SetStateAction<Page>>;
  course: (typeof courses)[0];
  openCourse: (id: string) => void;
  onLogout?: () => void;
}

export default function CourseDetailPage({
  lang,
  setLang,
  setPage,
  course,
  openCourse,
  onLogout,
}: CourseDetailPageProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("lectures");
  const tx = t[lang] || t.ar;
  const info = lang === "ar" ? course.ar : course.en;

  const tabCounts: Record<TabKey, number> = {
    lectures: course.resources.lectures.length,
    books: course.resources.books.length,
    assignments: course.resources.assignments.length,
    exams: course.resources.exams.length,
  };

  const trail: BreadcrumbItem[] = [
    { label: tx.nav.home, onClick: () => setPage("landing") },
    { label: `${course.code} · ${info.name}` },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        lang={lang}
        setLang={setLang}
        setPage={setPage}
        onLogout={onLogout}
        currentPage="course"
      />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={trail}
          label={lang === "ar" ? "مسار التنقل" : "Breadcrumb"}
          className="pb-6"
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
          <div className="min-w-0">
            <CourseDetailHeader
              course={course}
              lang={lang}
              setPage={setPage}
            />

            <CourseResourceTabs
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              lang={lang}
              tabCounts={tabCounts}
            />

            <CourseResourceList
              activeTab={activeTab}
              course={course}
              lang={lang}
            />
          </div>

          <CourseSidebar
            currentCourseId={course.id}
            lang={lang}
            onOpenCourse={openCourse}
          />
        </div>
      </main>
    </div>
  );
}
