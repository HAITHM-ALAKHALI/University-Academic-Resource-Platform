import type { Lang } from "../../../types/app";
import { t } from "../../../data";
import { cn } from "../../../ui/cn";
import { tabKeys, type TabKey } from "./tabKeys";

export interface CourseResourceTabsProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  lang: Lang;
  tabCounts: Record<TabKey, number>;
}

export function CourseResourceTabs({
  activeTab,
  onSelectTab,
  lang,
  tabCounts,
}: CourseResourceTabsProps) {
  const tx = t[lang] || t.ar;

  return (
    <div
      role="group"
      aria-label={lang === "ar" ? "تصنيفات الموارد" : "Resource categories"}
      className="mt-8 flex gap-6 overflow-x-auto border-b border-line"
    >
      {tabKeys.map((tab, idx) => {
        const isActive = activeTab === tab;
        const count = tabCounts[tab] || 0;

        return (
          <button
            key={tab}
            type="button"
            onClick={() => onSelectTab(tab)}
            aria-pressed={isActive}
            className={cn(
              "focus-ring -mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 pt-1 text-sm transition-colors",
              isActive
                ? "border-accent font-semibold text-ink"
                : "border-transparent text-ink-2 hover:text-ink",
            )}
          >
            <span>{tx.courseDetail.tabs[idx]}</span>
            <span
              className={cn(
                "rounded-control border px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                isActive
                  ? "border-line bg-accent-tint text-accent"
                  : "border-line text-ink-3",
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default CourseResourceTabs;
