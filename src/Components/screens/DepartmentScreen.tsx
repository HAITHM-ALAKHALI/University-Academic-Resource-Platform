import { useState } from "react";
import { ChevronRight, FolderTree, Search } from "lucide-react";
import type { NavState } from "../StudentApp";
import TopBar from "../TopBar";
import { departmentsData } from "../../constants/academicData";
import { Button } from "../../ui/Button";
import { EmptyState } from "../../ui/EmptyState";
import { PageHeader } from "../../ui/PageHeader";
import { SearchInput } from "../../ui/SearchInput";

export const departments = departmentsData;

interface Props {
  nav: NavState;
  navigate: (s: NavState) => void;
}

export default function DepartmentScreen({ navigate }: Props) {
  const [search, setSearch] = useState("");
  const filtered = departmentsData.filter(
    (d) =>
      d.name.includes(search) ||
      d.nameEn.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-canvas text-ink">
      <TopBar
        breadcrumbs={[
          { label: "الرئيسية", onClick: () => navigate({ screen: "home" }) },
          { label: "الأقسام" },
        ]}
      />
      <div className="mx-auto max-w-7xl space-y-6 p-6 sm:p-8">
        <PageHeader
          eyebrow="دليل الأقسام"
          title="الأقسام الأكاديمية"
          description="اختر التخصص الأكاديمي للمتابعة."
        />

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="ابحث عن قسم..."
          aria-label="ابحث عن قسم"
          containerClassName="sm:max-w-md"
        />

        {filtered.length > 0 ? (
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((dept) => (
              <li key={dept.id} className="bg-surface">
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      screen: "levels",
                      department: {
                        id: dept.id,
                        name: dept.name,
                        nameEn: dept.nameEn,
                        color: dept.color,
                        icon: dept.icon,
                      },
                    })
                  }
                  className="focus-ring group flex h-full w-full flex-col bg-surface p-5 text-start transition-colors hover:bg-surface-2"
                >
                  <span className="flex w-full items-start justify-between gap-3">
                    <span className="font-mono text-xs text-accent">
                      {String(dept.id).padStart(2, "0")}
                    </span>
                    <span className="border border-line px-2 py-0.5 font-mono text-xs font-medium text-ink-3">
                      {dept.nameEn}
                    </span>
                  </span>

                  <span className="mt-5 block flex-1">
                    <span className="block break-words font-display text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                      {dept.name}
                    </span>
                    {dept.desc && (
                      <span className="mt-1 block break-words text-base text-ink-2">
                        {dept.desc}
                      </span>
                    )}
                  </span>

                  <span className="mt-5 flex w-full items-center justify-between gap-3 border-t border-line pt-3">
                    <span className="text-base font-medium text-accent">
                      استعراض المستويات
                    </span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={
              search.trim() ? (
                <Search className="h-6 w-6" aria-hidden="true" />
              ) : (
                <FolderTree className="h-6 w-6" aria-hidden="true" />
              )
            }
            title={search.trim() ? "لا توجد أقسام مطابقة" : "لا توجد أقسام لعرضها"}
            description={
              search.trim()
                ? "جرّب كلمة بحث أخرى أو امسح البحث لعرض جميع الأقسام."
                : "لم تتوفر أقسام أكاديمية حالياً."
            }
            action={
              search ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSearch("")}
                >
                  مسح البحث
                </Button>
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
