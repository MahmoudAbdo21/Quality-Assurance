import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAdmin } from "@/app/actions/admin";
import { isAdminAuthenticated } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { searchParams: Promise<{ error?: string }> };

const errors: Record<string, string> = {
  invalid: "بيانات الدخول غير صحيحة.",
  rate: "تم تجاوز عدد المحاولات المسموح. حاول مرة أخرى بعد 15 دقيقة.",
  unavailable: "تسجيل الدخول غير متاح حاليًا. راجع إعدادات النظام وقاعدة البيانات.",
};

export default async function AdminLoginPage({ searchParams }: Props) {
  if (await isAdminAuthenticated()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <main className="login-page">
      <section className="login-card">
        <h1>دخول إدارة المنصة</h1>
        <p>هذه الصفحة مخصصة لمسؤول النظام فقط.</p>
        {error && errors[error] && <div className="login-error" role="alert">{errors[error]}</div>}
        <form action={loginAdmin}>
          <div className="form-group">
            <label htmlFor="username">اسم المستخدم</label>
            <input id="username" name="username" type="text" autoComplete="username" maxLength={120} required />
          </div>
          <div className="form-group">
            <label htmlFor="password">كلمة المرور</label>
            <input id="password" name="password" type="password" autoComplete="current-password" maxLength={512} required />
          </div>
          <button type="submit" className="action-btn">تسجيل الدخول الآمن</button>
        </form>
        <Link href="/" className="cert-link">العودة إلى المنصة</Link>
      </section>
    </main>
  );
}
