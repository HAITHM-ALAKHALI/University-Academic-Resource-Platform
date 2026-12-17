import { Download, FileText } from "lucide-react";
import type { TabKey } from "./tabKeys";
import type { Lang } from "../../../types/app";
import { t, courses } from "../../../data";
import { Button } from "../../../ui/Button";
import { EmptyState } from "../../../ui/EmptyState";

export interface CourseResourceListProps {
  activeTab: TabKey;
  course: (typeof courses)[0];
  lang: Lang;
}

function DownloadButton({
  label,
  fileName,
}: {
  label: string;
  fileName: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="shrink-0"
      leftIcon={
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
      }
      aria-label={`${label}: ${fileName}`}
      onClick={() => alert("جاري التحميل...")}
    >
      {label}
    </Button>
  );
}

export function CourseResourceList({
  activeTab,
  course,
  lang,
}: CourseResourceListProps) {
  const tx = t[lang] || t.ar;

  const tabData = {
    lectures: course.resources.lectures,
    books: course.resources.books,
    assignments: course.resources.assignments,
    exams: course.resources.exams,
  };

  const currentResources = tabData[activeTab];

  if (!currentResources || currentResources.length === 0) {
    return (
      <div className="mt-6">
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title={
            lang === "ar"
              ? "لا توجد موارد في هذا التصنيف"
              : "No resources in this category"
          }
          description={
            lang === "ar"
              ? "جرّب تصنيفاً آخر، أو عد لاحقاً بعد إضافة الملفات."
              : "Try another category, or come back once files are added."
          }
        />
      </div>
    );
  }

  return (
    <ul className="mt-6 border-t border-line">
      {currentResources.map((item) => (
        <li
          key={item.id}
          className="flex flex-col gap-3 border-b border-line py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        >
          <div className="flex min-w-0 items-start gap-3">
            <FileText
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-accent"
            />
            <div className="min-w-0">
              <p
                className="truncate text-sm font-medium text-ink"
                title={item.name}
              >
                {item.name}
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink-3">
                <span>{item.size}</span>

                {"pages" in item && Boolean(item.pages) && (
                  <span>
                    {String(item.pages)} {lang === "ar" ? "صفحة" : "pages"}
                  </span>
                )}

                {"dueDate" in item && Boolean(item.dueDate) && (
                  <span className="text-accent">
                    {lang === "ar" ? "الموعد" : "Due"}: {String(item.dueDate)}
                  </span>
                )}

                {"date" in item && Boolean(item.date) && (
                  <span>{String(item.date)}</span>
                )}
              </div>
            </div>
          </div>

          <DownloadButton
            label={tx.courseDetail.download}
            fileName={item.name}
          />
        </li>
      ))}
    </ul>
  );
}

export default CourseResourceList;
