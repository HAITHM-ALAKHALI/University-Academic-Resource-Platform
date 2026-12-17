import React, { useState, useEffect } from "react";
import type { DoctorEntity, CourseOfferingEntity } from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Select } from "../../../../ui/Select";

interface AssignDoctorCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    offering_id: number;
    doctor_id: number;
  }) => Promise<boolean>;
  offerings: CourseOfferingEntity[];
  doctors: DoctorEntity[];
  initialData?: any | null;
  isSubmitting?: boolean;
}

export const AssignDoctorCourseModal: React.FC<
  AssignDoctorCourseModalProps
> = ({
  isOpen,
  onClose,
  onSubmit,
  offerings,
  doctors,
  initialData,
  isSubmitting = false,
}) => {
  const [selectedOfferingId, setSelectedOfferingId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      const matchedOffering = offerings.find(
        (offering) =>
          offering.offering_id === initialData.offering_id ||
          offering.course_name === initialData.course_name,
      );
      if (matchedOffering) {
        setSelectedOfferingId(String(matchedOffering.offering_id));
      }

      const matchedDoctor = doctors.find(
        (doctor) =>
          doctor.doctor_id === initialData.doctor_id ||
          (doctor.user?.full_name || doctor.user?.name_ar) ===
            initialData.doctor_name,
      );
      if (matchedDoctor) {
        setSelectedDoctorId(String(matchedDoctor.doctor_id));
      }
    } else {
      setSelectedOfferingId("");
      setSelectedDoctorId("");
    }
    setError(null);
  }, [initialData, isOpen, offerings, doctors]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!selectedOfferingId || !selectedDoctorId) {
      setError("يرجى اختيار المقرر المطروح والدكتور.");
      return;
    }

    const success = await onSubmit({
      offering_id: Number(selectedOfferingId),
      doctor_id: Number(selectedDoctorId),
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
        isEditMode
          ? "تعديل إسناد مقرر لدكتور"
          : "إسناد مقرر دراسي لدكتور"
      }
      description="اختر المقرر المطروح في الترم والدكتور المسند إليه."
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
            form="admin-assign-doctor-form"
            isLoading={isSubmitting}
          >
            {isEditMode ? "حفظ التعديلات" : "إسناد المادة"}
          </Button>
        </>
      }
    >
      <form
        id="admin-assign-doctor-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {error && <Alert tone="error">{error}</Alert>}

        <Field
          label="المقرر المطروح في الترم"
          htmlFor="assignment-offering"
          required
        >
          <Select
            id="assignment-offering"
            value={selectedOfferingId}
            onChange={(event) => setSelectedOfferingId(event.target.value)}
          >
            <option value="">اختر المقرر المطروح…</option>
            {offerings.map((offering) => (
              <option key={offering.offering_id} value={offering.offering_id}>
                {offering.course_name} — {offering.semester_name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="الدكتور" htmlFor="assignment-doctor" required>
          <Select
            id="assignment-doctor"
            value={selectedDoctorId}
            onChange={(event) => setSelectedDoctorId(event.target.value)}
          >
            <option value="">اختر الدكتور…</option>
            {doctors.map((doctor) => (
              <option key={doctor.doctor_id} value={doctor.doctor_id}>
                {doctor.user?.full_name ||
                  doctor.user?.name_ar ||
                  `دكتور #${doctor.doctor_id}`}
              </option>
            ))}
          </Select>
        </Field>
      </form>
    </Dialog>
  );
};
