import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderTree,
  TrendingUp,
  Users,
} from "lucide-react";
import type { AdminView } from "../../../types/app";
import { Alert } from "../../../ui/Alert";
import { Badge } from "../../../ui/Badge";
import { PageHeader } from "../../../ui/PageHeader";
import { cn } from "../../../ui/cn";

export interface AdminDashboardViewProps {
  setView: (v: AdminView) => void;
  doctorsCount?: number;
}

export function AdminDashboardView({
  setView,
  doctorsCount = 6,
}: AdminDashboardViewProps) {
  const stats: Array<{
    label: string;
    value: string;
    icon: ReactNode;
    trend: string;
    view: AdminView;
  }> = [
    {
      label: "الأقسام",
      value: "128",
      icon: <FolderTree className="h-4 w-4" aria-hidden="true" />,
      trend: "+8",
      view: "departments",
    },
    {
      label: "المواد",
      value: "620",
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
      trend: "+18",
      view: "courses",
    },
    {
      label: "الدكاترة",
      value: String(doctorsCount),
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      trend: "+3",
      view: "doctors",
    },
    {
      label: "المحتوى والملفات",
      value: "8.4K",
      icon: <FileText className="h-4 w-4" aria-hidden="true" />,
      trend: "+124",
      view: "content_management",
    },
    {
      label: "مدراء النظام",
      value: "4",
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      trend: "+1",
      view: "system_admins",
    },
  ];

  const quickActions: Array<{
    label: string;
    icon: ReactNode;
    view: AdminView;
  }> = [
    {
      label: "إضافة مادة",
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
      view: "courses",
    },
    {
      label: "إدارة الدكاترة",
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      view: "doctors",
    },
    {
      label: "إدارة المحتوى",
      icon: <FileText className="h-4 w-4" aria-hidden="true" />,
      view: "content_management",
    },
  ];

  const activity = [
    {
      action: "تم رفع ملف جديد",
      detail: "Lecture 12 - Review.pdf",
      time: "2 دقائق",
      icon: <FileText className="h-4 w-4" aria-hidden="true" />,
    },
    {
      action: "مستخدم جديد",
      detail: "محمد أحمد انضم للمنصة",
      time: "15 دقيقة",
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
    },
    {
      action: "تم إضافة مادة",
      detail: "Advanced Algorithms — CS Year 4",
      time: "1 ساعة",
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
    },
    {
      action: "تعديل قسم",
      detail: "تحديث معلومات قسم الذكاء الاصطناعي",
      time: "2 ساعة",
      icon: <FolderTree className="h-4 w-4" aria-hidden="true" />,
    },
    {
      action: "تقرير أسبوعي",
      detail: "تم إنشاء التقرير الأسبوعي تلقائياً",
      time: "5 ساعات",
      icon: <TrendingUp className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const topCourses = [
    { name: "برمجة 1", dept: "CS", downloads: 1240 },
    { name: "هياكل البيانات", dept: "CS", downloads: 980 },
    { name: "رياضيات", dept: "Math", downloads: 870 },
    { name: "قواعد البيانات", dept: "IT", downloads: 760 },
    { name: "الذكاء الاصطناعي", dept: "AI", downloads: 680 },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="لوحة التحكم"
        title="نظرة عامة على الأرشيف"
        actions={<Badge variant="info">بيانات توضيحية</Badge>}
      />

      <Alert tone="info" title="بيانات العرض التوضيحي">
        القيم والأنشطة والترتيبات والمساحة المعروضة في هذه الصفحة توضيحية فقط،
        وليست بيانات تشغيلية حقيقية.
      </Alert>

      {/* Figures */}
      <section aria-label="المؤشرات العامة">
        <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-5">
          {stats.map((stat, index) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => setView(stat.view)}
              className={cn(
                "focus-ring group bg-canvas p-4 text-start transition-colors hover:bg-surface-2",
                index === stats.length - 1 && "col-span-2 lg:col-span-1",
              )}
            >
              <span className="flex items-center gap-2 font-mono text-[11px] text-ink-3">
                <span className="text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="truncate font-sans text-base">
                  {stat.label}
                </span>
              </span>
              <span className="mt-3 block font-display text-3xl font-semibold tabular-nums text-ink">
                <span dir="ltr">{stat.value}</span>
              </span>
              <span className="mt-1 flex items-center gap-1.5 font-mono text-xs text-accent">
                <span dir="ltr">{stat.trend}</span>
                <span className="font-sans text-base text-ink-3">هذا الشهر</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Quick actions */}
      <section aria-labelledby="admin-quick-actions">
        <h2
          id="admin-quick-actions"
          className="mb-2 font-display text-lg font-semibold text-ink"
        >
          إجراءات سريعة
        </h2>
        <ol className="divide-y divide-line border-y border-line">
          {quickActions.map((action, index) => (
            <li key={action.label}>
              <button
                type="button"
                onClick={() => setView(action.view)}
                className="focus-ring group flex min-h-12 w-full items-center gap-3 py-3 text-start transition-colors hover:bg-surface-2"
              >
                <span className="w-7 shrink-0 font-mono text-[11px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="shrink-0 text-ink-3" aria-hidden="true">
                  {action.icon}
                </span>
                <span className="min-w-0 flex-1 text-base font-medium text-ink">
                  {action.label}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-accent rtl:-scale-x-100"
                />
              </button>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity */}
        <section
          aria-labelledby="admin-activity"
          className="border border-line bg-surface lg:col-span-2"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2
              id="admin-activity"
              className="font-display text-lg font-semibold text-ink"
            >
              آخر الأنشطة والعمليات
            </h2>
            <Badge variant="neutral">اليوم</Badge>
          </div>

          <ol className="divide-y divide-line">
            {activity.map((item, index) => (
              <li
                key={item.action}
                className="flex items-start gap-3 px-4 py-3.5"
              >
                <span className="w-7 shrink-0 pt-1 font-mono text-[11px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 text-accent">
                  {item.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium text-ink">
                    {item.action}
                  </p>
                  <p className="mt-0.5 text-base text-ink-2">{item.detail}</p>
                </div>
                <span className="ms-auto shrink-0 font-mono text-xs text-ink-3">
                  منذ {item.time}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Rankings and storage */}
        <div className="space-y-6">
          <section
            aria-labelledby="admin-top-courses"
            className="border border-line bg-surface"
          >
            <div className="border-b border-line px-4 py-3">
              <h2
                id="admin-top-courses"
                className="font-display text-lg font-semibold text-ink"
              >
                أكثر المواد تحميلاً
              </h2>
            </div>

            <ol className="space-y-4 px-4 py-4">
              {topCourses.map((course, index) => (
                <li key={course.name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="font-mono text-[11px] text-accent">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate text-base text-ink">
                        {course.name}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {course.dept}
                      </Badge>
                    </div>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-ink-3">
                      {course.downloads.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden bg-surface-2">
                    <div
                      className="h-full bg-accent"
                      style={{ width: `${(course.downloads / 1240) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby="admin-storage"
            className="border border-line bg-surface p-4"
          >
            <h2
              id="admin-storage"
              className="font-display text-lg font-semibold text-ink"
            >
              المساحة المستخدمة
            </h2>
            <div className="mt-3 flex items-baseline justify-between gap-3" dir="ltr">
              <span className="font-mono text-base tabular-nums text-ink">
                42.6 GB
              </span>
              <span className="font-mono text-xs tabular-nums text-ink-3">
                / 100 GB
              </span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden bg-surface-2">
              <div className="h-full w-[42.6%] bg-accent" />
            </div>
            <p className="mt-2 text-base text-ink-2">
              57.4 GB متبقية للتخزين السحابي — قيمة توضيحية.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardView;
