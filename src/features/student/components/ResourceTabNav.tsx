import {
  BookOpen,
  Calendar,
  Check,
  Code2,
  FileText,
  Globe,
  Video,
} from "lucide-react";
import type { ResourceType } from "../../../types/academic";
import { cn } from "../../../ui/cn";

export interface TabDef {
  id: ResourceType;
  label: string;
  icon: string;
}

export const tabDefs: TabDef[] = [
  { id: "lectures", label: "المحاضرات", icon: "📄" },
  { id: "books", label: "الكتب والمراجع", icon: "📕" },
  { id: "exams", label: "الامتحانات السابقة", icon: "📋" },
  { id: "videos", label: "المقاطع والشروحات", icon: "🎬" },
  { id: "projects", label: "المشاريع والواجبات", icon: "🗂" },
  { id: "external", label: "مصادر خارجية", icon: "🌐" },
];

const tabIcons: Record<ResourceType, typeof FileText> = {
  lectures: FileText,
  books: BookOpen,
  exams: Calendar,
  videos: Video,
  projects: Code2,
  external: Globe,
};

export interface ResourceTabNavProps {
  activeTab: ResourceType;
  onSelectTab: (tab: ResourceType) => void;
  tabCounts: Record<string, number>;
}

export function ResourceTabNav({
  activeTab,
  onSelectTab,
  tabCounts,
}: ResourceTabNavProps) {
  return (
    <aside className="h-fit w-full shrink-0 rounded-panel border border-line bg-surface p-2 text-ink md:w-64 lg:w-72">
      <div
        role="group"
        aria-label="تصنيفات الموارد"
        className="flex flex-wrap gap-1.5 md:flex-col md:gap-1"
      >
        {tabDefs.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = tabCounts[tab.id] || 0;
          const Icon = tabIcons[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-pressed={isActive}
              className={cn(
                "focus-ring flex min-h-11 items-center justify-between gap-2 rounded-control border px-3 py-2 text-start text-base transition-colors md:w-full",
                isActive
                  ? "border-accent bg-accent-tint font-medium text-accent"
                  : "border-line bg-surface text-ink-2 hover:border-line-strong hover:bg-surface-2 hover:text-ink",
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="break-words">{tab.label}</span>
              </span>

              <span className="flex shrink-0 items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex min-w-6 items-center justify-center rounded-control px-2 py-0.5 font-mono text-xs tabular-nums",
                    isActive
                      ? "bg-accent text-on-accent"
                      : "border border-line bg-surface-2 text-ink-3",
                  )}
                >
                  <span className="sr-only">عدد العناصر: </span>
                  {count}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-4 w-4 shrink-0 items-center justify-center"
                >
                  {isActive && <Check className="h-4 w-4" />}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

export default ResourceTabNav;
