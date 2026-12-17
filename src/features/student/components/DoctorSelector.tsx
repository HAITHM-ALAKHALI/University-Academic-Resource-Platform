import { Check, Mail, Phone, UserCheck } from "lucide-react";
import type { Doctor } from "../../../types/academic";
import { Badge } from "../../../ui/Badge";
import { cn } from "../../../ui/cn";

export interface DoctorSelectorProps {
  courseDoctors: Doctor[];
  selectedDoctorId?: string;
  activeDoctor?: Doctor;
  onSelectDoctor: (doctorId?: string) => void;
}

export function DoctorSelector({
  courseDoctors,
  selectedDoctorId,
  activeDoctor,
  onSelectDoctor,
}: DoctorSelectorProps) {
  return (
    <div className="space-y-4 rounded-panel border border-line bg-surface p-4 text-ink sm:p-5">
      {courseDoctors.length > 0 && (
        <div
          role="group"
          aria-labelledby="doctor-filter-label"
          className="flex flex-wrap items-center gap-2"
        >
          <span
            id="doctor-filter-label"
            className="me-1 text-base font-medium text-ink-3"
          >
            تصفية حسب الدكتور:
          </span>

          <button
            type="button"
            onClick={() => onSelectDoctor(undefined)}
            aria-pressed={!selectedDoctorId}
            className={cn(
              "focus-ring inline-flex min-h-11 items-center gap-2 rounded-control border px-3 py-2 text-base transition-colors",
              !selectedDoctorId
                ? "border-accent bg-accent-tint font-medium text-accent"
                : "border-line bg-surface text-ink-2 hover:border-line-strong hover:bg-surface-2 hover:text-ink",
            )}
          >
            {!selectedDoctorId && (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>جميع المحاضرين</span>
          </button>

          {courseDoctors.map((doc) => {
            const isSelected = selectedDoctorId === doc.id;

            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectDoctor(doc.id)}
                aria-pressed={isSelected}
                className={cn(
                  "focus-ring inline-flex min-h-11 items-center gap-2 rounded-control border px-3 py-2 text-base transition-colors",
                  isSelected
                    ? "border-accent bg-accent-tint font-medium text-accent"
                    : "border-line bg-surface text-ink-2 hover:border-line-strong hover:bg-surface-2 hover:text-ink",
                )}
              >
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{doc.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {activeDoctor ? (
        <section
          aria-labelledby="active-doctor-heading"
          className={cn(
            courseDoctors.length > 0 && "border-t border-line pt-4",
          )}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control border border-line bg-surface-2 font-display text-lg font-semibold text-accent"
            >
              {activeDoctor.name.replace("د. ", "").charAt(0)}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent" size="sm">
                  مدرس المادة
                </Badge>
                <span className="text-base text-ink-2">
                  {activeDoctor.academicTitle} · قسم {activeDoctor.department}
                </span>
              </div>

              <h2
                id="active-doctor-heading"
                className="mt-1 font-display text-lg font-semibold leading-snug text-ink sm:text-xl"
              >
                تدريس: {activeDoctor.name}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-2">
                <span className="inline-flex min-w-0 items-center gap-1.5 font-mono">
                  <Mail
                    className="h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span className="break-all">{activeDoctor.email}</span>
                </span>
                <span aria-hidden="true" className="text-ink-3">
                  ·
                </span>
                <span
                  className="inline-flex items-center gap-1.5 font-mono"
                  dir="ltr"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>{activeDoctor.phone}</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      ) : selectedDoctorId ? (
        <div
          className={cn(
            "flex items-start gap-2.5 text-base text-ink-2",
            courseDoctors.length > 0 && "border-t border-line pt-4",
          )}
        >
          <UserCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
            aria-hidden="true"
          />
          <p>المدرس المحدد غير متاح حالياً.</p>
        </div>
      ) : courseDoctors.length > 0 ? (
        <div
          className={cn(
            "flex flex-col gap-2 border-t border-line pt-4 text-base text-ink-2 sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <p className="flex items-start gap-2">
            <UserCheck
              className="mt-1 h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>
              يتم حالياً عرض{" "}
              <strong className="font-medium text-ink">
                جميع الموارد والملفات
              </strong>{" "}
              لكافة مدرسي المادة (
              {courseDoctors.map((d) => d.name).join("، ")}).
            </span>
          </p>
          <p className="shrink-0 text-base font-medium text-accent">
            اختر دكتوراً من الأعلى لعرض ملفاته الخاصة
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 text-base text-ink-2">
          <UserCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
            aria-hidden="true"
          />
          <p>لم تُسند هيئة تدريس لهذا المقرر حالياً.</p>
        </div>
      )}
    </div>
  );
}

export default DoctorSelector;
