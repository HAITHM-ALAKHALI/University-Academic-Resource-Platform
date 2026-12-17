import { useState } from "react";
import {
  Settings,
  Shield,
  Palette,
  HardDrive,
  Mail,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { Alert } from "../../../ui/Alert";
import { Checkbox } from "../../../ui/Checkbox";
import { Field } from "../../../ui/Field";
import { Input } from "../../../ui/Input";
import { PageHeader } from "../../../ui/PageHeader";
import { cn } from "../../../ui/cn";

export function AdminSettingsView() {
  const [activeSection, setActiveSection] = useState("general");

  const sections = [
    { id: "general", label: "عام", icon: <Settings className="h-4 w-4" /> },
    { id: "security", label: "الأمان", icon: <Shield className="h-4 w-4" /> },
    {
      id: "appearance",
      label: "المظهر",
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: "storage",
      label: "التخزين",
      icon: <HardDrive className="h-4 w-4" />,
    },
    {
      id: "email",
      label: "البريد الإلكتروني",
      icon: <Mail className="h-4 w-4" />,
    },
    {
      id: "backup",
      label: "النسخ الاحتياطي",
      icon: <RotateCcw className="h-4 w-4" />,
    },
  ];

  const ToggleRow = ({
    initial,
    label,
    description,
  }: {
    initial: boolean;
    label: string;
    description: string;
  }) => {
    const [checked, setChecked] = useState(initial);

    return (
      <div className="border-b border-line py-3">
        <Checkbox
          checked={checked}
          onChange={() => setChecked((value) => !value)}
          label={label}
          description={description}
        />
      </div>
    );
  };

  const FieldRow = ({
    label,
    value,
    type = "text",
    dir,
  }: {
    label: string;
    value: string;
    type?: string;
    dir?: "ltr" | "rtl";
  }) => {
    const fieldId = `settings-${label.replace(/\s+/g, "-")}`;

    return (
      <Field label={label} htmlFor={fieldId}>
        <Input
          id={fieldId}
          defaultValue={value}
          type={type}
          dir={dir}
          readOnly
        />
      </Field>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="النظام"
        title="إعدادات المنصة"
        description="مراجعة الإعدادات العامة والأمنية وإعدادات التخزين."
      />

      <Alert tone="info" title="إعدادات للعرض فقط">
        هذه الحقول تعكس نموذجاً توضيحياً للإعدادات ولا تحفظ تغييرات فعلية بعد.
      </Alert>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <nav
          aria-label="أقسام الإعدادات"
          className="h-fit border border-line bg-surface p-2"
        >
          {sections.map((section) => {
            const active = activeSection === section.id;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-ring flex min-h-11 w-full items-center gap-3 rounded-control border-s-2 px-3 text-start text-base transition-colors",
                  active
                    ? "border-accent bg-accent-tint font-medium text-accent"
                    : "border-transparent text-ink-2 hover:bg-surface-2 hover:text-ink",
                )}
              >
                <span
                  className={active ? "text-accent" : "text-ink-3"}
                  aria-hidden="true"
                >
                  {section.icon}
                </span>
                {section.label}
              </button>
            );
          })}
        </nav>

        <section className="border border-line bg-surface p-4 lg:col-span-3">
          {activeSection === "general" && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                إعدادات عامة
              </h2>
              <FieldRow label="اسم المنصة" value="دراستي" />
              <FieldRow
                label="وصف المنصة"
                value="منصة موارد أكاديمية شاملة للجامعات"
              />
              <FieldRow
                label="البريد الإلكتروني الرسمي"
                value="admin@drasty.edu"
                type="email"
              />
              <FieldRow label="رقم الهاتف" value="+20 123 456 7890" dir="ltr" />
            </div>
          )}

          {activeSection === "security" && (
            <div>
              <h2 className="mb-1 font-display text-lg font-semibold text-ink">
                إعدادات الأمان
              </h2>
              <ToggleRow
                initial
                label="التحقق بخطوتين (2FA)"
                description="إضافة طبقة حماية إضافية لتسجيل الدخول"
              />
              <ToggleRow
                initial
                label="تسجيل أنشطة الدخول"
                description="حفظ سجل كامل لعمليات تسجيل الدخول"
              />
              <ToggleRow
                initial={false}
                label="تسجيل الخروج التلقائي"
                description="تسجيل الخروج تلقائياً بعد 30 دقيقة خمول"
              />
              <ToggleRow
                initial
                label="تشفير الملفات السحابية"
                description="تشفير الملفات المرفوعة بتشفير AES-256"
              />
            </div>
          )}

          {activeSection === "appearance" && (
            <div>
              <h2 className="mb-1 font-display text-lg font-semibold text-ink">
                إعدادات المظهر
              </h2>
              <ToggleRow
                initial
                label="الوضع الداكن الافتراضي"
                description="استخدام السمة الداكنة كوضع أساسي"
              />
              <ToggleRow
                initial
                label="تأثيرات الشفافية والزجاج"
                description="إعداد قديم لا يعكس نظام التصميم الحالي"
              />
            </div>
          )}

          {activeSection === "storage" && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                إدارة التخزين
              </h2>
              <div className="border border-line bg-surface-2 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-base text-ink-2">المساحة المستهلكة</span>
                  <span
                    dir="ltr"
                    className="font-mono text-base tabular-nums text-ink"
                  >
                    42.6 GB / 100 GB
                  </span>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden bg-line">
                  <div className="h-full w-[42.6%] bg-accent" />
                </div>
              </div>
              <FieldRow label="الحد الأقصى لحجم الملف (MB)" value="50" />
              <ToggleRow
                initial
                label="ضغط الصور والمستندات تلقائياً"
                description="تقليل استهلاك المساحة السحابية"
              />
            </div>
          )}

          {activeSection === "email" && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                إعدادات البريد الإلكتروني
              </h2>
              <FieldRow label="خادم SMTP" value="smtp.gmail.com" />
              <FieldRow label="منفذ SMTP" value="587" />
              <FieldRow
                label="البريد المرسل"
                value="noreply@drasty.edu"
                type="email"
              />
            </div>
          )}

          {activeSection === "backup" && (
            <div>
              <h2 className="mb-3 font-display text-lg font-semibold text-ink">
                النسخ الاحتياطي والاستعادة
              </h2>
              <div className="mb-4 flex items-center gap-3 border border-line bg-surface-2 p-4">
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-success"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-base font-medium text-ink">
                    آخر نسخة احتياطية: اليوم في 03:00 ص
                  </p>
                  <p className="mt-0.5 text-base text-ink-2">
                    حجم النسخة: 12.4 GB — قيمة توضيحية.
                  </p>
                </div>
              </div>
              <ToggleRow
                initial
                label="نسخ احتياطي تلقائي يومي"
                description="يتم كل يوم عند الساعة 3 صباحاً"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminSettingsView;
