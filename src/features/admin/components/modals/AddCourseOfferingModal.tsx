import React, { useState, useEffect } from "react";
import { X, BookOpen, AlertCircle, Loader2 } from "lucide-react";
import type { CourseEntity, SemesterEntity } from "../../../../types/api";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#1D263B] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2 text-[#F4F7F6]">
            <BookOpen className="h-5 w-5 text-[#899C9A]" />
            <h3 className="text-base font-bold">طرح مقرر دراسي في ترم</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#AABCAF] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Alert */}
        {validationError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-semibold text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AABCAF]">
              المادة الدراسية <span className="text-red-400">*</span>
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full rounded-xl border border-white/[0.07] bg-[#242D42] px-3.5 py-2.5 text-xs text-[#F4F7F6] outline-none transition-all focus:border-[#899C9A] focus:ring-2 focus:ring-[#899C9A]/20"
            >
              <option value="">-- اختر المادة --</option>
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_name_ar} ({c.course_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#AABCAF]">
              الفصل الدراسي (الترم) <span className="text-red-400">*</span>
            </label>
            <select
              value={selectedSemesterId}
              onChange={(e) => setSelectedSemesterId(e.target.value)}
              className="w-full rounded-xl border border-white/[0.07] bg-[#242D42] px-3.5 py-2.5 text-xs text-[#F4F7F6] outline-none transition-all focus:border-[#899C9A] focus:ring-2 focus:ring-[#899C9A]/20"
            >
              <option value="">-- اختر الفصل الدراسي --</option>
              {semesters.map((s) => (
                <option key={s.semester_id} value={s.semester_id}>
                  {s.name || `الفصل الدراسي ${s.semester_number}`}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-white/[0.07] bg-[#242D42] px-4 py-2.5 text-xs font-semibold text-[#AABCAF] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-[#899C9A] px-5 py-2.5 text-xs font-bold text-[#1D263B] shadow-md transition-all hover:bg-[#AABCAF] hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جاري الطرح...</span>
                </>
              ) : (
                <span>طرح المقرر</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCourseOfferingModal;
