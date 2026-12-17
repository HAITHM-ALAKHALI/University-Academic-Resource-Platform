import { ConfirmDialog } from "../../../ui/ConfirmDialog";

export interface DeleteConfirmModalProps {
  name: string;
  onClose: () => void;
  onConfirm?: () => void;
}

export function DeleteConfirmModal({
  name,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      onConfirm={onConfirm ?? onClose}
      title="تأكيد الحذف"
      description={`سيتم حذف «${name}». لا يمكن التراجع عن هذا الإجراء بعد تنفيذه.`}
      confirmLabel="تأكيد الحذف"
      cancelLabel="إلغاء"
      tone="danger"
    />
  );
}

export default DeleteConfirmModal;
