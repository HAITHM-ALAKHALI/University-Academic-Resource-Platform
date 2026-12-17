import React, { useState, useEffect } from "react";
import type { CourseEntity, SemesterEntity } from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Select } from "../../../../ui/Select";

interface CourseOfferingFormData {
  course_id: number;
  semester_id: number;
}

interface AddCourseOfferingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CourseOfferingFormData) => Promise<boolean>;
  courses: CourseEntity[];
  semesters: SemesterEntity[];
  isSubmitting?: boolean;
}

/**
 * Create-only offering modal.
 *
 * Editing is intentionally unsupported while `GET /api/course-offerings` omits
 * `course_id` and `semester_id`: the edit form could not preselect the correct
 * records without inferring identifiers from names.
 */
export const AddCourseOfferingModal: React.FC<AddCourseOfferingModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  courses,
  semesters,
  isSubmitting = false,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setSelectedCourseId("");
    setSelectedSemesterId("");
    setValidationError(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!selectedCourseId || !selectedSemesterId) {
      setValidationError("يرجى اختيار المادة والفصل الدراسي.");
      return;
    }

    const success = await onSubmit({
      course_id: Number(selectedCourseId),
      semester_id: Number(selectedSemesterId),
    });

    if (success) {
      onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="طرح مقرر دراسي في ترم"
      description="اربط مادة دراسية بفصل دراسي لعرضها للطلاب."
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
            form="admin-offering-form"
            isLoading={isSubmitting}
          >
            طرح المقرر
          </Button>
        </>
      }
    >
      <form
        id="admin-offering-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {validationError && <Alert tone="error">{validationError}</Alert>}

        <Field label="المادة الدراسية" htmlFor="offering-course" required>
          <Select
            id="offering-course"
            value={selectedCourseId}
            onChange={(event) => setSelectedCourseId(event.target.value)}
          >
            <option value="">اختر المادة…</option>
            {courses.map((course) => (
              <option key={course.course_id} value={course.course_id}>
                {course.course_name_ar} ({course.course_code})
              </option>
            ))}
          </Select>
        </Field>

        <Field label="الفصل الدراسي / الترم" htmlFor="offering-semester" required>
          <Select
            id="offering-semester"
            value={selectedSemesterId}
            onChange={(event) => setSelectedSemesterId(event.target.value)}
          >
            <option value="">اختر الترم…</option>
            {semesters.map((semester) => (
              <option key={semester.semester_id} value={semester.semester_id}>
                {semester.name}
              </option>
            ))}
          </Select>
        </Field>
      </form>
    </Dialog>
  );
};

export default AddCourseOfferingModal;
