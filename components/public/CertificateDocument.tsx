import type { Registration } from "@/lib/types";

function formatArabicDate(value: string): string {
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

export default function CertificateDocument({ registration }: { registration: Registration }) {
  return (
    <div className="certificate-print-frame">
      <div className="cert-header">شهادة إتمام برنامج تدريبي</div>
      <div className="cert-sub">مركز ضمان الجودة والتدريب الأكاديمي</div>
      <div className="cert-body">
        تشهد إدارة المركز بأن السيد / السيدّة: <span className="highlight-text">{registration.fullName}</span>،
        البالغ من العمر (<span className="highlight-text">{registration.age}</span>) عاماً والمقيم في
        (<span className="highlight-text">{registration.address}</span>)، <br />
        والمقيد بـ <span className="highlight-text">{registration.university}</span> -
        <span className="highlight-text"> {registration.college}</span> باعتباره حاصلاً على درجة:
        (<span className="highlight-text">{registration.degree}</span>) في تخصص:
        (<span className="highlight-text">{registration.specialty}</span>)، <br />
        قد اجتاز بنجاح متطلبات البرنامج التدريبي التفاعلي والمعنون بـ:
        <div className="certificate-course-title">&quot; {registration.courseTitle} &quot;</div>
        والذي تم عقده وتنظيمه رقمياً لرفع كفاءة أطراف المنظومة التعليمية في مجالات الجودة والاعتماد، واستوفى كافة أدوات القياس والتقييم المطلوبة في تاريخ:
        <span className="highlight-text"> {formatArabicDate(registration.createdAt)}</span>.
      </div>
      <div className="cert-footer-row">
        <div><strong>إدارة مركز ضمان الجودة</strong><br /><br />ــــــــــــــــــــــــــــــــــــــــ</div>
        <div><strong>إدارة التدريب وتطوير القدرات</strong><br /><br />ــــــــــــــــــــــــــــــــــــــــ</div>
      </div>
    </div>
  );
}
