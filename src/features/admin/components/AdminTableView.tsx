import { useState } from "react";
import { Inbox, Pencil, Plus, Trash2 } from "lucide-react";
import type { AdminView } from "../../../types/app";
import type { SemesterEntity } from "../../../types/api";
import { adminNavItems } from "../../../constants/adminNav";
import { useDepartments } from "../../../hooks/useDepartments";
import { useCourses } from "../../../hooks/useCourses";
import { useLevels } from "../../../hooks/useLevels";
import { useSemesters } from "../../../hooks/useSemesters";
import { useDoctors } from "../../../hooks/useDoctors";
import { useCourseOfferings } from "../../../hooks/useCourseOfferings";
import { useCourseDoctors } from "../../../hooks/useCourseDoctors";
import { Alert } from "../../../ui/Alert";
import { Badge } from "../../../ui/Badge";
import { Button } from "../../../ui/Button";
import { EmptyState } from "../../../ui/EmptyState";
import { IconButton } from "../../../ui/IconButton";
import { PageHeader } from "../../../ui/PageHeader";
import { SearchInput } from "../../../ui/SearchInput";
import { Spinner } from "../../../ui/Spinner";
import { Table } from "../../../ui/Table";

export interface AdminTableViewProps {
  view: AdminView;
  onAdd: () => void;
  onEdit: (row: string[]) => void;
  onDelete: (id: string, name?: string) => void;
}

/**
 * Resolves a semester by display name only when the match is unambiguous.
 *
 * Used for presentation only. Identifiers are never derived from names.
 */
function resolveUniqueSemester(
  semesters: SemesterEntity[],
  semesterName: string,
): SemesterEntity | undefined {
  if (!semesterName) return undefined;

  const matches = semesters.filter(
    (semester) => semester.name === semesterName,
  );

  return matches.length === 1 ? matches[0] : undefined;
}

