import { useState, lazy, Suspense, useCallback } from "react";
import StudentNavbar from "../../Components/StudentNavbar";
import type { NavState } from "../../types/app";
import { useTheme } from "../../hooks/useTheme";
import { Spinner } from "../../ui/Spinner";
import { cn } from "../../ui/cn";

export type { NavState } from "../../types/app";

const HomeScreen = lazy(() => import("../../Components/screens/HomeScreen"));
const DepartmentScreen = lazy(
  () => import("../../Components/screens/DepartmentScreen"),
);
const LevelScreen = lazy(() => import("../../Components/screens/LevelScreen"));
const SemesterScreen = lazy(
  () => import("../../Components/screens/SemesterScreen"),
);
const CoursesScreen = lazy(
  () => import("../../Components/screens/CoursesScreen"),
);
const CourseDetailScreen = lazy(() => import("./screens/CourseDetailScreen"));

export interface StudentAppProps {
  onSwitchAdmin: () => void;
  onLogout?: () => void;
}

function ScreenLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner label="جارٍ التحميل…" />
    </div>
  );
}

export default function StudentApp({
  onSwitchAdmin,
  onLogout,
}: StudentAppProps) {
  const [nav, setNav] = useState<NavState>({ screen: "home" });
  const { theme } = useTheme();

  const navigate = useCallback((state: NavState) => setNav(state), []);

  const renderScreen = () => {
    switch (nav.screen) {
      case "home":
        return <HomeScreen navigate={navigate} />;
      case "departments":
        return <DepartmentScreen nav={nav} navigate={navigate} />;
      case "levels":
        return <LevelScreen nav={nav} navigate={navigate} />;
      case "semesters":
        return <SemesterScreen nav={nav} navigate={navigate} />;
      case "courses":
        return <CoursesScreen nav={nav} navigate={navigate} />;
      case "course-detail":
        return <CourseDetailScreen nav={nav} navigate={navigate} />;
      default:
        return <HomeScreen navigate={navigate} />;
    }
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="flex min-h-screen flex-col bg-canvas font-arabic text-start text-ink"
    >
      <StudentNavbar
        nav={nav}
        navigate={navigate}
        onSwitchAdmin={onSwitchAdmin}
        onLogout={onLogout}
      />
      {/* Transitional backdrop: the WU-2/WU-3 screens still use hard-coded
          light text, so keep the content viewport dark in light mode until
          those screens are migrated to R0 tokens. */}
      <main
        className={cn(
          "min-h-[calc(100vh-4rem)] w-full flex-1",
          theme === "light" ? "bg-ink" : "bg-canvas",
        )}
      >
        <Suspense fallback={<ScreenLoader />}>{renderScreen()}</Suspense>
      </main>
    </div>
  );
}
