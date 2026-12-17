import { useState, useEffect } from "react";
import type { LevelEntity, DepartmentEntity } from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Checkbox } from "../../../../ui/Checkbox";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Input } from "../../../../ui/Input";

/**
 * The create and update contracts differ:
 * - `POST /api/levels` accepts `department_ids` (batch creation).
 * - `PUT /api/levels/{id}` accepts a singular `department_id`.
 *
 * The modal emits a discriminated payload so the caller maps it explicitly
 * instead of relying on a shared, ambiguous shape.
 */
export type LevelSubmitPayload =
  | {
      mode: "create";
      name: string;
      levelNumber: number;
      departmentIds: number[];
    }
  | {
      mode: "edit";
      name: string;
      levelNumber: number;
      /** `null` when the level has no recorded department; never fabricated. */
      departmentId: number | null;
    };

interface AddLevelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: LevelSubmitPayload) => Promise<boolean>;
  departments: DepartmentEntity[];
  isSubmitting?: boolean;
  initialData?: LevelEntity | null;
}

export function AddLevelModal({
  isOpen,
  onClose,
  onSubmit,
  departments,
  isSubmitting = false,
  initialData = null,
}: AddLevelModalProps) {
  const [name, setName] = useState("");
  const [selectedDeptIds, setSelectedDeptIds] = useState<number[]>([]);
  const [levelNumber, setLevelNumber] = useState<number | "">(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);

      const deptId = initialData.department_id;
      setSelectedDeptIds(deptId > 0 ? [deptId] : []);

      const parsedNum = Number(initialData.level_number);
      setLevelNumber(
        Number.isFinite(parsedNum) && parsedNum > 0 ? parsedNum : 1,
      );
    } else {
      setName("");
      // No implicit default: the user must choose the department explicitly.
      setSelectedDeptIds([]);
      setLevelNumber(1);
    }
    setValidationError(null);
  }, [initialData, isOpen, departments]);

  if (!isOpen) return null;

  const toggleDepartment = (deptId: number) => {
    setSelectedDeptIds((previous) =>
      previous.includes(deptId)
        ? previous.filter((id) => id !== deptId)
        : [...previous, deptId],
    );
  };

  const handleSelectAll = () => {
    if (selectedDeptIds.length === departments.length) {
      setSelectedDeptIds([]);
    } else {
      setSelectedDeptIds(departments.map((department) => department.department_id));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError("يرجى إدخال اسم المستوى");
      return;
    }

    if (!isEditMode && selectedDeptIds.length === 0) {
      setValidationError("يرجى اختيار قسم واحد على الأقل");
      return;
    }

    const resolvedLevelNumber = Number(levelNumber) || 1;

    const payload: LevelSubmitPayload = initialData
      ? {
          mode: "edit",
          name: name.trim(),
          levelNumber: resolvedLevelNumber,
          departmentId:
            initialData.department_id > 0 ? initialData.department_id : null,
        }
      : {
          mode: "create",
          name: name.trim(),
          levelNumber: resolvedLevelNumber,
          departmentIds: selectedDeptIds,
        };

    const success = await onSubmit(payload);

    if (success) {
      onClose();
    }
  };

  const currentDepartmentName =
    initialData?.department_name ||
    initialData?.department?.name ||
    departments.find((department) => department.department_id === selectedDeptIds[0])
      ?.name ||
    "القسم المحدد";

  return (
    <Dialog
      open
      onClose={onClose}
      title={
        isEditMode
          ? "تعديل بيانات المستوى"
          : "إضافة مستوى دراسي مجمع للأقسام"
      }
      description={
        isEditMode
          ? "حدّث اسم المستوى ورقمه الترتيبي."
          : "أنشئ المستوى للأقسام المستهدفة دفعة واحدة."
      }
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
            form="admin-level-form"
            isLoading={isSubmitting}
          >
            {isEditMode ? "حفظ التعديلات" : "إضافة المستوى"}
          </Button>
        </>
      }
    >
      <form id="admin-level-form" onSubmit={handleSubmit} className="space-y-4">
        {validationError && <Alert tone="error">{validationError}</Alert>}

        {isEditMode ? (
          <Field label="القسم التابع للمستوى" htmlFor="level-department">
            <Input id="level-department" readOnly value={currentDepartmentName} />
          </Field>
        ) : (
          <fieldset>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <legend className="text-base font-medium text-ink">
                الأقسام التابعة
                <span className="ms-1 text-error" aria-hidden="true">
                  *
                </span>
              </legend>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
              >
                {selectedDeptIds.length === departments.length
                  ? "إلغاء تحديد الكل"
                  : "تحديد كل الأقسام"}
              </Button>
            </div>

            <div className="max-h-48 space-y-1 overflow-y-auto border border-line bg-surface p-3">
              {departments.map((department) => (
                <Checkbox
                  key={department.department_id}
                  label={department.name}
                  checked={selectedDeptIds.includes(department.department_id)}
                  onChange={() => toggleDepartment(department.department_id)}
                />
              ))}
            </div>
          </fieldset>
        )}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <Field label="اسم المستوى" htmlFor="level-name" required>
            <Input
              id="level-name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: المستوى الأول"
            />
          </Field>

          <Field label="الرقم الترتيبي" htmlFor="level-number" required>
            <Input
              id="level-number"
              type="number"
              min={1}
              max={6}
              required
              value={levelNumber}
              onChange={(event) => {
                const value = event.target.value;
                setLevelNumber(value === "" ? "" : Number(value));
              }}
            />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}

export default AddLevelModal;
