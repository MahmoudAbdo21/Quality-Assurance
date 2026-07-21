import Link from "next/link";

export default function NotFound() {
  return (
    <main className="fatal-state">
      <h1>الصفحة غير متاحة</h1>
      <p>الرابط غير صحيح أو لا تملك صلاحية الوصول إلى هذه الصفحة.</p>
      <Link href="/" className="small-btn primary">العودة إلى المنصة</Link>
    </main>
  );
}
