import { useState, useMemo } from "react";
import { ArrowLeft, Download } from "lucide-react";
import type { NavState } from "../../../types/app";
import type { ResourceType } from "../../../types/academic";
import TopBar from "../../../Components/TopBar";
import {
  initialCourses,
  initialDoctors,
  initialCourseResources,
} from "../../../constants/academicData";
import DoctorSelector from "../components/DoctorSelector";
import ResourceTabNav, { tabDefs } from "../components/ResourceTabNav";
import ResourceItemList from "../components/ResourceItemList";
import { useTheme } from "../../../hooks/useTheme";
import { Button } from "../../../ui/Button";
import { PageHeader } from "../../../ui/PageHeader";
import { cn } from "../../../ui/cn";

export interface CourseDetailScreenProps {
  nav: NavState;
  navigate: (s: NavState) => void;
}

export function CourseDetailScreen({ nav, navigate }: CourseDetailScreenProps) {
  const [activeTab, setActiveTab] = useState<ResourceType>("lectures");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>(
    nav.doctorId,
  );
  const { theme } = useTheme();

  // Identify course
  const currentCourseId = nav.course?.id || 1;
  const currentCourse = useMemo(() => {
    return (
      initialCourses.find((c) => c.id === currentCourseId) || {
        id: currentCourseId,
        name: nav.course?.name || "برمجة 1",
        nameEn: nav.course?.nameEn || "Programming 1",
        color: nav.course?.color || "var(--accent)",
        code: "CS 101",
        rating: 4.8,
        files: 32,
        doctorIds: ["doc-1", "doc-2"],
        department: "علوم حاسوب",
        level: "السنة الأولى",
        semester: "الترم الأول",
      }
    );
  }, [currentCourseId, nav.course]);

  // Find all doctors teaching this course
  const courseDoctors = useMemo(() => {
    return initialDoctors.filter(
      (doc) =>
        currentCourse.doctorIds?.includes(doc.id) ||
        doc.assignedCourseIds?.includes(currentCourse.id),
    );
  }, [currentCourse]);

  // Current active doctor (if any)
  const activeDoctor = useMemo(() => {
    if (!selectedDoctorId) return undefined;
    return initialDoctors.find((d) => d.id === selectedDoctorId);
  }, [selectedDoctorId]);

  // All resources for this course
  const courseAllResources = useMemo(() => {
    return initialCourseResources.filter(
      (r) => r.courseId === currentCourse.id,
    );
  }, [currentCourse.id]);

  // Filtered resources based on selected doctor
  const displayedResources = useMemo(() => {
    if (!selectedDoctorId) {
      return courseAllResources;
    }
    return courseAllResources.filter((r) => r.doctorId === selectedDoctorId);
  }, [courseAllResources, selectedDoctorId]);

  // Resources for the current active tab
  const tabResources = useMemo(() => {
    return displayedResources.filter((r) => r.type === activeTab);
  }, [displayedResources, activeTab]);

  // Calculate dynamic tab counts
  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tabDefs.forEach((t) => {
      counts[t.id] = displayedResources.filter((r) => r.type === t.id).length;
    });
    return counts;
  }, [displayedResources]);

  const breadcrumbsList = [
    { label: "الرئيسية", onClick: () => navigate({ screen: "home" }) },
    ...(nav.department?.name
      ? [
          {
            label: nav.department.name,
            onClick: () => navigate({ ...nav, screen: "levels" as const }),
          },
        ]
      : []),
    ...(nav.semester?.name
      ? [
          {
            label: nav.semester.name,
            onClick: () => navigate({ ...nav, screen: "courses" as const }),
          },
        ]
      : []),
    {
      label: nav.course?.name || currentCourse.name,
      onClick: () => setSelectedDoctorId(undefined),
    },
    ...(activeDoctor ? [{ label: activeDoctor.name }] : []),
  ];

  const subtitleText = [
    currentCourse.nameEn,
    currentCourse.code,
    currentCourse.department,
  ]
    .filter(Boolean)
    .join(" · ");

  const legacyChildSurface = cn(
    "rounded-panel border border-line",
    theme === "light" ? "bg-ink" : "bg-canvas",
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-canvas text-ink">
      <TopBar breadcrumbs={breadcrumbsList} />

      <div className="mx-auto max-w-7xl space-y-6 p-6 sm:p-8">
        <PageHeader
          eyebrow={
            currentCourse.code ? (
              <span className="font-mono text-xs font-medium text-accent">
                {currentCourse.code}
              </span>
            ) : undefined
          }
          title={nav.course?.name || currentCourse.name}
          description={subtitleText}
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate({ ...nav, screen: "courses" })}
              leftIcon={
                <ArrowLeft
                  className="h-4 w-4 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              }
            >
              العودة للمواد الدراسية
            </Button>
          }
        />

        {/* Compatibility surface for the delegated WU-3B DoctorSelector. */}
        <div className={cn(legacyChildSurface, "p-4 sm:p-5")}>
          <DoctorSelector
            courseDoctors={courseDoctors}
            selectedDoctorId={selectedDoctorId}
            activeDoctor={activeDoctor}
            onSelectDoctor={setSelectedDoctorId}
          />
        </div>

        <div className="flex flex-col gap-6 md:flex-row">
          <ResourceTabNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            tabCounts={tabCounts}
          />

          <section
            aria-labelledby="resource-category-heading"
            className="min-w-0 flex-1 space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="resource-category-heading"
                  className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl"
                >
                  {tabDefs.find((t) => t.id === activeTab)?.label}
                </h2>
                <p className="mt-1 text-base text-ink-2">
                  {activeDoctor
                    ? `الملفات الخاصة بـ ${activeDoctor.name}`
                    : `جميع ملفات ${nav.course?.name || currentCourse.name}`}
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  alert("جاري تجهيز حزمة الملفات للتحميل...")
                }
                leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
              >
                تحميل كل ملفات هذا القسم
              </Button>
            </div>

            {/* Compatibility surface for the delegated WU-3D ResourceItemList. */}
            <div className={cn(legacyChildSurface, "p-4 sm:p-6")}>
              <ResourceItemList
                activeTab={activeTab}
                resources={tabResources}
                activeDoctor={activeDoctor}
                onResetDoctorFilter={() => setSelectedDoctorId(undefined)}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default CourseDetailScreen;
