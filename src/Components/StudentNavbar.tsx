import { useState } from "react";
import {
  GraduationCap,
  LayoutGrid,
  Layers,
  Info,
  SlidersHorizontal,
  Menu,
  X,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import type { NavState } from "./StudentApp";
import { useTheme } from "../hooks/useTheme";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { Drawer } from "../ui/Drawer";
import { IconButton } from "../ui/IconButton";
import { cn } from "../ui/cn";

interface StudentNavbarProps {
  nav: NavState;
  navigate: (state: NavState) => void;
  onSwitchAdmin: () => void;
  onLogout?: () => void;
}

export default function StudentNavbar({
  nav,
  navigate,
  onSwitchAdmin,
  onLogout,
}: StudentNavbarProps) {
  const [showAbout, setShowAbout] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const { theme, toggleTheme } = useTheme();

  const isHomeActive = nav.screen === "home";
  const isDepartmentsActive = nav.screen === "departments";

  const themeLabel =
    theme === "dark"
      ? "التبديل إلى الوضع الفاتح"
      : "التبديل إلى الوضع الداكن";

  const handleNavigate = (targetScreen: NavState["screen"]) => {
    navigate({ screen: targetScreen });
    setMobileMenuOpen(false);
  };

  const navButtonClass = (active: boolean) =>
    cn(
      "focus-ring flex min-h-11 w-full items-center gap-3 rounded-control border-s-2 px-3 text-start text-base transition-colors",
      active
        ? "border-accent bg-accent-tint font-medium text-accent"
        : "border-transparent text-ink-2 hover:bg-surface-2 hover:text-ink",
    );

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-line bg-canvas">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNavigate("home")}
            className="focus-ring -ms-1 flex min-w-0 shrink-0 items-center gap-2.5 rounded-control p-1 text-start transition-colors"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-ink text-canvas"
            >
              <GraduationCap className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 leading-none">
              <span className="block font-display text-base font-semibold text-ink">
                دراستي
              </span>
              <span className="mt-1 hidden truncate text-base text-ink-3 sm:block">
                بوابة الموارد الأكاديمية
              </span>
            </span>
          </button>

          <nav
            aria-label="التنقل الرئيسي"
            className="mx-auto hidden items-center gap-1 lg:flex"
          >
            <button
              type="button"
              onClick={() => handleNavigate("home")}
              aria-current={isHomeActive ? "page" : undefined}
              className={cn(
                "focus-ring inline-flex h-11 items-center gap-2 rounded-control px-3 text-base transition-colors",
                isHomeActive
                  ? "bg-accent-tint font-medium text-accent"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الرئيسية</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate("departments")}
              aria-current={isDepartmentsActive ? "page" : undefined}
              className={cn(
                "focus-ring inline-flex h-11 items-center gap-2 rounded-control px-3 text-base transition-colors",
                isDepartmentsActive
                  ? "bg-accent-tint font-medium text-accent"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )}
            >
              <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>التخصصات</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAbout(true)}
              className="focus-ring inline-flex h-11 items-center gap-2 rounded-control px-3 text-base text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>عن المنصة</span>
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <IconButton
              label={themeLabel}
              onClick={toggleTheme}
              size="sm"
              className="border border-line"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </IconButton>

            {onLogout && (
              <IconButton
                label="تسجيل الخروج"
                onClick={onLogout}
                size="sm"
                className="max-sm:hidden border border-line"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </IconButton>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSwitchAdmin}
              leftIcon={
                <SlidersHorizontal
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              }
              className="border-line"
            >
              لوحة المشرف
            </Button>

            <IconButton
              label={
                mobileMenuOpen ? "إغلاق قائمة التنقل" : "فتح قائمة التنقل"
              }
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="student-mobile-nav"
              size="sm"
              className="border border-line lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </IconButton>
          </div>
        </div>
      </header>

      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="القائمة"
        description="التنقل بين صفحات بوابة الموارد الأكاديمية."
        side="start"
        closeLabel="إغلاق قائمة التنقل"
      >
        <nav id="student-mobile-nav" aria-label="التنقل في بوابة الطالب">
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => handleNavigate("home")}
                aria-current={isHomeActive ? "page" : undefined}
                className={navButtonClass(isHomeActive)}
              >
                <LayoutGrid
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>الرئيسية</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNavigate("departments")}
                aria-current={isDepartmentsActive ? "page" : undefined}
                className={navButtonClass(isDepartmentsActive)}
              >
                <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>التخصصات</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowAbout(true);
                }}
                className={navButtonClass(false)}
              >
                <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>عن المنصة</span>
              </button>
            </li>
          </ul>
        </nav>

        {onLogout && (
          <div className="mt-5 border-t border-line pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
              leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              className="w-full justify-start text-error hover:border-line-strong hover:bg-error-tint hover:text-error"
            >
              تسجيل الخروج
            </Button>
          </div>
        )}
      </Drawer>

      <Dialog
        open={showAbout}
        onClose={() => setShowAbout(false)}
        title="عن منصة دراستي"
        size="md"
        closeLabel="إغلاق نافذة التعريف"
        footer={
          <Button type="button" variant="primary" onClick={() => setShowAbout(false)}>
            إغلاق
          </Button>
        }
      >
        <div className="space-y-4 text-base leading-relaxed text-ink-2">
          <p>
            <strong className="font-semibold text-ink">دراستي</strong> هي منصة
            أكاديمية شاملة صُممت خصيصاً لمساعدة الطلاب في الوصول السريع والمنظم
            إلى كافة المقررات الدراسية، المحاضرات، الكتب والمراجع، الواجبات،
            ونماذج الامتحانات السابقة.
          </p>
          <p>
            تعتمد المنصة هيكلية واضحة تنقلك من القسم الأكاديمي إلى المستوى،
            فالفصل الدراسي، وصولاً إلى المادة المطلوبة بضغطة زر واحدة.
          </p>
        </div>
      </Dialog>
    </>
  );
}
