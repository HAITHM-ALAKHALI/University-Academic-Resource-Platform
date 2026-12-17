import { useMemo } from "react";
import { BookOpen } from "lucide-react";
import type { NavState } from "../StudentApp";
import TopBar from "../TopBar";
import CourseCard from "../CourseCard";
import { initialCourses, initialDoctors } from "../../data/academicData";
import type { AcademicCourse, Doctor } from "../../types/academic";
import { EmptyState } from "../../ui/EmptyState";
import { PageHeader } from "../../ui/PageHeader";

interface Props {
  nav: NavState;
  navigate: (s: NavState) => void;
}

export default function CoursesScreen({ nav, navigate }: Props) {
  const coursesList = useMemo(() => {
    // Do not alter the existing department filter/fallback semantics (WU-4).
    if (nav.department?.name) {
      const filtered = initialCourses.filter(
        (c) => c.department === nav.department?.name,
      );
      return filtered.length > 0 ? filtered : initialCourses;
    }
    return initialCourses;
  }, [nav.department]);

  const breadcrumbsList = [
    { label: "الرئيسية", onClick: () => navigate({ screen: "home" }) },
    { label: "التخصصات", onClick: () => navigate({ screen: "departments" }) },
    ...(nav.department?.name
      ? [
          {
            label: nav.department.name,
            onClick: () => navigate({ ...nav, screen: "levels" as const }),
          },
        ]
      : []),
    ...(nav.level?.name
      ? [
          {
            label: nav.level.name,
            onClick: () => navigate({ ...nav, screen: "levels" as const }),
          },
        ]
      : []),
    ...(nav.semester?.name ? [{ label: nav.semester.name }] : []),
  ];

  const titleText = [nav.level?.name, nav.semester?.name]
    .filter(Boolean)
    .join(" — ");
  const subtitleText = [
    nav.department?.name,
    `${coursesList.length} مواد دراسية`,
  ]
    .filter(Boolean)
    .join(" · ");

  const handleSelectCourse = (course: AcademicCourse) => {
    navigate({
      ...nav,
      screen: "course-detail",
      course: {
        id: course.id,
        name: course.name,
        nameEn: course.nameEn,
        color: course.color,
      },
      doctorId: undefined,
      doctor: undefined,
    });
  };

  const handleSelectDoctor = (course: AcademicCourse, doctor: Doctor) => {
    navigate({
      ...nav,
      screen: "course-detail",
      course: {
        id: course.id,
        name: course.name,
        nameEn: course.nameEn,
        color: course.color,
      },
      doctorId: doctor.id,
      doctor: doctor,
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-canvas text-ink">
      <TopBar breadcrumbs={breadcrumbsList} />
      <div className="mx-auto max-w-7xl space-y-6 p-6 sm:p-8">
        <PageHeader
          eyebrow="دليل المواد"
          title={titleText || "المواد الدراسية"}
          description={subtitleText}
        />

        {coursesList.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coursesList.map((course) => (
              <li key={course.id} className="h-full">
                <CourseCard
                  course={course}
                  doctors={initialDoctors}
                  onSelectCourse={handleSelectCourse}
                  onSelectDoctor={handleSelectDoctor}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
            title="لا توجد مواد دراسية لعرضها"
            description="لم تتوفر مواد دراسية لهذا الاختيار حالياً."
          />
        )}
      </div>
    </div>
  );
}
