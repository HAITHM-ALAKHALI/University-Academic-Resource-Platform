import type { ReactNode } from "react";
import { FileText, Users, RotateCcw, TrendingUp } from "lucide-react";
import type { AdminNotificationItem } from "../../../constants/adminNav";
import { cn } from "../../../ui/cn";

export interface NotificationDropdownProps {
  notifications: AdminNotificationItem[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onSelectNotification: (id: number) => void;
}

const iconMap: Record<string, ReactNode> = {
  FileText: <FileText className="h-4 w-4" aria-hidden="true" />,
  Users: <Users className="h-4 w-4" aria-hidden="true" />,
  RotateCcw: <RotateCcw className="h-4 w-4" aria-hidden="true" />,
  TrendingUp: <TrendingUp className="h-4 w-4" aria-hidden="true" />,
};

export function NotificationDropdown({
  notifications,
  unreadCount,
  onMarkAllRead,
  onSelectNotification,
}: NotificationDropdownProps) {
  return (
    <div
      id="admin-notifications"
      role="region"
      aria-label="الإشعارات"
      className="absolute end-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-panel border border-line bg-surface shadow-[var(--shadow-pop)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <span className="text-base font-medium text-ink">
          الإشعارات
          <span className="ms-1 font-mono text-sm text-ink-3">
            ({unreadCount})
          </span>
        </span>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="focus-ring rounded-control text-base text-accent hover:text-accent-hover"
        >
          تحديد الكل كمقروء
        </button>
      </div>

      <div className="max-h-80 divide-y divide-line overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="px-4 py-8 text-center text-base text-ink-3">
            لا توجد إشعارات حالياً.
          </p>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => onSelectNotification(notification.id)}
              className={cn(
                "focus-ring flex w-full items-start gap-3 px-3 py-3 text-start transition-colors hover:bg-surface-2",
                !notification.read && "bg-accent-tint",
              )}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 text-accent">
                {iconMap[notification.iconName] || (
                  <FileText className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base leading-snug text-ink">
                  {notification.text}
                </span>
                <span className="mt-1 block font-mono text-xs text-ink-3">
                  منذ {notification.time}
                </span>
              </span>
              {!notification.read && (
                <span
                  aria-label="غير مقروء"
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent"
                />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default NotificationDropdown;