export function AdminTableView({
  view,
  onAdd,
  onEdit,
  onDelete,
}: AdminTableViewProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const {
    departments,
    loading: isDeptLoading,
    error: deptError,
  } = useDepartments();
  const {
    courses,
    loading: isCourseLoading,
    error: courseError,
  } = useCourses();
  const { levels, loading: isLevelLoading, error: levelError } = useLevels();
  const {
    semesters,
    loading: isSemesterLoading,
    error: semesterError,
  } = useSemesters();
  const {
    doctorsList,
    loading: isDoctorLoading,
    error: doctorError,
  } = useDoctors();
  const {
    offerings,
    loading: isCourseOfferingsLoading,
    error: courseOfferingsError,
  } = useCourseOfferings();
  const {
    assignments,
    loading: isCourseDocLoading,
    error: courseDocError,
  } = useCourseDoctors();

  // Data preparation is unchanged from the legacy table: rows remain string[][].
  const data = (() => {
    if (view === "departments") {
      return {
        headers: ["المعرف", "اسم القسم", "الكود", "الإجراءات"],
        rows: departments.map((d) => [
          String(d.department_id),
          d.name,
          d.code,
          "",
        ]),
      };
    }

    if (view === "courses") {
      return {
        headers: [
          "المعرف",
          "رمز المادة",
          "الاسم بالعربي",
          "الاسم بالإنجليزي",
          "الساعات",
          "الإجراءات",
        ],
        rows: courses.map((c) => [
          String(c.course_id),
          c.course_code,
          c.course_name_ar,
          c.course_name_en,
          String(c.credit_hours),
          "",
        ]),
      };
    }

    if (view === "levels") {
      return {
        headers: ["المعرف", "اسم المستوى", "رقم المستوى", "القسم", "الإجراءات"],
        rows: levels.map((l) => {
          const levelTitle =
            l.name ||
            (l.level_number ? `المستوى ${l.level_number}` : "#");

          const deptName =
            l.department_name ||
            l.department?.name ||
            departments.find((d) => d.department_id === l.department_id)
              ?.name ||
            "";

          return [
            String(l.level_id),
            levelTitle,
            String(l.level_number ?? ""),
            deptName,
            "",
          ];
        }),
      };
    }

    if (view === "semesters") {
      return {
        headers: [
          "المعرف",
          "اسم الترم",
          "رقم الترم",
          "السنة الأكاديمية",
          "المستوى / القسم",
          "الإجراءات",
        ],
        rows: semesters.map((s) => {
          const matchedLevel = levels.find(
            (level) => level.level_id === s.level_id,
          );
          const matchedDept = matchedLevel
            ? departments.find(
                (department) =>
                  department.department_id === matchedLevel.department_id,
              )
            : undefined;

          const levelName = matchedLevel?.name || s.level_name || "";
          const deptName =
            matchedDept?.name ||
            matchedLevel?.department_name ||
            s.department_name ||
            "";
          const levelWithDept =
            levelName && deptName
              ? `${levelName} (${deptName})`
              : levelName || deptName || "—";

          const semesterTitle =
            s.name || (s.semester_number ? `الترم ${s.semester_number}` : "#");

          return [
            String(s.semester_id),
            semesterTitle,
            String(s.semester_number),
            s.academic_year,
            levelWithDept,
            "",
          ];
        }),
      };
    }

    if (view === "course_doctors") {
      return {
        headers: [
          "المعرف",
          "اسم الدكتور",
          "اسم المقرر",
          "رمز المقرر",
          "القسم",
          "المستوى",
          "الترم الدراسي",
          "الإجراءات",
        ],
        rows: assignments.map((item) => [
          String(item.course_doctor_id),
          item.doctor_name,
          item.course_name,
          item.course_code || "—",
          item.department_name,
          item.level_name,
          item.semester_name,
          "",
        ]),
      };
    }

    if (view === "course_offerings") {
      return {
        headers: [
          "المعرف",
          "اسم المقرر",
          "رمز المقرر",
          "الترم الدراسي",
          "المستوى / القسم",
          "الإجراءات",
        ],
        rows: offerings.map((o) => {
          const courseTitle = o.course_name || "—";
          const courseCode = o.course_code || "—";
          const semesterName = o.semester_name || "—";

          // The API does not return `semester_id`, so the level/department
          // relationship is resolved only when exactly one semester matches
          // this name. Otherwise it is unknown and rendered as "—".
          const uniqueSemester = resolveUniqueSemester(
            semesters,
            o.semester_name,
          );
          const matchedLevel = uniqueSemester
            ? levels.find((l) => l.level_id === uniqueSemester.level_id)
            : undefined;
          const matchedDept = matchedLevel
            ? departments.find(
                (d) => d.department_id === matchedLevel.department_id,
              )
            : undefined;

          const levelName = matchedLevel?.name || "";
          const deptName =
            matchedDept?.name || matchedLevel?.department_name || "";
          const levelAndDept =
            levelName && deptName
              ? `${levelName} (${deptName})`
              : levelName || deptName || "—";

          return [
            String(o.offering_id),
            courseTitle,
            courseCode,
            semesterName,
            levelAndDept,
            "",
          ];
        }),
      };
    }

    if (view === "doctors") {
      return {
        headers: ["المعرف", "اسم الدكتور", "البريد الجامعي", "الإجراءات"],
        rows: doctorsList.map((doc) => [
          String(doc.doctor_id),
          doc.user?.full_name || doc.user?.name_ar || "غير محدد",
          doc.user?.email || "-",
          "",
        ]),
      };
    }

    return {
      headers: ["المعرف", "الاسم", "الحالة", "الإجراءات"],
      rows: [] as string[][],
    };
  })();

  const labelMap: Record<string, string> = {
    departments: "قسم",
    levels: "مستوى",
    semesters: "ترم",
    courses: "مادة",
    course_offerings: "طرح مقرر في ترم",
    system_admins: "مدير نظام",
    content_managers: "مدير محتوى",
    doctors: "دكتور",
    course_doctors: "إسناد مادة لدكتور",
  };

  const descriptionMap: Record<string, string> = {
    departments: "عرض وإدارة الأقسام الأكاديمية وهياكلها.",
    levels: "عرض وإدارة المستويات الدراسية وربطها بالأقسام.",
    semesters: "عرض وإدارة الترمات الدراسية وسنواتها الأكاديمية.",
    courses: "عرض وإدارة المقررات ورموزها وساعاتها المعتمدة.",
    doctors: "عرض وإدارة بيانات الكادر الأكاديمي.",
    course_doctors: "مراجعة إسناد المقررات إلى الدكاترة.",
    course_offerings: "عرض المقررات المطروحة في الترمات.",
    system_admins: "إدارة حسابات مدراء النظام.",
    content_managers: "إدارة حسابات مدراء المحتوى.",
  };

  const isUnsupported =
    view === "system_admins" || view === "content_managers";
  const supportsAdd = !isUnsupported;

  const pageTitle =
    adminNavItems.find((item) => item.id === view)?.label ??
    labelMap[view] ??
    "السجل";

  const getButtonText = () => {
    if (view === "course_offerings") return "طرح مقرر في ترم";
    return `إضافة ${labelMap[view] ?? "عنصر"}`;
  };

  const filtered = data.rows.filter((row) =>
    row.some((cell) =>
      cell != null
        ? String(cell).toLowerCase().includes(searchTerm.toLowerCase())
        : false,
    ),
  );

  const isLoading =
    (view === "departments" && isDeptLoading) ||
    (view === "courses" && isCourseLoading) ||
    (view === "levels" && isLevelLoading) ||
    (view === "semesters" && isSemesterLoading) ||
    (view === "doctors" && isDoctorLoading) ||
    (view === "course_offerings" && isCourseOfferingsLoading) ||
    (view === "course_doctors" && isCourseDocLoading);

  const currentError =
    view === "departments"
      ? deptError
      : view === "courses"
        ? courseError
        : view === "levels"
          ? levelError
          : view === "semesters"
            ? semesterError
            : view === "doctors"
              ? doctorError
              : view === "course_offerings"
                ? courseOfferingsError
                : view === "course_doctors"
                  ? courseDocError
                  : null;

  const displayHeaders = data.headers.filter(
    (header) =>
      header !== "المعرف" &&
      header !== "ID" &&
      header !== "id" &&
      header !== "الإجراءات",
  );

  const titleIndex = view === "courses" ? 2 : 1;

  const renderCell = (cell: string) => {
    if (cell === "نشط") {
      return <Badge variant="success">نشط</Badge>;
    }
    if (!cell) return "—";
    return (
      <span className="block max-w-[18rem] truncate" title={cell}>
        {cell}
      </span>
    );
  };

  const renderActions = (row: string[], compact = false) => (
    <div
      className={
        compact
          ? "flex flex-wrap items-center gap-2"
          : "flex items-center justify-end gap-1"
      }
    >
      <IconButton
        label="تعديل"
        size="sm"
        onClick={() => onEdit(row)}
        disabled={view === "course_offerings"}
        title={
          view === "course_offerings"
            ? "التعديل غير متاح حتى تعيد واجهة الـ API معرف المقرر ومعرف الترم"
            : "تعديل"
        }
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </IconButton>
      <IconButton
        label="حذف"
        size="sm"
        onClick={() => onDelete(row[0], row[1])}
        className="text-error hover:bg-error-tint hover:text-error"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </IconButton>
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="السجل الأكاديمي"
        title={pageTitle}
        actions={
          supportsAdd ? (
            <Button
              type="button"
              onClick={onAdd}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              {getButtonText()}
            </Button>
          ) : undefined
        }
      />

      <p className="max-w-2xl text-base leading-relaxed text-ink-2">
        {descriptionMap[view] ?? "عرض وإدارة عناصر السجل الأكاديمي."}
      </p>

      {isUnsupported ? (
        <EmptyState
          icon={<Inbox className="h-6 w-6" aria-hidden="true" />}
          title="هذه الصفحة غير متاحة بعد"
          description="لم تُربط إدارة حسابات النظام أو المحتوى بواجهة API بعد. لا تتوفر إجراءات إضافة أو تعديل من هذه الشاشة."
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 border-y border-line py-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder={`بحث في ${pageTitle}...`}
              containerClassName="sm:max-w-md"
            />
            <div className="flex items-center gap-2 text-base text-ink-3">
              <Badge variant="neutral" className="tabular-nums">
                {filtered.length}
              </Badge>
              <span>من أصل</span>
              <span className="font-mono tabular-nums">{data.rows.length}</span>
              <span>عنصراً</span>
            </div>
          </div>

          {currentError ? (
            <Alert tone="error" title="تعذر تحميل البيانات">
              {currentError}
            </Alert>
          ) : isLoading ? (
            <div className="border border-line bg-surface">
              <Spinner label="جارٍ تحميل السجل…" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-6 w-6" aria-hidden="true" />}
              title={searchTerm ? "لا توجد نتائج مطابقة" : "لا توجد عناصر لعرضها"}
              description={
                searchTerm
                  ? "عدّل كلمة البحث أو امسحها لعرض كامل السجل."
                  : "ابدأ بإضافة أول عنصر إلى هذا السجل."
              }
            />
          ) : (
            <>
              {/* Desktop catalogue */}
              <div className="hidden lg:block">
                <Table
                  caption={pageTitle}
                  columns={[
                    {
                      key: "id",
                      header: "المعرف",
                      className: "w-16",
                    },
                    ...displayHeaders.map((header, index) => ({
                      key: `field-${index}`,
                      header,
                      align:
                        header.includes("عدد") || header.includes("رقم")
                          ? ("end" as const)
                          : ("start" as const),
                    })),
                    {
                      key: "actions",
                      header: "الإجراءات",
                      align: "end" as const,
                    },
                  ]}
                  rows={filtered.map((row) => [
                    <span className="font-mono text-xs text-ink-3">
                      {row[0]}
                    </span>,
                    ...row.slice(1, -1).map((cell) => renderCell(cell)),
                    renderActions(row),
                  ])}
                  getRowKey={(_, index) => filtered[index]?.[0] ?? index}
                />
              </div>

              {/* Mobile / tablet record list */}
              <ul className="divide-y divide-line border-y border-line lg:hidden">
                {filtered.map((row) => (
                  <li key={row[0]} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-ink-3">
                          #{row[0]}
                        </p>
                        <h3 className="mt-1 text-base font-medium text-ink">
                          {row[titleIndex] || "—"}
                        </h3>
                      </div>
                      {row.includes("نشط") && <Badge variant="success">نشط</Badge>}
                    </div>

                    <dl className="mt-3 grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-x-3 gap-y-2 text-base">
                      {displayHeaders.map((header, index) => {
                        const cellIndex = index + 1;
                        if (cellIndex === titleIndex) return null;
                        const value = row[cellIndex];
                        if (!value) return null;
                        return (
                          <div key={header} className="contents">
                            <dt className="text-ink-3">{header}</dt>
                            <dd className="min-w-0 text-ink">
                              <span className="block break-words">{value}</span>
                            </dd>
                          </div>
                        );
                      })}
                    </dl>

                    <div className="mt-3">{renderActions(row, true)}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default AdminTableView;
