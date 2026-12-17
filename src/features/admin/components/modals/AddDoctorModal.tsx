import { useState, useEffect } from "react";
import type { DoctorEntity } from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Input } from "../../../../ui/Input";

/**
 * Create and update contracts differ:
 * - `POST /api/doctors` requires both `name_ar` and `name_en`.
 * - `PUT /api/doctors/{id}` uses `full_name` as the canonical display name and
 *   regenerates the doctor's email whenever `name_en` is present, so `name_en`
 *   must never be sent on update.
 */
export type DoctorSubmitPayload =
  | { mode: "create"; nameAr: string; nameEn: string }
  | { mode: "edit"; fullName: string };

interface AddDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: DoctorSubmitPayload) => Promise<boolean>;
  isSubmitting?: boolean;
  initialData?: DoctorEntity | null;
}

export function AddDoctorModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  initialData = null,
}: AddDoctorModalProps) {
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [fullName, setFullName] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      setFullName(initialData.user?.full_name ?? "");
    } else {
      setNameAr("");
      setNameEn("");
      setFullName("");
    }
    setValidationError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (isEditMode) {
      if (!fullName.trim()) {
        setValidationError("يرجى إدخال اسم الدكتور.");
        return;
      }

      const success = await onSubmit({
        mode: "edit",
        fullName: fullName.trim(),
      });

      if (success) onClose();
      return;
    }

    if (!nameAr.trim() || !nameEn.trim()) {
      setValidationError(
        "يرجى إدخال اسم الدكتور باللغتين العربية والإنجليزية.",
      );
      return;
    }

    const success = await onSubmit({
      mode: "create",
      nameAr: nameAr.trim(),
      nameEn: nameEn.trim(),
    });

    if (success) {
      onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={isEditMode ? "تعديل بيانات الدكتور" : "تسجيل دكتور جديد"}
      description={
        isEditMode
          ? "حدّث الاسم المعروض للكادر الأكاديمي."
          : "أضف عضواً جديداً إلى الكادر الأكاديمي."
      }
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
            form="admin-doctor-form"
            isLoading={isSubmitting}
          >
            {isEditMode ? "تحديث البيانات" : "تسجيل الدكتور"}
          </Button>
        </>
      }
    >
      <form id="admin-doctor-form" onSubmit={handleSubmit} className="space-y-4">
        {validationError && <Alert tone="error">{validationError}</Alert>}

        {isEditMode ? (
          <Field label="الاسم الكامل" htmlFor="doctor-full-name" required>
            <Input
              id="doctor-full-name"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="مثال: د. محمد علي سالم"
            />
          </Field>
        ) : (
          <>
            <Field label="الاسم بالعربية" htmlFor="doctor-name-ar" required>
              <Input
                id="doctor-name-ar"
                required
                value={nameAr}
                onChange={(event) => setNameAr(event.target.value)}
                placeholder="مثال: د. محمد علي سالم"
              />
            </Field>

            <Field label="الاسم بالإنجليزية" htmlFor="doctor-name-en" required>
              <Input
                id="doctor-name-en"
                required
                value={nameEn}
                onChange={(event) => setNameEn(event.target.value)}
                placeholder="Mohammed Ali Salem"
                dir="ltr"
              />
            </Field>
          </>
        )}
      </form>
    </Dialog>
  );
}

export default AddDoctorModal;
