import { logoutAdmin } from "@/app/actions/admin";
import DeleteForm from "@/components/admin/DeleteForms";
import { requireAdmin } from "@/lib/auth/admin";
import {
  getAdminStats,
  listAllMessages,
  listAllRegistrations,
  listAllTopics,
} from "@/lib/repositories/admin-repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function AdminPage() {
  await requireAdmin();
  const [stats, registrations, topics, messages] = await Promise.all([
    getAdminStats(),
    listAllRegistrations(),
    listAllTopics(),
    listAllMessages(),
  ]);

  return (
    <>
      <header className="admin-header">
        <div><h1>إدارة منصة ضمان الجودة والتدريب</h1><small>البيانات المحفوظة في Neon PostgreSQL</small></div>
        <form action={logoutAdmin}><button type="submit" className="small-btn muted">تسجيل الخروج</button></form>
      </header>
      <main className="admin-main">
        <section className="admin-stats">
          <div className="admin-stat"><strong>{stats.courses}</strong><span>الدورات المتاحة</span></div>
          <div className="admin-stat"><strong>{stats.registrations}</strong><span>التسجيلات</span></div>
          <div className="admin-stat"><strong>{stats.topics}</strong><span>موضوعات المنتدى</span></div>
          <div className="admin-stat"><strong>{stats.messages}</strong><span>رسائل التواصل</span></div>
        </section>

        <section className="admin-section">
          <h2>تسجيلات الدورات</h2>
          {registrations.length === 0 ? <p className="empty-state">لا توجد تسجيلات حتى الآن.</p> : (
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>المتدرب</th><th>الدورة</th><th>البيانات الأكاديمية</th><th>العنوان والسن</th><th>التاريخ</th><th>الإجراءات</th></tr></thead><tbody>
              {registrations.map((item) => <tr key={item.id}>
                <td><strong>{item.fullName}</strong></td>
                <td>{item.courseTitle}</td>
                <td>{item.university}<br />{item.college}<br />{item.degree}<br />{item.specialty}</td>
                <td>{item.address}<br />{item.age} عامًا</td>
                <td>{formatDate(item.createdAt)}</td>
                <td><div className="admin-actions"><a className="small-btn primary" href={`/certificates/${item.id}`}>الشهادة</a><DeleteForm id={item.id} kind="registration" /></div></td>
              </tr>)}
            </tbody></table></div>
          )}
        </section>

        <section className="admin-section">
          <h2>موضوعات المنتدى</h2>
          {topics.length === 0 ? <p className="empty-state">لا توجد موضوعات.</p> : (
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>الكاتب</th><th>العنوان</th><th>المحتوى</th><th>التاريخ</th><th>الإجراء</th></tr></thead><tbody>
              {topics.map((item) => <tr key={item.id}><td>{item.author}</td><td><strong>{item.title}</strong></td><td className="admin-message">{item.content}</td><td>{formatDate(item.createdAt)}</td><td><DeleteForm id={item.id} kind="topic" /></td></tr>)}
            </tbody></table></div>
          )}
        </section>

        <section className="admin-section">
          <h2>رسائل التواصل</h2>
          {messages.length === 0 ? <p className="empty-state">لا توجد رسائل.</p> : (
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>المرسل</th><th>البريد الإلكتروني</th><th>الرسالة</th><th>التاريخ</th><th>الإجراء</th></tr></thead><tbody>
              {messages.map((item) => <tr key={item.id}><td>{item.fullName}</td><td><a href={`mailto:${item.email}`}>{item.email}</a></td><td className="admin-message">{item.message}</td><td>{formatDate(item.createdAt)}</td><td><DeleteForm id={item.id} kind="message" /></td></tr>)}
            </tbody></table></div>
          )}
        </section>
      </main>
    </>
  );
}
