import { useState, useEffect } from "react";
import type {
  AddSemester,
  SemesterEntity,
  LevelEntity,
} from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Input } from "../../../../ui/Input";
import { Select } from "../../../../ui/Select";

interface AddSemesterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: AddSemester) => Promise<boolean>;
  levels: LevelEntity[];
  isSubmitting?: boolean;
  initialData?: SemesterEntity | null;
}

export function AddSemesterModal({
  isOpen,
  onClose,
  onSubmit,
  levels,
  isSubmitting = false,
  initialData = null,
}: AddSemesterModalProps) {
  const [name, setName] = useState("");
  const [levelId, setLevelId] = useState<number | "">("");
  const [semesterNumber, setSemesterNumber] = useState<number>(1);
  const [academicYear, setAcademicYear] = useState("2024/2025");
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setLevelId(initialData.level_id ?? "");
      setSemesterNumber(initialData.semester_number ?? 1);
      setAcademicYear(initialData.academic_year || "2024/2025");
    } else {
      setName("");
      setLevelId(levels.length > 0 ? levels[0].level_id : "");
      setSemesterNumber(1);
      setAcademicYear("2024/2025");
    }
    setValidationError(null);
  }, [initialData, isOpen, levels]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim() || levelId === "" || !academicYear.trim()) {
      setValidationError("يرجى ملء كافة الحقول المطلوبة واختيار المستوى.");
      return;
    }

    const success = await onSubmit({
      name: name.trim(),
      level_id: Number(levelId),
      semester_number: Number(semesterNumber),
      academic_year: academicYear.trim(),
    });

    if (success) {
      onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={isEditMode ? "تعديل الفصل الدراسي" : "إضافة فصل دراسي جديد"}
      description="اربط الترم بالمستوى الأكاديمي وحدد سنته الجامعية."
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
            form="admin-semester-form"
            isLoading={isSubmitting}
          >
            {isEditMode ? "حفظ التعديلات" : "إضافة الفصل"}
          </Button>
        </>
      }
    >
      <form
        id="admin-semester-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {validationError && <Alert tone="error">{validationError}</Alert>}

        <Field label="المستوى الأكاديمي" htmlFor="semester-level" required>
          <Select
            id="semester-level"
            required
            value={levelId}
            onChange={(event) => setLevelId(Number(event.target.value))}
          >
            <option value="" disabled>
              اختر المستوى الدراسي…
            </option>
            {levels.map((level) => {
              const levelName =
                level.name ||
                (level.level_number
                  ? `المستوى ${level.level_number}`
                  : `مستوى #${level.level_id}`);
              const departmentName =
                level.department?.name ||
                level.department_name ||
                `قسم #${level.department_id}`;

              return (
                <option key={level.level_id} value={level.level_id}>
                  {levelName} ({departmentName})
                </option>
              );
            })}
          </Select>
        </Field>

        <Field label="اسم الترم / الفصل" htmlFor="semester-name" required>
          <Input
            id="semester-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="مثال: الفصل الدراسي الأول"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رقم الترم" htmlFor="semester-number" required>
            <Input
              id="semester-number"
              type="number"
              min={1}
              max={3}
              required
              value={semesterNumber}
              onChange={(event) =>
                setSemesterNumber(Number(event.target.value))
              }
            />
          </Field>

          <Field label="العام الجامعي" htmlFor="semester-year" required>
            <Input
              id="semester-year"
              required
              value={academicYear}
              onChange={(event) => setAcademicYear(event.target.value)}
              placeholder="2024/2025"
              className="font-mono"
            />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}

export default AddSemesterModal;
