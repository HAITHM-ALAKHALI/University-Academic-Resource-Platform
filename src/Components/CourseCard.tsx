import {
  BookOpen,
  ChevronRight,
  FileText,
  GraduationCap,
  Star,
} from "lucide-react";
import type { Doctor } from "../types/academic";

export interface CourseCardData {
  id: number;
  name: string;
  nameEn: string;
  files: number;
  code?: string;
  department?: string;
  dept?: string;
  level?: string;
  semester?: string;
  desc?: string;
  rating?: number;
  doctorIds?: string[];
}

export interface CourseCardProps<T extends CourseCardData = CourseCardData> {
  course: T;
  doctors?: Doctor[];
  onSelectCourse: (course: T) => void;
  onSelectDoctor?: (course: T, doctor: Doctor) => void;
}

export default function CourseCard<T extends CourseCardData>({
  course,
  doctors = [],
  onSelectCourse,
  onSelectDoctor,
}: CourseCardProps<T>) {
  const teachingDoctors = doctors.filter(
    (doc) =>
      course.doctorIds?.includes(doc.id) ||
      doc.assignedCourseIds?.includes(course.id),
  );
  const departmentName = course.department ?? course.dept;

  return (
    <article className="flex h-full flex-col rounded-panel border border-line bg-surface transition-colors hover:border-line-strong">
      <button
        type="button"
        onClick={() => onSelectCourse(course)}
        className="focus-ring group flex flex-1 flex-col rounded-panel p-5 text-start transition-colors hover:bg-surface-2"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 flex-wrap items-center gap-2">
            {course.code && (
              <span className="border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs font-medium text-accent">
                {course.code}
              </span>
            )}
            {departmentName && (
              <span className="text-base text-ink-3">{departmentName}</span>
            )}
          </span>

          {course.rating !== undefined && (
            <span className="inline-flex shrink-0 items-center gap-1.5 border border-line px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-ink-2">
              <Star
                className="h-3.5 w-3.5 fill-current text-accent"
                aria-hidden="true"
              />
              <span dir="ltr">{course.rating}</span>
            </span>
          )}
        </span>

        <span className="mt-4 block min-w-0 flex-1">
          <span className="block break-words font-display text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
            {course.name}
          </span>
          <span className="mt-1 block break-words text-base text-ink-3">
            {course.nameEn}
          </span>
          {course.desc && (
            <span className="mt-3 line-clamp-2 break-words text-base leading-relaxed text-ink-2">
              {course.desc}
            </span>
          )}
        </span>

        {(course.level || course.semester) && (
          <span className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-ink-3">
            {course.level && <span>{course.level}</span>}
            {course.level && course.semester && (
              <span aria-hidden="true">·</span>
            )}
            {course.semester && <span>{course.semester}</span>}
          </span>
        )}

        <span className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3.5">
          <span className="inline-flex items-center gap-2 text-base font-medium text-ink-2">
            <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>{course.files} ملف دراسي</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-base font-medium text-accent transition-colors group-hover:text-accent-hover">
            <span>تصفح المادة</span>
            <ChevronRight
              className="h-4 w-4 shrink-0 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </span>
        </span>
      </button>

      {onSelectDoctor && (
        <div className="border-t border-line px-5 py-4">
          <div className="flex items-center gap-2 text-base font-medium text-ink-3">
            <GraduationCap className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>هيئة التدريس</span>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {teachingDoctors.length > 0 ? (
              teachingDoctors.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectDoctor?.(course, doc)}
                  aria-label={`عرض ملفات ومحاضرات ${doc.name}`}
                  className="focus-ring inline-flex min-h-9 items-center gap-2 rounded-control border border-line bg-canvas px-2.5 py-1.5 text-base text-ink-2 transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-control bg-accent-tint text-base font-medium leading-none text-accent"
                  >
                    {doc.name.replace("د. ", "").charAt(0)}
                  </span>
                  <span>{doc.name}</span>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-ink-3 rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </button>
              ))
            ) : (
              <span className="inline-flex items-center gap-2 text-base text-ink-3">
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>غير محدد حالياً</span>
              </span>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
