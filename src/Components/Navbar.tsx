import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  ArrowRight,
  GraduationCap,
  Globe,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import type { Lang, Page } from "../types/app";
import { t } from "../data";
import { cn } from "../ui/cn";
import { IconButton } from "../ui/IconButton";
import { useTheme } from "../hooks/useTheme";

export interface NavbarProps {
  lang: Lang;
  setLang: Dispatch<SetStateAction<Lang>>;
  setPage?: Dispatch<SetStateAction<Page>>;
  onSwitchAdmin?: () => void;
  onLogout?: () => void;
  currentPage?: string;
}

interface NavItem {
  page: Page;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export default function Navbar({
  lang,
  setLang,
  setPage,
  onSwitchAdmin,
  onLogout,
  currentPage = "landing",
}: NavbarProps) {
  const tx = t[lang] || t.ar;
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const navLabel = lang === "ar" ? "التنقل الرئيسي" : "Main navigation";

  const handleNav = (targetPage: Page) => {
    setOpen(false);
    if (setPage) setPage(targetPage);
  };

  const handleAdminClick = () => {
    setOpen(false);
    if (onSwitchAdmin) {
      onSwitchAdmin();
    } else if (setPage) {
      // زر لوحة المشرف يفتح صفحة تسجيل الدخول، وليس اللوحة مباشرة.
      setPage("login");
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const items: NavItem[] = [
    {
      page: "landing",
      label: tx.nav.home,
      isActive: currentPage === "landing",
      onClick: () => handleNav("landing"),
    },
    {
      page: "course",
      label: tx.nav.courses,
      isActive: currentPage === "course",
      onClick: () => handleNav("course"),
    },
    {
      page: "login",
      label: tx.nav.admin,
      isActive: currentPage === "login" || currentPage === "admin",
      onClick: handleAdminClick,
    },
  ];

  const themeLabel =
    theme === "dark"
      ? lang === "ar"
        ? "التبديل إلى الوضع الفاتح"
        : "Switch to light theme"
      : lang === "ar"
        ? "التبديل إلى الوضع الداكن"
        : "Switch to dark theme";

  const logoutLabel = lang === "ar" ? "تسجيل الخروج" : "Log out";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Wordmark */}
        <button
          type="button"
          onClick={() => handleNav("landing")}
          className="focus-ring -ms-1 flex min-w-0 items-center gap-2.5 rounded-control px-1 py-1"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-ink text-canvas"
          >
            <GraduationCap className="h-[18px] w-[18px]" />
          </span>
          <span className="flex min-w-0 flex-col items-start text-start leading-none">
            <span className="font-display text-base font-semibold text-ink">
              دراستي
            </span>
            <span className="mt-1 hidden truncate font-mono text-[10px] text-ink-3 sm:block">
              {tx.hero.badge}
            </span>
          </span>
        </button>

        {/* Desktop navigation */}
        <nav aria-label={navLabel} className="mx-auto hidden items-center gap-7 lg:flex">
          {items.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={item.onClick}
              aria-current={item.isActive ? "page" : undefined}
              className={cn(
                "focus-ring rounded-control border-b-2 pb-0.5 pt-1 text-sm transition-colors",
                item.isActive
                  ? "border-accent font-medium text-ink"
                  : "border-transparent text-ink-2 hover:border-line-strong hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Controls */}
        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-control border border-line px-2.5 text-xs font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
            aria-label={
              lang === "ar" ? "تبديل اللغة إلى الإنجليزية" : "Switch language to Arabic"
            }
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {lang === "ar" ? "English" : "العربية"}
            </span>
          </button>

          <IconButton label={themeLabel} onClick={toggleTheme} size="sm">
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </IconButton>

          {onLogout && (
            <IconButton label={logoutLabel} onClick={onLogout} size="sm">
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </IconButton>
          )}

          <IconButton
            label={
              open
                ? lang === "ar"
                  ? "إغلاق القائمة"
                  : "Close menu"
                : lang === "ar"
                  ? "فتح القائمة"
                  : "Open menu"
            }
            aria-expanded={open}
            aria-controls="public-nav-mobile"
            onClick={() => setOpen((value) => !value)}
            size="sm"
            className="lg:hidden"
          >
            {open ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </IconButton>
        </div>
      </div>

      {/* Mobile navigation */}
      {open && (
        <div id="public-nav-mobile" className="border-t border-line bg-canvas lg:hidden">
          <nav
            aria-label={navLabel}
            className="mx-auto max-w-6xl px-4 py-1 sm:px-6"
          >
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={item.onClick}
                    aria-current={item.isActive ? "page" : undefined}
                    className={cn(
                      "focus-ring flex w-full items-center justify-between gap-3 py-3 text-start text-sm transition-colors",
                      item.isActive
                        ? "font-medium text-ink"
                        : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {item.label}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 text-ink-3 rtl:-scale-x-100"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
