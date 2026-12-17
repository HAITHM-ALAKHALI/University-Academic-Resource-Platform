import { useState, useMemo } from "react";
import {
  Plus,
  FileText,
  Video,
  Download,
  Eye,
  Edit3,
  Trash2,
  RotateCcw,
  ExternalLink,
  FileCode,
  FileCheck,
  Upload,
} from "lucide-react";
import { useContentHierarchy } from "../../../hooks/useContentHierarchy";
import { useLevels } from "../../../hooks/useLevels";
import { useSemesters } from "../../../hooks/useSemesters";
import { useCourseOfferings } from "../../../hooks/useCourseOfferings";
import { useCourseDoctors } from "../../../hooks/useCourseDoctors";
import type {
  ContentEntity,
  ContentStatus,
  ContentSourceType,
  DepartmentEntity,
  ContentTypeEntity,
} from "../../../types/content";
import { Badge } from "../../../ui/Badge";
import { Button } from "../../../ui/Button";
import { Alert } from "../../../ui/Alert";
import { ConfirmDialog } from "../../../ui/ConfirmDialog";
import { Dialog } from "../../../ui/Dialog";
import { EmptyState } from "../../../ui/EmptyState";
import { Field } from "../../../ui/Field";
import { IconButton } from "../../../ui/IconButton";
import { Input } from "../../../ui/Input";
import { PageHeader } from "../../../ui/PageHeader";
import { SearchInput } from "../../../ui/SearchInput";
import { Select } from "../../../ui/Select";
import { Spinner } from "../../../ui/Spinner";
import { Table } from "../../../ui/Table";
import { Textarea } from "../../../ui/Textarea";
import { cn } from "../../../ui/cn";

