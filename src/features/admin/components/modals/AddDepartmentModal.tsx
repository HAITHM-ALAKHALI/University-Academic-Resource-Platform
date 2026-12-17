import { useState, useEffect } from "react";
import type { AddDepartment, DepartmentEntity } from "../../../../types/api";
import { Alert } from "../../../../ui/Alert";
import { Button } from "../../../../ui/Button";
import { Dialog } from "../../../../ui/Dialog";
import { Field } from "../../../../ui/Field";
import { Input } from "../../../../ui/Input";

interface AddDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (payload: AddDepartment) => Promise<boolean>;
  isSubmitting?: boolean;
  initialData?: DepartmentEntity | null;
}

export function AddDepartmentModal({
  isOpen,
  onClose,
  onAdd,
  isSubmitting = false,
  initialData = null,
}: AddDepartmentModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCode(initialData.code);
    } else {
      setName("");
      setCode("");
    }
    setValidationError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim() || !code.trim()) {
      setValidationError("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    const success = await onAdd({
      name: name.trim(),
      code: code.trim().toUpperCase(),
    });

    if (success) {
      setName("");
      setCode("");
      onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={isEditMode ? "تعديل بيانات القسم" : "إضافة قسم أكاديمي جديد"}
      description={
        isEditMode
          ? "حدّث اسم القسم أو رمزه."
          : "أضف قسماً جديداً إلى الهيكل الأكاديمي."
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
            form="admin-department-form"
            isLoading={isSubmitting}
          >
            {isEditMode ? "حفظ التعديلات" : "إضافة القسم"}
          </Button>
        </>
      }
    >
      <form
        id="admin-department-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {validationError && <Alert tone="error">{validationError}</Alert>}

        <Field label="اسم القسم" htmlFor="department-name" required>
          <Input
            id="department-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="مثال: هندسة البرمجيات"
          />
        </Field>

        <Field label="رمز القسم" htmlFor="department-code" required>
          <Input
            id="department-code"
            required
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="SE"
            className="font-mono uppercase"
          />
        </Field>
      </form>
    </Dialog>
  );
}

export default AddDepartmentModal;
