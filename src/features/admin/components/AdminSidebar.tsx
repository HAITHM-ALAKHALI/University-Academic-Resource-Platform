import type { ReactNode } from "react";
import {
  GraduationCap,
  ArrowRight,
  LayoutDashboard,
  FolderTree,
  Calendar,
  BookOpen,
  Users,
  FileText,
  Settings,
  ShieldCheck,
  UserCog,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Layers,
} from "lucide-react";
import type { AdminView } from "../../../types/app";
import {
  adminNavSections,
  type AdminNavIconName,
} from "../../../constants/adminNav";
import { Badge } from "../../../ui/Badge";
import { Button } from "../../../ui/Button";
import { IconButton } from "../../../ui/IconButton";
import { cn } from "../../../ui/cn";

const navIcons: Record<AdminNavIconName, ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-4 w-4 shrink-0" />,
  FolderTree: <FolderTree className="h-4 w-4 shrink-0" />,
  GraduationCap: <GraduationCap className="h-4 w-4 shrink-0" />,
  Calendar: <Calendar className="h-4 w-4 shrink-0" />,
  BookOpen: <BookOpen className="h-4 w-4 shrink-0" />,
  FileText: <FileText className="h-4 w-4 shrink-0" />,
  Users: <Users className="h-4 w-4 shrink-0" />,
  ShieldCheck: <ShieldCheck className="h-4 w-4 shrink-0" />,
  UserCog: <UserCog className="h-4 w-4 shrink-0" />,
  Settings: <Settings className="h-4 w-4 shrink-0" />,
  Layers: <Layers className="h-4 w-4 shrink-0" />,
};

export interface AdminSidebarProps {
  currentView: AdminView;
  onSelectView: (view: AdminView) => void;
  onSwitchStudent?: () => void;
  onLogout?: () => void;
  doctorsCount?: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function AdminSidebar({
  currentView,
  onSelectView,
  onSwitchStudent,
  onLogout,
  doctorsCount = 0,
  collapsed = false,
  onToggleCollapse,
}: AdminSidebarProps) {
  return (
    <aside className="flex h-full min-h-0 flex-col border-e border-line bg-surface">
      {/* Brand */}
      <div
        className={cn(
          "flex items-center gap-2.5 border-b border-line py-4",
          collapsed ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-ink text-canvas"
          >
            <GraduationCap className="h-[18px] w-[18px]" />
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-none">
              <span className="block font-display text-base font-semibold text-ink">
                دراستي
              </span>
              <span className="mt-1 block truncate text-base text-ink-3">
                لوحة الإدارة
              </span>
            </span>
          )}
        </div>

        {onToggleCollapse && !collapsed && (
          <IconButton
            label="طي القائمة"
            onClick={onToggleCollapse}
            size="sm"
            className="shrink-0"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        )}
      </div>

      {collapsed && onToggleCollapse && (
        <div className="border-b border-line p-2">
          <IconButton
            label="توسيع القائمة"
            onClick={onToggleCollapse}
            size="sm"
            className="mx-auto"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      )}

      {/* Navigation */}
      <nav
        aria-label="التنقل في لوحة الإدارة"
        className="min-h-0 flex-1 overflow-y-auto px-2 py-4"
      >
        <div className="space-y-5">
          {adminNavSections.map((section, sectionIndex) => (
            <section key={section.id} aria-labelledby={`admin-nav-${section.id}`}>
              {!collapsed ? (
                <div className="mb-1.5 flex items-baseline gap-2 px-2">
                  <span className="font-mono text-[11px] text-accent">
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>
                  <h2
                    id={`admin-nav-${section.id}`}
                    className="text-base font-medium text-ink-3"
                  >
                    {section.title}
                  </h2>
                </div>
              ) : (
                <div className="mx-auto mb-2 h-px w-8 bg-line" aria-hidden="true" />
              )}

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = currentView === item.id;
                  const badgeCount =
                    item.id === "doctors" && doctorsCount > 0
                      ? doctorsCount
                      : item.badge;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectView(item.id)}
                        title={collapsed ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "focus-ring flex min-h-11 w-full items-center gap-3 rounded-control border-s-2 px-3 text-start text-base transition-colors",
                          collapsed && "justify-center px-0",
                          isActive
                            ? "border-accent bg-accent-tint font-medium text-accent"
                            : "border-transparent text-ink-2 hover:bg-surface-2 hover:text-ink",
                        )}
                      >
                        <span
                          className={cn(
                            "shrink-0",
                            isActive ? "text-accent" : "text-ink-3",
                          )}
                          aria-hidden="true"
                        >
                          {navIcons[item.iconName]}
                        </span>
                        {!collapsed && (
                          <>
                            <span className="min-w-0 flex-1 truncate">
                              {item.label}
                            </span>
                            {badgeCount && badgeCount > 0 ? (
                              <Badge
                                size="sm"
                                variant={isActive ? "accent" : "neutral"}
                                className="shrink-0 tabular-nums"
                              >
                                {badgeCount}
                              </Badge>
                            ) : null}
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </nav>

      {/* Footer actions */}
      {(onSwitchStudent || onLogout) && (
        <div className="space-y-2 border-t border-line p-3">
          {onSwitchStudent && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSwitchStudent}
              aria-label="العودة لواجهة الطالب"
              className={cn("w-full", collapsed ? "px-0" : "justify-start")}
              leftIcon={
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              }
            >
              {!collapsed && "العودة لواجهة الطالب"}
            </Button>
          )}

          {onLogout && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onLogout}
              aria-label="تسجيل الخروج"
              className={cn(
                "w-full text-error hover:bg-error-tint hover:text-error",
                collapsed ? "px-0" : "justify-start",
              )}
              leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
            >
              {!collapsed && "تسجيل الخروج"}
            </Button>
          )}
        </div>
      )}
    </aside>
  );
}

export default AdminSidebar;