export default function ContentManagementView() {
  const {
    selectedDepartmentId,
    selectedLevelId,
    selectedSemesterId,
    selectedOfferingId,
    selectedCourseDoctorId,
    setDepartmentId,
    setLevelId,
    setSemesterId,
    setOfferingId,
    setCourseDoctorId,
    resetAll,
    departments,
    filteredLevels,
    filteredSemesters,
    filteredOfferings,
    filteredCourseDoctors,
    contentTypes,
    displayedContents,
    loading,
    updateContentStatus,
    addContent,
    editContent,
    deleteContent,
  } = useContentHierarchy();

  // فلاتر البحث المحلية
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<number | "all">("all");
  const [filterStatus, setFilterStatus] = useState<ContentStatus | "all">(
    "all",
  );

  // حالات النوافذ
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState<ContentEntity | null>(
    null,
  );
  const [editingContent, setEditingContent] = useState<ContentEntity | null>(
    null,
  );
  const [deleteCandidate, setDeleteCandidate] = useState<ContentEntity | null>(
    null,
  );
  const [isProcessing, setIsProcessing] = useState(false);

  // تصفية المحتوى
  const filteredList = useMemo(() => {
    return (displayedContents || []).filter((item) => {
      const titleMatch = item.title ? item.title.toLowerCase() : "";
      const descMatch = item.description ? item.description.toLowerCase() : "";
      const query = searchTerm.trim().toLowerCase();

      const matchSearch =
        query === "" || titleMatch.includes(query) || descMatch.includes(query);
      const matchType =
        filterType === "all" || item.content_type_id === filterType;
      const matchStatus =
        filterStatus === "all" || item.status === filterStatus;

      return matchSearch && matchType && matchStatus;
    });
  }, [displayedContents, searchTerm, filterType, filterStatus]);

  const statusTone: Record<ContentStatus, string> = {
    approved: "border-success/40 bg-success-tint text-success",
    pending: "border-warning/40 bg-warning-tint text-warning",
    rejected: "border-error/40 bg-error-tint text-error",
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setIsProcessing(true);
    await deleteContent(deleteCandidate.content_id);
    setIsProcessing(false);
    setDeleteCandidate(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="إدارة المحتوى"
        title="المحتوى والملفات الأكاديمية"
        description="تصفح الموارد التعليمية وصفِّها هرمياً، ثم راجع حالتها أو عدّلها."
        actions={
          <Button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            إضافة محتوى جديد
          </Button>
        }
      />

      {/* Optional cascading filters */}
      <section
        aria-labelledby="content-filters-title"
        className="border border-line bg-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[11px] text-accent">01–05</span>
            <h2
              id="content-filters-title"
              className="font-display text-lg font-semibold text-ink"
            >
              تصفية المحتوى حسب الوجهة الأكاديمية
            </h2>
          </div>

          {(selectedDepartmentId ||
            selectedLevelId ||
            selectedSemesterId ||
            selectedOfferingId ||
            selectedCourseDoctorId) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetAll}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              إعادة ضبط الفلاتر
            </Button>
          )}
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="القسم" htmlFor="content-filter-department">
            <Select
              id="content-filter-department"
              value={selectedDepartmentId}
              onChange={(event) =>
                setDepartmentId(
                  event.target.value ? Number(event.target.value) : "",
                )
              }
            >
              <option value="">كافة الأقسام…</option>
              {departments.map((department) => (
                <option
                  key={department.department_id}
                  value={department.department_id}
                >
                  {department.name} ({department.code})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="المستوى" htmlFor="content-filter-level">
            <Select
              id="content-filter-level"
              value={selectedLevelId}
              disabled={!selectedDepartmentId}
              onChange={(event) =>
                setLevelId(event.target.value ? Number(event.target.value) : "")
              }
            >
              <option value="">
                {!selectedDepartmentId
                  ? "اختر القسم أولاً"
                  : "كافة المستويات…"}
              </option>
              {filteredLevels.map((level) => (
                <option key={level.level_id} value={level.level_id}>
                  {level.name} (مستوى {level.level_number})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="الترم" htmlFor="content-filter-semester">
            <Select
              id="content-filter-semester"
              value={selectedSemesterId}
              disabled={!selectedLevelId}
              onChange={(event) =>
                setSemesterId(
                  event.target.value ? Number(event.target.value) : "",
                )
              }
            >
              <option value="">
                {!selectedLevelId ? "اختر المستوى أولاً" : "كافة الترمات…"}
              </option>
              {filteredSemesters.map((semester) => (
                <option key={semester.semester_id} value={semester.semester_id}>
                  {semester.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="المقرر" htmlFor="content-filter-offering">
            <Select
              id="content-filter-offering"
              value={selectedOfferingId}
              disabled={!selectedSemesterId}
              onChange={(event) =>
                setOfferingId(
                  event.target.value ? Number(event.target.value) : "",
                )
              }
            >
              <option value="">
                {!selectedSemesterId ? "اختر الترم أولاً" : "كافة المواد…"}
              </option>
              {filteredOfferings.map((offering) => (
                <option key={offering.offering_id} value={offering.offering_id}>
                  {offering.course_name || `مقرر #${offering.offering_id}`}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="الدكتور" htmlFor="content-filter-doctor">
            <Select
              id="content-filter-doctor"
              value={selectedCourseDoctorId}
              disabled={!selectedOfferingId}
              onChange={(event) =>
                setCourseDoctorId(
                  event.target.value ? Number(event.target.value) : "",
                )
              }
            >
              <option value="">
                {!selectedOfferingId ? "اختر المقرر أولاً" : "كافة الدكاترة…"}
              </option>
              {filteredCourseDoctors.map((courseDoctor) => (
                <option
                  key={courseDoctor.course_doctor_id}
                  value={courseDoctor.course_doctor_id}
                >
                  {courseDoctor.doctor?.full_name ||
                    courseDoctor.doctor_name ||
                    `دكتور #${courseDoctor.course_doctor_id}`}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </section>

      {/* Search and status/type filters */}
      <div className="grid gap-3 border-y border-line py-3 sm:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ابحث في عناوين المحتوى أو وصفه…"
        />
        <Select
          aria-label="تصفية حسب نوع المحتوى"
          value={filterType}
          onChange={(event) =>
            setFilterType(
              event.target.value === "all" ? "all" : Number(event.target.value),
            )
          }
        >
          <option value="all">كافة الأنواع</option>
          {contentTypes.map((type) => (
            <option key={type.content_type_id} value={type.content_type_id}>
              {type.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="تصفية حسب الحالة"
          value={filterStatus}
          onChange={(event) =>
            setFilterStatus(event.target.value as ContentStatus | "all")
          }
        >
          <option value="all">كافة الحالات</option>
          <option value="approved">معتمد</option>
          <option value="pending">قيد المراجعة</option>
          <option value="rejected">مرفوض</option>
        </Select>
      </div>

      {/* Content table / mobile records */}
      {loading ? (
        <div className="border border-line bg-surface">
          <Spinner label="جارٍ تحميل المحتوى…" />
        </div>
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={<FileCheck className="h-6 w-6" aria-hidden="true" />}
          title="لا توجد ملفات أو محتويات مطابقة"
          description="غيّر الفلاتر أو أضف محتوى جديداً للبدء."
        />
      ) : (
        <>
          <div className="hidden lg:block">
            <Table
              caption="المحتوى الأكاديمي"
              columns={[
                { key: "title", header: "العنوان والتفاصيل" },
                { key: "type", header: "النوع" },
                { key: "source", header: "المصدر" },
                { key: "status", header: "الحالة" },
                {
                  key: "downloads",
                  header: "التحميلات",
                  align: "end" as const,
                },
                {
                  key: "actions",
                  header: "الإجراءات",
                  align: "end" as const,
                },
              ]}
              rows={filteredList.map((item) => {
                const typeName = contentTypes.find(
                  (type) => type.content_type_id === item.content_type_id,
                )?.name;

                return [
                  <div className="min-w-0">
                    <p className="max-w-[22rem] truncate text-base font-medium text-ink">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 max-w-[22rem] truncate text-base text-ink-2">
                        {item.description}
                      </p>
                    )}
                    <p className="mt-1 font-mono text-xs text-ink-3">
                      {item.uploaded_by_name || "—"} ·{" "}
                      <span dir="ltr">
                        {item.created_at ? item.created_at.split(" ")[0] : "—"}
                      </span>
                    </p>
                  </div>,

                  <Badge variant="info">{typeName || "مورد"}</Badge>,

                  <div className="flex items-center gap-1.5">
                    {item.source_type === "video" ? (
                      <>
                        <Video
                          className="h-4 w-4 text-accent"
                          aria-hidden="true"
                        />
                        <span className="text-base text-ink-2">فيديو</span>
                      </>
                    ) : (
                      <>
                        <FileCode
                          className="h-4 w-4 text-accent"
                          aria-hidden="true"
                        />
                        <span dir="ltr" className="font-mono text-xs text-ink-2">
                          {item.file_extension || "FILE"}
                          {item.file_size_formatted
                            ? ` · ${item.file_size_formatted}`
                            : ""}
                        </span>
                      </>
                    )}
                  </div>,

                  <Select
                    aria-label={`حالة ${item.title}`}
                    value={item.status}
                    onChange={(event) =>
                      updateContentStatus(
                        item.content_id,
                        event.target.value as ContentStatus,
                      )
                    }
                    className={cn(
                      "h-10 w-40 text-base",
                      statusTone[item.status],
                    )}
                  >
                    <option value="approved">معتمد</option>
                    <option value="pending">قيد المراجعة</option>
                    <option value="rejected">مرفوض</option>
                  </Select>,

                  <span className="font-mono text-base tabular-nums text-ink">
                    {item.download_count}
                  </span>,

                  <div className="flex items-center justify-end gap-1">
                    <IconButton
                      label="معاينة"
                      size="sm"
                      onClick={() => setPreviewContent(item)}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      label="تعديل"
                      size="sm"
                      onClick={() => setEditingContent(item)}
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      label="حذف"
                      size="sm"
                      className="text-error hover:bg-error-tint hover:text-error"
                      onClick={() => setDeleteCandidate(item)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                  </div>,
                ];
              })}
              getRowKey={(_, index) =>
                filteredList[index]?.content_id ?? index
              }
            />
          </div>

          <ul className="divide-y divide-line border-y border-line lg:hidden">
            {filteredList.map((item) => {
              const typeName = contentTypes.find(
                (type) => type.content_type_id === item.content_type_id,
              )?.name;

              return (
                <li key={item.content_id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-ink-3">
                        #{item.content_id}
                      </p>
                      <h3 className="mt-1 text-base font-medium text-ink">
                        {item.title}
                      </h3>
                    </div>
                    <Badge variant="info">{typeName || "مورد"}</Badge>
                  </div>

                  {item.description && (
                    <p className="mt-2 text-base leading-relaxed text-ink-2">
                      {item.description}
                    </p>
                  )}

                  <dl className="mt-3 grid grid-cols-[minmax(0,6rem)_minmax(0,1fr)] gap-x-3 gap-y-2 text-base">
                    <dt className="text-ink-3">المصدر</dt>
                    <dd
                      className="text-ink"
                      dir={item.source_type === "file" ? "ltr" : undefined}
                    >
                      {item.source_type === "video"
                        ? "فيديو عبر الإنترنت"
                        : `${item.file_extension || "ملف"}${item.file_size_formatted ? ` · ${item.file_size_formatted}` : ""}`}
                    </dd>
                    <dt className="text-ink-3">رفع بواسطة</dt>
                    <dd className="text-ink">
                      {item.uploaded_by_name || "—"}
                    </dd>
                    <dt className="text-ink-3">التاريخ</dt>
                    <dd className="font-mono text-xs text-ink-2" dir="ltr">
                      {item.created_at ? item.created_at.split(" ")[0] : "—"}
                    </dd>
                    <dt className="text-ink-3">التحميلات</dt>
                    <dd className="font-mono tabular-nums text-ink">
                      {item.download_count}
                    </dd>
                  </dl>

                  <Select
                    aria-label={`حالة ${item.title}`}
                    value={item.status}
                    onChange={(event) =>
                      updateContentStatus(
                        item.content_id,
                        event.target.value as ContentStatus,
                      )
                    }
                    className={cn("mt-3 h-11 text-base", statusTone[item.status])}
                  >
                    <option value="approved">معتمد</option>
                    <option value="pending">قيد المراجعة</option>
                    <option value="rejected">مرفوض</option>
                  </Select>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewContent(item)}
                      leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
                    >
                      معاينة
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingContent(item)}
                      leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
                    >
                      تعديل
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-error hover:bg-error-tint hover:text-error"
                      onClick={() => setDeleteCandidate(item)}
                      leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                    >
                      حذف
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {isUploadModalOpen && (
        <UploadModal
          departments={departments}
          contentTypes={contentTypes}
          onClose={() => setIsUploadModalOpen(false)}
          onSubmit={async (formData) => {
            const success = await addContent(formData);
            if (success) setIsUploadModalOpen(false);
          }}
        />
      )}

      {previewContent && (
        <Dialog
          open
          onClose={() => setPreviewContent(null)}
          title="تفاصيل المحتوى الأكاديمي"
          description={previewContent.title}
          size="lg"
          footer={
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewContent(null)}
            >
              إغلاق
            </Button>
          }
        >
          <div className="space-y-4">
            {previewContent.description && (
              <div>
                <h3 className="text-base text-ink-3">الوصف</h3>
                <p className="mt-1 border border-line bg-surface-2 p-3 text-base leading-relaxed text-ink-2">
                  {previewContent.description}
                </p>
              </div>
            )}

            <dl className="grid gap-px border border-line bg-line sm:grid-cols-2">
              <div className="bg-surface p-3">
                <dt className="text-base text-ink-3">نوع المحتوى</dt>
                <dd className="mt-1 text-base text-ink">
                  {contentTypes.find(
                    (type) =>
                      type.content_type_id === previewContent.content_type_id,
                  )?.name || "مورد"}
                </dd>
              </div>
              <div className="bg-surface p-3">
                <dt className="text-base text-ink-3">المصدر</dt>
                <dd className="mt-1 text-base text-ink">
                  {previewContent.source_type === "video"
                    ? "فيديو عبر الإنترنت"
                    : "ملف مرفوع"}
                </dd>
              </div>
              <div className="bg-surface p-3">
                <dt className="text-base text-ink-3">تاريخ الإضافة</dt>
                <dd className="mt-1 font-mono text-sm text-ink-2" dir="ltr">
                  {previewContent.created_at
                    ? previewContent.created_at.split(" ")[0]
                    : "—"}
                </dd>
              </div>
              <div className="bg-surface p-3">
                <dt className="text-base text-ink-3">التحميلات</dt>
                <dd className="mt-1 font-mono text-base tabular-nums text-ink">
                  {previewContent.download_count}
                </dd>
              </div>
            </dl>

            {previewContent.source_type === "video" &&
              previewContent.video_url && (
                <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface-2 p-3">
                  <span className="min-w-0 truncate font-mono text-sm text-ink-2">
                    {previewContent.video_url}
                  </span>
                  <a
                    href={previewContent.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line px-3 text-base font-medium text-ink transition-colors hover:bg-surface-2"
                  >
                    <ExternalLink
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    مشاهدة
                  </a>
                </div>
              )}

            {previewContent.source_type === "file" && (
              <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface-2 p-3">
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm text-ink">
                    {previewContent.file_name}
                  </p>
                  {previewContent.file_size_formatted && (
                    <p className="mt-1 font-mono text-xs text-ink-3" dir="ltr">
                      {previewContent.file_size_formatted}
                    </p>
                  )}
                </div>
                {previewContent.file_url && (
                  <a
                    href={previewContent.file_url}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line px-3 text-base font-medium text-ink transition-colors hover:bg-surface-2"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    تحميل
                  </a>
                )}
              </div>
            )}
          </div>
        </Dialog>
      )}

      {editingContent && (
        <EditModal
          content={editingContent}
          contentTypes={contentTypes}
          onClose={() => setEditingContent(null)}
          onSave={async (updates) => {
            const success = await editContent(
              editingContent.content_id,
              updates,
            );
            if (success) setEditingContent(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteCandidate)}
        onClose={() => {
          if (!isProcessing) setDeleteCandidate(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="تأكيد حذف المحتوى"
        description={
          deleteCandidate
            ? `سيتم حذف «${deleteCandidate.title}». لا يمكن التراجع عن هذا الإجراء.`
            : undefined
        }
        confirmLabel="تأكيد الحذف"
        cancelLabel="إلغاء"
        tone="danger"
        isPending={isProcessing}
      />
    </div>
  );
}


interface UploadModalProps {
  departments: DepartmentEntity[];
  contentTypes: ContentTypeEntity[];
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<void>;
}

function UploadModal({
  departments,
  contentTypes,
  onClose,
  onSubmit,
}: UploadModalProps) {
  // Cascading academic destination.
  const [modalDeptId, setModalDeptId] = useState<number | "">("");
  const [modalLevelId, setModalLevelId] = useState<number | "">("");
  const [modalSemesterId, setModalSemesterId] = useState<number | "">("");
  const [modalOfferingId, setModalOfferingId] = useState<number | "">("");
  const [modalCourseDoctorId, setModalCourseDoctorId] = useState<number | "">(
    "",
  );

  const { levels: rawLevels, loading: loadingLevels } = useLevels({
    departmentId: modalDeptId ? Number(modalDeptId) : undefined,
    enabled: Boolean(modalDeptId),
  });

  const { semesters: rawSemesters, loading: loadingSemesters } = useSemesters({
    levelId: modalLevelId ? Number(modalLevelId) : undefined,
    enabled: Boolean(modalLevelId),
  });

  const { offerings: rawOfferings, loading: loadingOfferings } =
    useCourseOfferings({
      semesterId: modalSemesterId ? Number(modalSemesterId) : undefined,
      enabled: Boolean(modalSemesterId),
    });

  const { assignments: rawCourseDoctors, loading: loadingDoctors } =
    useCourseDoctors({
      offeringId: modalOfferingId ? Number(modalOfferingId) : undefined,
      enabled: Boolean(modalOfferingId),
    });

  // Keep the cache isolation behaviour: a child list only exists with its parent.
  const levelsList = useMemo(
    () => (modalDeptId ? rawLevels : []),
    [modalDeptId, rawLevels],
  );
  const semestersList = useMemo(
    () => (modalLevelId ? rawSemesters : []),
    [modalLevelId, rawSemesters],
  );
  const offeringsList = useMemo(
    () => (modalSemesterId ? rawOfferings : []),
    [modalSemesterId, rawOfferings],
  );
  const courseDoctorsList = useMemo(
    () => (modalOfferingId ? rawCourseDoctors : []),
    [modalOfferingId, rawCourseDoctors],
  );

  const handleDeptChange = (value: string) => {
    setModalDeptId(value ? Number(value) : "");
    setModalLevelId("");
    setModalSemesterId("");
    setModalOfferingId("");
    setModalCourseDoctorId("");
  };

  const handleLevelChange = (value: string) => {
    setModalLevelId(value ? Number(value) : "");
    setModalSemesterId("");
    setModalOfferingId("");
    setModalCourseDoctorId("");
  };

  const handleSemesterChange = (value: string) => {
    setModalSemesterId(value ? Number(value) : "");
    setModalOfferingId("");
    setModalCourseDoctorId("");
  };

  const handleOfferingChange = (value: string) => {
    setModalOfferingId(value ? Number(value) : "");
    setModalCourseDoctorId("");
  };

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contentTypeId, setContentTypeId] = useState<number>(
    contentTypes[0]?.content_type_id || 1,
  );
  const [sourceType, setSourceType] = useState<ContentSourceType>("file");
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!modalCourseDoctorId) {
      setFormError(
        "يرجى اختيار الدكتور المحاضر لاستكمال الوجهة الأكاديمية للمحتوى.",
      );
      return;
    }

    if (!title.trim()) {
      setFormError("يرجى إدخال عنوان المحتوى.");
      return;
    }

    if (sourceType === "video" && !videoUrl.trim()) {
      setFormError("يرجى إدخال رابط الفيديو.");
      return;
    }

    if (sourceType === "file" && !selectedFile) {
      setFormError("يرجى اختيار ملف لرفعه.");
      return;
    }

    const formData = new FormData();
    formData.append("course_doctor_id", String(modalCourseDoctorId));
    formData.append("content_type_id", String(contentTypeId));
    formData.append("title", title.trim());
    if (description.trim()) {
      formData.append("description", description.trim());
    }
    formData.append("source_type", sourceType);

    if (sourceType === "file" && selectedFile) {
      formData.append("file", selectedFile);
    } else if (sourceType === "video") {
      formData.append("video_url", videoUrl.trim());
    }

    setIsSubmitting(true);
    await onSubmit(formData);
    setIsSubmitting(false);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      preventClose={isSubmitting}
      title="إضافة محتوى تعليمي جديد"
      description="حدد الوجهة الأكاديمية وبيانات المورد لرفعه مباشرة."
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            form="content-upload-form"
            isLoading={isSubmitting}
          >
            إضافة وحفظ المحتوى
          </Button>
        </>
      }
    >
      <form
        id="content-upload-form"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {formError && <Alert tone="error">{formError}</Alert>}

        <section aria-labelledby="upload-destination" className="space-y-3">
          <div className="flex items-baseline gap-2 border-b border-line pb-2">
            <span className="font-mono text-[11px] text-accent">01–05</span>
            <h3
              id="upload-destination"
              className="text-base font-medium text-ink"
            >
              الوجهة الأكاديمية للمحتوى
            </h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="القسم الأكاديمي" htmlFor="upload-department" required>
              <Select
                id="upload-department"
                required
                value={modalDeptId}
                onChange={(event) => handleDeptChange(event.target.value)}
              >
                <option value="">اختر القسم…</option>
                {departments.map((department) => (
                  <option
                    key={department.department_id}
                    value={department.department_id}
                  >
                    {department.name} ({department.code})
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="المستوى الدراسي" htmlFor="upload-level" required>
              <Select
                id="upload-level"
                required
                disabled={!modalDeptId || loadingLevels}
                value={modalLevelId}
                onChange={(event) => handleLevelChange(event.target.value)}
              >
                <option value="">
                  {!modalDeptId
                    ? "اختر القسم أولاً"
                    : loadingLevels
                      ? "جارٍ التحميل…"
                      : "اختر المستوى…"}
                </option>
                {levelsList.map((level) => (
                  <option key={level.level_id} value={level.level_id}>
                    {level.name} (مستوى {level.level_number})
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="الترم الدراسي" htmlFor="upload-semester" required>
              <Select
                id="upload-semester"
                required
                disabled={!modalLevelId || loadingSemesters}
                value={modalSemesterId}
                onChange={(event) => handleSemesterChange(event.target.value)}
              >
                <option value="">
                  {!modalLevelId
                    ? "اختر المستوى أولاً"
                    : loadingSemesters
                      ? "جارٍ التحميل…"
                      : "اختر الترم…"}
                </option>
                {semestersList.map((semester) => (
                  <option key={semester.semester_id} value={semester.semester_id}>
                    {semester.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="المقرر / المادة" htmlFor="upload-offering" required>
              <Select
                id="upload-offering"
                required
                disabled={!modalSemesterId || loadingOfferings}
                value={modalOfferingId}
                onChange={(event) => handleOfferingChange(event.target.value)}
              >
                <option value="">
                  {!modalSemesterId
                    ? "اختر الترم أولاً"
                    : loadingOfferings
                      ? "جارٍ التحميل…"
                      : "اختر المقرر…"}
                </option>
                {offeringsList.map((offering: any) => {
                  const courseTitle =
                    offering.course?.course_name_ar ||
                    offering.course_name_ar ||
                    offering.course_name ||
                    offering.course?.course_name_en ||
                    offering.name ||
                    `مقرر #${offering.offering_id}`;
                  const courseCode =
                    offering.course?.course_code ||
                    offering.course_code ||
                    "";

                  return (
                    <option
                      key={offering.offering_id}
                      value={offering.offering_id}
                    >
                      {courseTitle} {courseCode ? `(${courseCode})` : ""}
                    </option>
                  );
                })}
              </Select>
            </Field>

            <Field
              label="الدكتور المحاضر"
              htmlFor="upload-doctor"
              required
              className="sm:col-span-2"
            >
              <Select
                id="upload-doctor"
                required
                disabled={!modalOfferingId || loadingDoctors}
                value={modalCourseDoctorId}
                onChange={(event) =>
                  setModalCourseDoctorId(
                    event.target.value ? Number(event.target.value) : "",
                  )
                }
              >
                <option value="">
                  {!modalOfferingId
                    ? "اختر المقرر أولاً"
                    : loadingDoctors
                      ? "جارٍ التحميل…"
                      : "اختر الدكتور المسند للمقرر…"}
                </option>
                {courseDoctorsList.map((courseDoctor: any) => {
                  const doctorName =
                    courseDoctor.doctor_name ||
                    courseDoctor.doctor?.full_name ||
                    courseDoctor.doctor?.name ||
                    courseDoctor.doctor?.user?.full_name ||
                    courseDoctor.doctor?.user?.name ||
                    courseDoctor.name ||
                    courseDoctor.full_name ||
                    `دكتور #${courseDoctor.course_doctor_id}`;

                  return (
                    <option
                      key={courseDoctor.course_doctor_id}
                      value={courseDoctor.course_doctor_id}
                    >
                      {doctorName}
                    </option>
                  );
                })}
              </Select>
            </Field>
          </div>
        </section>

        <section aria-labelledby="upload-details" className="space-y-3">
          <div className="flex items-baseline gap-2 border-b border-line pb-2">
            <span className="font-mono text-[11px] text-accent">06–09</span>
            <h3 id="upload-details" className="text-base font-medium text-ink">
              بيانات المورد
            </h3>
          </div>

          <Field label="عنوان المحتوى" htmlFor="upload-title" required>
            <Input
              id="upload-title"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="مثال: المحاضرة الأولى — مقدمة عامة"
            />
          </Field>

          <Field label="نوع المحتوى" htmlFor="upload-type" required>
            <Select
              id="upload-type"
              value={contentTypeId}
              onChange={(event) => setContentTypeId(Number(event.target.value))}
            >
              {contentTypes.map((type) => (
                <option key={type.content_type_id} value={type.content_type_id}>
                  {type.name}
                </option>
              ))}
            </Select>
          </Field>

          <fieldset>
            <legend className="mb-1.5 text-base font-medium text-ink">
              مصدر المحتوى
            </legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                type="button"
                variant={sourceType === "file" ? "primary" : "outline"}
                aria-pressed={sourceType === "file"}
                onClick={() => setSourceType("file")}
                leftIcon={<FileText className="h-4 w-4" aria-hidden="true" />}
              >
                ملف محلي (PDF, DOCX…)
              </Button>
              <Button
                type="button"
                variant={sourceType === "video" ? "primary" : "outline"}
                aria-pressed={sourceType === "video"}
                onClick={() => setSourceType("video")}
                leftIcon={<Video className="h-4 w-4" aria-hidden="true" />}
              >
                رابط فيديو (YouTube)
              </Button>
            </div>
          </fieldset>

          {sourceType === "file" ? (
            <Field label="الملف المراد رفعه" htmlFor="upload-file" required>
              <label
                htmlFor="upload-file"
                className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-dashed border-line bg-surface px-3 py-2.5 text-base text-ink-2 transition-colors hover:border-line-strong"
              >
                <Upload className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="min-w-0 truncate">
                  {selectedFile ? selectedFile.name : "اختر ملفاً من جهازك"}
                </span>
                <input
                  id="upload-file"
                  type="file"
                  required
                  onChange={(event) =>
                    setSelectedFile(event.target.files?.[0] || null)
                  }
                  className="sr-only"
                />
              </label>
            </Field>
          ) : (
            <Field label="رابط الفيديو" htmlFor="upload-video" required>
              <Input
                id="upload-video"
                type="url"
                required
                dir="ltr"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="font-mono"
              />
            </Field>
          )}

          <Field
            label="الوصف أو الملاحظات (اختياري)"
            htmlFor="upload-description"
          >
            <Textarea
              id="upload-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="اكتب نبذة مختصرة عن هذا المورد التعليمي…"
            />
          </Field>
        </section>
      </form>
    </Dialog>
  );
}

interface EditModalProps {
  content: ContentEntity;
  contentTypes: ContentTypeEntity[];
  onClose: () => void;
  onSave: (updates: Partial<ContentEntity>) => Promise<void>;
}

function EditModal({ content, contentTypes, onClose, onSave }: EditModalProps) {
  const [title, setTitle] = useState(content.title);
  const [description, setDescription] = useState(content.description || "");
  const [contentTypeId, setContentTypeId] = useState(content.content_type_id);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    await onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      content_type_id: contentTypeId,
    });
    setIsSaving(false);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      preventClose={isSaving}
      title="تعديل بيانات المحتوى"
      description="حدّث بيانات المورد دون تغيير وجهته الأكاديمية."
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            form="content-edit-form"
            isLoading={isSaving}
          >
            حفظ التعديلات
          </Button>
        </>
      }
    >
      <form id="content-edit-form" onSubmit={handleSave} className="space-y-4">
        <Field label="العنوان" htmlFor="edit-title" required>
          <Input
            id="edit-title"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>

        <Field label="نوع المحتوى" htmlFor="edit-type">
          <Select
            id="edit-type"
            value={contentTypeId}
            onChange={(event) => setContentTypeId(Number(event.target.value))}
          >
            {contentTypes.map((type) => (
              <option key={type.content_type_id} value={type.content_type_id}>
                {type.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="الوصف" htmlFor="edit-description">
          <Textarea
            id="edit-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
      </form>
    </Dialog>
  );
}
