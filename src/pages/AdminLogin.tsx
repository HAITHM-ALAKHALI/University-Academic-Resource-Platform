import React, { useState } from "react";
import axios from "axios";
import { ArrowRight, GraduationCap, Moon, Sun } from "lucide-react";
import { apiClient } from "../services/api";
import { setAuthData } from "../services/authStorage";
import { interpretLoginResponse } from "../services/normalize/auth";
import type { LoginResponseWire } from "../services/normalize/auth";
import type { AuthenticatedUser, ApiErrorResponse } from "../types/api";
import { t } from "../data";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { useTheme } from "../hooks/useTheme";

export interface AdminLoginProps {
  onLoginSuccess?: (user: AuthenticatedUser) => void;
  onBackToHome?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onLoginSuccess,
  onBackToHome,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const tx = t.ar;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. الاتصال بمسار الـ JWT Login الجديد
      const res = await apiClient.post<LoginResponseWire>("/login", {
        email: email.trim(),
        password,
      });

      const outcome = interpretLoginResponse(res.data);

      if (outcome.kind === "success") {
        // 2. تخزين التوكن وبيانات المستخدم عبر طبقة التخزين الموحّدة
        //    expires_in يُخزَّن لأن الـ Backend يرفض تجديد التوكن المنتهي،
        //    فيجب التجديد قبل انتهاء الصلاحية.
        setAuthData(outcome.accessToken, outcome.user, outcome.expiresIn);

        if (onLoginSuccess) {
          onLoginSuccess(outcome.user);
        } else {
          window.location.href = "/";
        }
      } else if (outcome.kind === "invalid") {
        // استجابة ناجحة ظاهرياً لكنها لا تحمل مستخدماً صالحاً
        setError(
          "تعذر قراءة بيانات المستخدم من الخادم. يرجى المحاولة مرة أخرى.",
        );
      } else {
        setError(outcome.backendMessage || "فشل التحقق من بيانات الدخول");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(err) && err.response) {
        const errorData = err.response.data;
        if (errorData?.errors) {
          const firstKey = Object.keys(errorData.errors)[0];
          setError(
            errorData.errors[firstKey]?.[0] || "بيانات الاعتماد غير صحيحة",
          );
        } else {
          setError(
            errorData?.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة",
          );
        }
      } else {
        setError(
          "تعذر الاتصال بالخادم، تأكد من تشغيل السيرفر php artisan serve",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink" dir="rtl">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-ink text-canvas"
            >
              <GraduationCap className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 leading-none">
              <span className="block font-display text-base font-semibold text-ink">
                دراستي
              </span>
              <span className="mt-1 block truncate font-mono text-[10px] text-ink-3">
                {tx.hero.badge}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            <IconButton
              label={
                theme === "dark"
                  ? "التبديل إلى الوضع الفاتح"
                  : "التبديل إلى الوضع الداكن"
              }
              onClick={toggleTheme}
              size="sm"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </IconButton>

            {onBackToHome && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onBackToHome}
                leftIcon={
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                }
              >
                <span className="hidden sm:inline">العودة للرئيسية</span>
                <span className="sm:hidden">رجوع</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-16 lg:px-8 lg:py-16">
        <section aria-labelledby="login-context" className="hidden lg:block">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-accent" />
            <span className="font-mono text-[11px] text-accent">
              لوحة التحكم · دخول مقيّد
            </span>
          </div>

          <h2
            id="login-context"
            className="mt-6 max-w-md font-display text-4xl font-semibold leading-tight text-ink"
          >
            {tx.admin.title}
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-2">
            {tx.admin.subtitle}
          </p>

          <div className="mt-10 max-w-md border-t border-line pt-4">
            <p className="font-mono text-[11px] text-ink-3">
              University Academic Resource Platform
            </p>
          </div>
        </section>

        <section
          aria-labelledby="login-title"
          className="w-full border border-line bg-surface p-6 sm:p-8"
        >
          <h1
            id="login-title"
            className="font-display text-2xl font-semibold text-ink"
          >
            تسجيل دخول المشرف
          </h1>
          <p className="mt-1.5 text-sm text-ink-2">
            أدخل بيانات الاعتماد الخاصة بحساب المشرف للمتابعة.
          </p>

          {error && (
            <Alert tone="error" className="mt-5">
              {error}
            </Alert>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <Field label="البريد الإلكتروني" htmlFor="admin-email" required>
              <Input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@example.com"
              />
            </Field>

            <Field label="كلمة المرور" htmlFor="admin-password" required>
              <Input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </Field>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={loading}
            >
              {loading ? "جاري التحقق..." : "تسجيل الدخول"}
            </Button>
          </form>
        </section>
      </main>

      <footer className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-ink-3 sm:px-6 lg:px-8">
          © 2024 AcadResources · جميع الحقوق محفوظة
        </p>
      </footer>
    </div>
  );
};

export default AdminLogin;
