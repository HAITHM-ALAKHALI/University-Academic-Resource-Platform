import { useState, useEffect } from "react";
import type { AddCourse, CourseEntity } from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Input } from "../../../../ui/Input";

interface AddCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: AddCourse) => Promise<boolean>;
  isSubmitting?: boolean;
  initialData?: CourseEntity | null;
}

export function AddCourseModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  initialData = null,
}: AddCourseModalProps) {
  const [courseCode, setCourseCode] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [creditHours, setCreditHours] = useState<number>(3);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      setCourseCode(initialData.course_code);
      setNameAr(initialData.course_name_ar);
      setNameEn(initialData.course_name_en);
      setCreditHours(initialData.credit_hours);
    } else {
      setCourseCode("");
      setNameAr("");
      setNameEn("");
      setCreditHours(3);
    }
    setValidationError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!courseCode.trim() || !nameAr.trim() || !nameEn.trim()) {
      setValidationError("يرجى ملء كافة الحقول الإلزامية");
      return;
    }

    const success = await onSubmit({
      course_code: courseCode.trim().toUpperCase(),
      course_name_ar: nameAr.trim(),
      course_name_en: nameEn.trim(),
      credit_hours: Number(creditHours),
    });

    if (success) {
      onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={
        isEditMode ? "تعديل بيانات المادة الدراسية" : "إضافة مادة دراسية جديدة"
      }
      description="أدخل رمز المادة واسميها بالعربية والإنجليزية."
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
            form="admin-course-form"
            isLoading={isSubmitting}
          >
            {isEditMode ? "حفظ التعديلات" : "إضافة المادة"}
          </Button>
        </>
      }
    >
      <form id="admin-course-form" onSubmit={handleSubmit} className="space-y-4">
        {validationError && <Alert tone="error">{validationError}</Alert>}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <Field label="رمز المادة" htmlFor="course-code" required>
            <Input
              id="course-code"
              required
              value={courseCode}
              onChange={(event) => setCourseCode(event.target.value)}
              placeholder="CS101"
              className="font-mono uppercase"
            />
          </Field>

          <Field label="الساعات" htmlFor="course-hours" required>
            <Input
              id="course-hours"
              type="number"
              min={1}
              max={10}
              required
              value={creditHours}
              onChange={(event) => setCreditHours(Number(event.target.value))}
            />
          </Field>
        </div>

        <Field label="اسم المادة بالعربية" htmlFor="course-name-ar" required>
          <Input
            id="course-name-ar"
            required
            value={nameAr}
            onChange={(event) => setNameAr(event.target.value)}
            placeholder="مثال: مقدمة في علوم الحاسوب"
          />
        </Field>

        <Field label="اسم المادة بالإنجليزية" htmlFor="course-name-en" required>
          <Input
            id="course-name-en"
            required
            value={nameEn}
            onChange={(event) => setNameEn(event.target.value)}
            placeholder="Introduction to CS"
            dir="ltr"
          />
        </Field>
      </form>
    </Dialog>
  );
}

export default AddCourseModal;
