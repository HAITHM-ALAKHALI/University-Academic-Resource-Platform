import { useState, useMemo, lazy, Suspense } from "react";
import { courses } from "./data";
import type { Page, Lang } from "./types/app";
import { useAuth } from "./hooks/useAuth";

export type { Page } from "./types/app";

const StudentApp = lazy(() => import("./features/student/StudentApp"));
const AdminApp = lazy(() => import("./features/admin/AdminApp"));
const LandingPage = lazy(() => import("./pages/LandingPage"));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
      <div className="text-center">
        <div className="loading-spinner mx-auto mb-4" />
        <div className="text-xs font-medium text-[var(--text-muted)]">
          جاري التحميل...
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // إدارة الجلسة والمصادقة عبر الـ hook المحدث
  const {
    mode,
    setMode,
    handleLoginSuccess,
    handleLogout,
    isAuthenticated,
  } = useAuth();

  const [page, setPage] = useState<Page>("landing");
  const [dark, setDark] = useState<boolean>(true);
  const [lang, setLang] = useState<Lang>("ar");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("c1");

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || courses[0],
    [selectedCourseId],
  );

  const handleOpenCourse = (id: string) => {
    setSelectedCourseId(id);
    setPage("course");
    setMode("pages");
  };

  const handleOpenLogin = () => {
    if (isAuthenticated) {
      setMode("admin");
    } else {
      setMode("pages");
      setPage("login");
    }
  };

  const handleUserLogout = () => {
    handleLogout();
    setPage("landing");
  };

  // الحماية: جلسة بنمط المشرف دون بيانات اعتماد صالحة تعرض شاشة الدخول عبر فرع
  // الصفحات. نستنتج المسار الفعّال أثناء العرض بدلاً من تحديث الحالة أثناء
  // الـ render، لأن ذلك يُحدّث AuthProvider أثناء عرض App (تحذير React).
  const needsAdminLogin = mode === "admin" && !isAuthenticated;
  const effectiveMode = needsAdminLogin ? "pages" : mode;
  const effectivePage = needsAdminLogin ? "login" : page;

  // 1. عرض واجهة الطالب
  if (effectiveMode === "student") {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
        <Suspense fallback={<LoadingFallback />}>
          <StudentApp
            onSwitchAdmin={handleOpenLogin}
            onLogout={isAuthenticated ? handleUserLogout : undefined}
          />
        </Suspense>
      </div>
    );
  }

  // 2. عرض لوحة المشرف بعد تسجيل الدخول (حماية مشروطة بالـ Token)
  // الجلسات غير المصادقة تُعرض كشاشة دخول عبر فرع الصفحات أدناه (effectivePage).
  if (effectiveMode === "admin") {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
        <Suspense fallback={<LoadingFallback />}>
          <AdminApp
            onSwitchStudent={() => setMode("student")}
            onLogout={handleUserLogout}
          />
        </Suspense>
      </div>
    );
  }

  // 3. عرض الصفحات العامة والتسجيل (mode === "pages")
  return (
    <div
      className={`min-h-screen ${
        dark
          ? "bg-[var(--bg-base)] text-[var(--text-primary)]"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      <Suspense fallback={<LoadingFallback />}>
        {effectivePage === "landing" && (
          <LandingPage
            dark={dark}
            lang={lang}
            setDark={setDark}
            setLang={setLang}
            setPage={setPage}
            openCourse={handleOpenCourse}
            onOpenLogin={handleOpenLogin}
            onLogout={isAuthenticated ? handleUserLogout : undefined}
          />
        )}

        {effectivePage === "course" && (
          <CourseDetailPage
            dark={dark}
            lang={lang}
            setDark={setDark}
            setLang={setLang}
            setPage={setPage}
            course={selectedCourse}
            openCourse={handleOpenCourse}
            onLogout={isAuthenticated ? handleUserLogout : undefined}
          />
        )}

        {effectivePage === "login" && (
          <AdminLogin
            onLoginSuccess={(user) => {
              handleLoginSuccess(user);
            }}
            onBackToHome={() => {
              setMode("student");
              setPage("landing");
            }}
          />
        )}

        {effectivePage === "admin" &&
          (isAuthenticated ? (
            <AdminDashboard
              dark={dark}
              lang={lang}
              setDark={setDark}
              setLang={setLang}
              setPage={setPage}
              onLogout={handleUserLogout}
            />
          ) : (
            <AdminLogin
              onLoginSuccess={(user) => {
                handleLoginSuccess(user);
              }}
              onBackToHome={() => {
                setMode("student");
                setPage("landing");
              }}
            />
          ))}
      </Suspense>
    </div>
  );
}
