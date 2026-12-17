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
      className="mt-8 grid w-full min-w-0 self-stretch grid-cols-1 gap-2 border-b border-line pb-2"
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
              "focus-ring -mb-px flex w-full min-w-0 self-stretch items-center justify-between gap-2 border-b-2 pb-3 pt-1 text-sm transition-colors",
              isActive
                ? "border-accent font-semibold text-ink"
                : "border-transparent text-ink-2 hover:text-ink",
            )}
          >
            <span className="min-w-0 truncate text-start">
              {tx.courseDetail.tabs[idx]}
            </span>

            <span
              className={cn(
                "inline-flex size-7 shrink-0 items-center justify-center rounded-control border font-mono text-[10px] tabular-nums",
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
