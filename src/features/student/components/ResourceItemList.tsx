import type { ReactNode } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileQuestion,
  FileText,
  GraduationCap,
  RotateCcw,
  Video,
} from "lucide-react";
import type {
  ResourceType,
  CourseResource,
  Doctor,
} from "../../../types/academic";
import { initialDoctors } from "../../../constants/academicData";
import { Badge } from "../../../ui/Badge";
import { Button } from "../../../ui/Button";
import { EmptyState } from "../../../ui/EmptyState";
import { IconButton } from "../../../ui/IconButton";

export interface ResourceItemListProps {
  activeTab: ResourceType;
  resources: CourseResource[];
  activeDoctor?: Doctor;
  onResetDoctorFilter: () => void;
}

export function ResourceItemList({
  activeTab,
  resources,
  activeDoctor,
  onResetDoctorFilter,
}: ResourceItemListProps) {
  if (resources.length === 0) {
    return (
      <EmptyState
        icon={<FileQuestion className="h-6 w-6" aria-hidden="true" />}
        title={`لا توجد ملفات في هذا القسم${
          activeDoctor ? ` لـ ${activeDoctor.name}` : ""
        }`}
        description={
          activeDoctor
            ? `لم يقم ${activeDoctor.name} برفع ملفات في هذا التصنيف بعد، يمكنك تصفح مصادر باقي المدرسين.`
            : "لم يتم رفع ملفات في هذا التصنيف بعد للمقرر الدراسي."
        }
        action={
          activeDoctor ? (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onResetDoctorFilter}
              leftIcon={
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              }
            >
              عرض جميع ملفات المادة
            </Button>
          ) : undefined
        }
      />
    );
  }

  const FileRow = ({
    icon,
    name,
    meta,
    doctorName,
    extra,
  }: {
    icon: typeof FileText;
    name: string;
    meta: string;
    doctorName?: string;
    extra?: ReactNode;
  }) => {
    const Icon = icon;

    return (
      <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 text-accent"
          >
            <Icon className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-medium leading-snug text-ink">
              {name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-ink-3">
              <span>{meta}</span>
              {doctorName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 text-ink-2">
                    <GraduationCap
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{doctorName}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          {extra}
          <IconButton
            type="button"
            label={`تحميل الملف: ${name}`}
            title="تحميل الملف"
            size="md"
            onClick={() => alert(`جاري تحميل: ${name}`)}
            className="shrink-0 border border-line bg-surface"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </li>
    );
  };

  switch (activeTab) {
    case "lectures":
      return (
        <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
          {resources.map((item) => {
            const doc = initialDoctors.find((d) => d.id === item.doctorId);
            return (
              <FileRow
                key={item.id}
                icon={FileText}
                name={item.name}
                meta={`${item.size || "2.5 MB"} · ${item.date || "2024-01-15"}`}
                doctorName={!activeDoctor ? doc?.name : undefined}
              />
            );
          })}
        </ul>
      );

    case "books":
      return (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {resources.map((b) => {
            const doc = initialDoctors.find((d) => d.id === b.doctorId);
            return (
              <li
                key={b.id}
                className="flex items-start gap-3 rounded-panel border border-line bg-surface p-4 sm:gap-4"
              >
                <span
                  aria-hidden="true"
                  className="flex h-14 w-12 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 text-accent"
                >
                  <BookOpen className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-base font-medium leading-snug text-ink">
                    {b.name}
                  </h3>
                  <p className="mt-1 text-base text-ink-2">
                    {b.author || "مرجع أكاديمي"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-ink-3">
                    {b.edition && <span>الطبعة {b.edition}</span>}
                    {b.pages && <span>· {b.pages} صفحة</span>}
                    {b.size && <span>· {b.size}</span>}
                    {!activeDoctor && doc && (
                      <span className="font-medium text-ink-2">
                        · {doc.name}
                      </span>
                    )}
                  </div>
                </div>

                <IconButton
                  type="button"
                  label={`تحميل الكتاب: ${b.name}`}
                  title="تحميل الكتاب"
                  size="md"
                  onClick={() => alert(`جاري تحميل: ${b.name}`)}
                  className="shrink-0 border border-line bg-surface"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </li>
            );
          })}
        </ul>
      );

    case "exams":
      return (
        <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
          {resources.map((e) => {
            const doc = initialDoctors.find((d) => d.id === e.doctorId);
            return (
              <FileRow
                key={e.id}
                icon={Calendar}
                name={e.name}
                meta={`${e.size || "1.5 MB"} · سنة ${e.year || 2024} · ${
                  e.examType || "امتحان"
                }`}
                doctorName={!activeDoctor ? doc?.name : undefined}
                extra={
                  e.withSolution ? (
                    <Badge variant="success" size="sm">
                      <CheckCircle2
                        className="me-1 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>مع الحل</span>
                    </Badge>
                  ) : undefined
                }
              />
            );
          })}
        </ul>
      );

    case "videos":
      return (
        <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
          {resources.map((v) => (
            <li
              key={v.id}
              className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 text-accent"
                >
                  <Video className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-base font-medium leading-snug text-ink">
                    {v.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-ink-3">
                    {v.duration && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{v.duration}</span>
                      </span>
                    )}
                    {v.duration && v.views && (
                      <span aria-hidden="true">·</span>
                    )}
                    {v.views && (
                      <span className="inline-flex items-center gap-1.5">
                        <Eye
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{v.views}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="md"
                aria-label={`مشاهدة: ${v.name}`}
                onClick={() => alert(`فتح المقطع: ${v.name}`)}
                leftIcon={
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                }
                className="shrink-0 self-start sm:self-auto"
              >
                مشاهدة
              </Button>
            </li>
          ))}
        </ul>
      );

    case "projects":
      return (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {resources.map((p) => (
            <li
              key={p.id}
              className="rounded-panel border border-line bg-surface p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 text-accent"
                >
                  <Code2 className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="break-words text-base font-medium leading-snug text-ink">
                    {p.name}
                  </h3>
                  <span className="mt-1 block text-base text-ink-2">
                    {p.grade || "مشروع فصلي"}
                  </span>
                </div>
              </div>

              {p.desc && (
                <p className="mt-3 text-base leading-relaxed text-ink-2">
                  {p.desc}
                </p>
              )}

              {p.tech && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
                  {p.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-control border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs text-ink-3"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      );

    case "external":
      return (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              id: 1,
              title: "Learn Programming — GeeksForGeeks",
              url: "geeksforgeeks.org",
            },
            {
              id: 2,
              title: "Tutorials & References — W3Schools",
              url: "w3schools.com",
            },
          ].map((res) => (
            <li
              key={res.id}
              className="flex items-center justify-between gap-3 rounded-panel border border-line bg-surface p-3.5"
            >
              <div className="min-w-0 flex-1">
                <h3 className="break-words text-base font-medium leading-snug text-ink">
                  {res.title}
                </h3>
                <p className="mt-1 break-all font-mono text-sm text-ink-3">
                  {res.url}
                </p>
              </div>
              <ExternalLink
                className="h-4 w-4 shrink-0 text-ink-3"
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
      );

    default:
      return null;
  }
}

export default ResourceItemList;
