import { useEffect } from "react";
import { Bell, LogOut, Menu, Moon, Sun } from "lucide-react";
import type { AdminView } from "../../../types/app";
import {
  adminNavItems,
  type AdminNotificationItem,
} from "../../../constants/adminNav";
import NotificationDropdown from "./NotificationDropdown";
import { IconButton } from "../../../ui/IconButton";
import { useTheme } from "../../../hooks/useTheme";

export interface AdminHeaderProps {
  currentView: AdminView;
  showNotifications: boolean;
  onToggleNotifications: () => void;
  notifications: AdminNotificationItem[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onSelectNotification: (id: number) => void;
  onLogout?: () => void;
  onMenu?: () => void;
}

export function AdminHeader({
  currentView,
  showNotifications,
  onToggleNotifications,
  notifications,
  unreadCount,
  onMarkAllRead,
  onSelectNotification,
  onLogout,
  onMenu,
}: AdminHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const currentNav = adminNavItems.find((item) => item.id === currentView);

  useEffect(() => {
    if (!showNotifications) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onToggleNotifications();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showNotifications, onToggleNotifications]);

  const themeLabel =
    theme === "dark"
      ? "التبديل إلى الوضع الفاتح"
      : "التبديل إلى الوضع الداكن";

  return (
    <header
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:px-8"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex min-w-0 items-center gap-2">
        {onMenu && (
          <IconButton
            label="فتح قائمة التنقل"
            onClick={onMenu}
            size="sm"
            className="lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        )}

        <div className="min-w-0">
          <p className="truncate font-mono text-base leading-tight text-ink-3">
            دراستي / لوحة الإدارة
          </p>
          <h1 className="truncate font-display text-base font-semibold text-ink">
            {currentNav?.label || "لوحة التحكم"}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <IconButton label={themeLabel} onClick={toggleTheme} size="sm">
          {theme === "dark" ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </IconButton>

        <div className="relative">
          <IconButton
            label={
              showNotifications
                ? "إغلاق الإشعارات"
                : `الإشعارات${unreadCount > 0 ? ` (${unreadCount})` : ""}`
            }
            onClick={onToggleNotifications}
            aria-expanded={showNotifications}
            aria-controls="admin-notifications"
            size="sm"
            className="relative"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-medium text-on-accent"
              >
                {unreadCount}
              </span>
            )}
          </IconButton>

          {showNotifications && (
            <NotificationDropdown
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkAllRead={onMarkAllRead}
              onSelectNotification={onSelectNotification}
            />
          )}
        </div>

        {onLogout && (
          <IconButton label="تسجيل الخروج" onClick={onLogout} size="sm">
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        )}
      </div>
    </header>
  );
}

export default AdminHeader;
