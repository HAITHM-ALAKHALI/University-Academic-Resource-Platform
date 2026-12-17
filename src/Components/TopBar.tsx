import { useEffect, useRef, useState, memo } from "react";
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  FileText,
} from "lucide-react";
import type { NavState } from "./StudentApp";
import { Badge } from "../ui/Badge";
import { IconButton } from "../ui/IconButton";
import { cn } from "../ui/cn";

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface TopBarProps {
  breadcrumbs: BreadcrumbItem[];
  title?: string;
  subtitle?: string;
  navigate?: (s: NavState) => void;
}

const initialNotifs = [
  {
    id: 1,
    text: "تم إضافة 5 محاضرات جديدة في مادة برمجة 1",
    time: "10 دقائق",
    icon: FileText,
    read: false,
  },
  {
    id: 2,
    text: "امتحان منتصف الترم القادم بعد 3 أيام",
    time: "1 ساعة",
    icon: Calendar,
    read: false,
  },
  {
    id: 3,
    text: "تم رفع حل واجب المصفوفات",
    time: "3 ساعات",
    icon: CheckCircle2,
    read: true,
  },
  {
    id: 4,
    text: "مادة جديدة متاحة: Advanced Algorithms",
    time: "أمس",
    icon: BookOpen,
    read: true,
  },
];

const NotifItem = memo(function NotifItem({
  n,
  onClick,
}: {
  n: (typeof initialNotifs)[number];
  onClick: () => void;
}) {
  const Icon = n.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "focus-ring flex w-full items-start gap-3 border-b border-line px-4 py-3 text-start transition-colors last:border-b-0 hover:bg-surface-2",
        n.read ? "bg-surface" : "bg-accent-tint",
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-accent"
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium leading-snug text-ink">
          {n.text}
        </span>
        <span className="mt-1 block text-base text-ink-3">
          منذ {n.time}
          <span className="sr-only">
            {" "}
            — {n.read ? "مقروء" : "غير مقروء"}
          </span>
        </span>
      </span>
      {!n.read && (
        <span
          aria-hidden="true"
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent"
        />
      )}
    </button>
  );
});

export default function TopBar({ breadcrumbs, title, subtitle }: TopBarProps) {
  const [showNotifs, setShowNotifs] = useState<boolean>(false);
  const [notifList, setNotifList] = useState(initialNotifs);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);

  const unread = notifList.filter((n) => !n.read).length;
  const visibleBreadcrumbs = breadcrumbs.filter((crumb) =>
    Boolean(crumb && crumb.label && crumb.label.trim()),
  );

  useEffect(() => {
    if (!showNotifs) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowNotifs(false);
        notifTriggerRef.current?.focus();
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(event.target as Node)
      ) {
        setShowNotifs(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [showNotifs]);

  return (
    <div className="relative z-30 border-b border-line bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-3 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {visibleBreadcrumbs.length > 0 && (
            <nav aria-label="مسار التنقل" className="min-w-0">
              <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                {visibleBreadcrumbs.map((crumb, index) => {
                  const isLast = index === visibleBreadcrumbs.length - 1;
                  const labelClass = cn(
                    "break-words rounded-control px-1 py-0.5 text-start text-base transition-colors",
                    isLast
                      ? "font-medium text-ink"
                      : "text-ink-2 hover:text-ink",
                  );

                  return (
                    <li
                      key={`${index}-${crumb.label}`}
                      className="flex min-w-0 items-center gap-1.5"
                    >
                      {index > 0 && (
                        <ChevronRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-ink-3 rtl:-scale-x-100"
                        />
                      )}
                      {crumb.onClick ? (
                        <button
                          type="button"
                          onClick={crumb.onClick}
                          aria-current={isLast ? "page" : undefined}
                          className={cn("focus-ring", labelClass)}
                        >
                          {crumb.label}
                        </button>
                      ) : (
                        <span
                          aria-current={isLast ? "page" : undefined}
                          className={labelClass}
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          <div ref={notifContainerRef} className="relative ms-auto">
            <IconButton
              ref={notifTriggerRef}
              label={
                showNotifs
                  ? "إغلاق الإشعارات"
                  : unread > 0
                    ? `الإشعارات (${unread})`
                    : "الإشعارات"
              }
              onClick={() => setShowNotifs((open) => !open)}
              aria-expanded={showNotifs}
              aria-controls="student-notifications"
              size="sm"
              className="relative border border-line"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unread > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-medium text-on-accent"
                >
                  {unread}
                </span>
              )}
            </IconButton>

            {showNotifs && (
              <div
                id="student-notifications"
                role="region"
                aria-labelledby="student-notifications-title"
                className="notif-dropdown absolute end-0 top-11 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-pop border border-line bg-surface shadow-[var(--shadow-pop)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h2
                      id="student-notifications-title"
                      className="text-base font-semibold text-ink"
                    >
                      الإشعارات
                    </h2>
                    {unread > 0 && (
                      <Badge
                        variant="accent"
                        size="sm"
                        className="tabular-nums"
                      >
                        {unread}
                      </Badge>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifList((prev) =>
                        prev.map((n) => ({ ...n, read: true })),
                      )
                    }
                    disabled={unread === 0}
                    className="focus-ring inline-flex items-center gap-1.5 rounded-control px-1.5 py-1 text-base font-medium text-accent transition-colors hover:bg-surface-2 disabled:pointer-events-none disabled:text-ink-3"
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    <span>تحديد الكل كمقروء</span>
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifList.map((n) => (
                    <NotifItem
                      key={n.id}
                      n={n}
                      onClick={() =>
                        setNotifList((prev) =>
                          prev.map((item) =>
                            item.id === n.id ? { ...item, read: true } : item,
                          ),
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {(title || subtitle) && (
          <div className="mt-3 border-t border-line pt-3">
            {title && (
              <p className="font-display text-xl font-semibold leading-snug text-ink">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="mt-0.5 text-base text-ink-2">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
