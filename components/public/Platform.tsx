"use client";

import { FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import {
  publishForumTopic,
  registerForCourse,
  sendContactMessage,
} from "@/app/actions/public";
import type { Course, ForumTopic, Registration } from "@/lib/types";

type TabId = "home" | "courses" | "certificates" | "forum" | "know-more" | "about" | "contact";

type Props = {
  courses: Course[];
  initialTopics: ForumTopic[];
  initialRegistrations: Registration[];
};

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "home", label: "الرئيسية" },
  { id: "courses", label: "الدورات التدريبية" },
  { id: "certificates", label: "الشهادات والاعتمادات" },
  { id: "forum", label: "منتدى النقاش" },
  { id: "know-more", label: "اعرف المزيد" },
  { id: "about", label: "من نحن" },
  { id: "contact", label: "اتصل بنا" },
];

const certificateTitles = [
  "شهادة المفاهيم الأساسية للجودة",
  "شهادة مهارات التقويم الذاتي",
  "شهادة إعداد الدراسة الذاتية",
  "شهادة معايير الاعتماد",
  "شهادة توصيف البرامج والمقررات",
  "شهادة صياغة نواتج التعلم",
  "شهادة مؤشرات الأداء KPIs",
  "شهادة التخطيط الاستراتيجي",
  "شهادة تحليل الاستبيانات",
  "شهادة التقارير وخطط التحسين",
];

const knowSlides = [
  ["1. ثقافة الجودة الشاملة (TQM)", "التزام مؤسسي كامل بالارتقاء بكافة مفاصل العملية التعليمية والإدارية لتحقيق التميز، لتصبح الجودة أسلوب حياة وليس مجرد متطلب شكلي."],
  ["2. التركيز المستمر على الطلاب", "الجودة الحقيقية تبدأ بتفهم احتياجات الطلاب والمجتمع، والعمل الدؤوب على تجاوز توقعاتهم وتطوير مهاراتهم التنافسية."],
  ["3. القيادة الأكاديمية الفعالة", "توحيد الرؤية والرسالة لتهيئة بيئة تدعم الابتكار، حيث تلعب القيادة الدور المحوري في توجيه المؤسسة نحو الاعتماد."],
  ["4. التحسين المستمر (Kaizen)", "عملية ديناميكية لا تتوقف، تعتمد على التقييم الدوري وتحديث البرامج والمقررات لمواكبة التطورات العالمية المتسارعة."],
  ["5. منهجية إدارة العمليات", "إدارة الأنشطة الأكاديمية والموارد كعمليات مترابطة، مما يضمن كفاءة المخرجات وتقليل الهدر في الوقت والجهد."],
  ["6. القرارات المبنية على الأدلة", "الاعتماد الكلي على تحليل البيانات الدقيقة، واستبيانات التقييم، ومؤشرات الأداء (KPIs) لاتخاذ قرارات تطويرية صائبة."],
  ["7. مشاركة جميع الأطراف المعنية", "الجودة مسؤولية جماعية، تتطلب تضافر وتفاعل الإدارة، وأعضاء هيئة التدريس، والطلاب، وسوق العمل لبناء شراكات ناجحة."],
  ["8. الاعتماد كأداة وليس غاية", "الحصول على شهادة الاعتماد هو تتويج لجهود الجودة، ولكنه يمثل نقطة الانطلاق نحو مرحلة جديدة من التميز والمنافسة الدولية."],
] as const;

const aboutSlides = [
  ["1. مفهوم الجودة الشاملة", "الجودة ممارسة يومية ترتكز على إتقان العمل الأكاديمي."],
  ["2. الاعتماد المؤسسي والبرامجي", "الاعتراف الرسمي بكفاءة المؤسسة وفقاً للمعايير القياسية للهيئة القومية."],
  ["3. دورة التحسين (كايزن)", "التخطيط، التنفيذ، التقييم، والمراجعة بشكل دائم لضمان استدامة الريادة."],
  ["4. نواتج التعلم المستهدفة (ILOs)", "تُقاس الجودة بما يكتسبه المتعلم فعلياً من مهارات ومعارف قابلة للتطبيق."],
  ["5. المشاركة المجتمعية", "الجودة تتطلب تضافر جهود الطلاب وأعضاء هيئة التدريس والمجتمع المدني."],
  ["6. الشفافية والمحاسبية", "توفير أدلة وشواهد دقيقة تدعم اتخاذ القرارات الإدارية المبنية على البيانات."],
  ["7. الرقمنة والابتكار الأكاديمي", "التحول الرقمي هو الأداة الرئيسية لتسريع عمليات الجودة وتحليل المؤشرات."],
] as const;

function formatArabicDate(value: string): string {
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

function CertificateContent({ registration }: { registration: Registration }) {
  return (
    <>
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
        <div style={{ margin: "15px 0", fontSize: 20, fontWeight: "bold", color: "var(--primary-color)", textShadow: "1px 1px 1px #eee" }}>
          &quot; {registration.courseTitle} &quot;
        </div>
        والذي تم عقده وتنظيمه رقمياً لرفع كفاءة أطراف المنظومة التعليمية في مجالات الجودة والاعتماد، واستوفى كافة أدوات القياس والتقييم المطلوبة في تاريخ:
        <span className="highlight-text"> {formatArabicDate(registration.createdAt)}</span>.
      </div>
      <div className="cert-footer-row">
        <div><strong>إدارة مركز ضمان الجودة</strong><br /><br />ــــــــــــــــــــــــــــــــــــــــ</div>
        <div><strong>إدارة التدريب وتطوير القدرات</strong><br /><br />ــــــــــــــــــــــــــــــــــــــــ</div>
      </div>
    </>
  );
}

export default function Platform({ courses, initialTopics, initialRegistrations }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [topics, setTopics] = useState(initialTopics);
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [registrationCourse, setRegistrationCourse] = useState<Course | null>(null);
  const [certificate, setCertificate] = useState<Registration | null>(null);
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [knowIndex, setKnowIndex] = useState(0);
  const [aboutIndex, setAboutIndex] = useState(0);

  const registrationByCourse = useMemo(
    () => new Map(registrations.map((item) => [item.courseId, item])),
    [registrations],
  );

  useEffect(() => {
    if (activeTab !== "know-more") return;
    const timer = window.setInterval(() => setKnowIndex((current) => (current + 1) % knowSlides.length), 6000);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "about") return;
    const timer = window.setInterval(() => setAboutIndex((current) => (current + 1) % aboutSlides.length), 4500);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  function changeTab(tab: TabId) {
    setActiveTab(tab);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showResult(type: "success" | "error", text: string) {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 7000);
  }

  function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!registrationCourse) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await registerForCourse({
        courseId: registrationCourse.id,
        fullName: data.get("fullName"),
        age: data.get("age"),
        address: data.get("address"),
        university: data.get("university"),
        college: data.get("college"),
        degree: data.get("degree"),
        specialty: data.get("specialty"),
      });
      if (!result.ok) {
        showResult("error", result.message);
        return;
      }
      setRegistrations((items) => [result.data, ...items]);
      setRegistrationCourse(null);
      form.reset();
      showResult("success", result.message);
    });
  }

  function submitTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await publishForumTopic({
        author: data.get("author"),
        title: data.get("title"),
        content: data.get("content"),
      });
      if (!result.ok) {
        showResult("error", result.message);
        return;
      }
      setTopics((items) => [result.data, ...items]);
      setTopicModalOpen(false);
      form.reset();
      showResult("success", result.message);
    });
  }

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await sendContactMessage({
        fullName: data.get("fullName"),
        email: data.get("email"),
        message: data.get("message"),
      });
      if (!result.ok) {
        showResult("error", result.message);
        return;
      }
      form.reset();
      showResult("success", result.message);
    });
  }

  return (
    <div className="site-shell">
      <header className="main-header">
        <div className="brand">البيئة الرقمية لضمان الجودة والتدريب</div>
        <div style={{ fontSize: 14 }}>نظام متكامل للاعتماد الأكاديمي</div>
      </header>

      <nav className="tabs-navigation" aria-label="التنقل الرئيسي">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => changeTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {notice && <div className={`inline-notice ${notice.type}`} role="status">{notice.text}</div>}

      <main className="content-container">
        <section id="home" className={`tab-content ${activeTab === "home" ? "active" : ""}`}>
          <div className="hero-section">
            <h1 style={{ color: "var(--primary-color)", marginBottom: 10 }}>أهلاً بكم في بيئة التدريب التفاعلية الشاملة</h1>
            <p>نظام ذكي لجمع بيانات المتدربين وبناء الكفايات وإصدار وثائق الاجتياز المعتمدة فورياً، مصمم لتقديم الدعم وبناء قدرات الطلاب وأعضاء هيئة التدريس في مجالات الجودة والاعتماد.</p>
            <div className="stats-row">
              <div className="stat-item"><h2>{courses.length}</h2><p>البرامج المتاحة</p></div>
              <div className="stat-item"><h2 style={{ color: "var(--accent-color)" }}>{registrations.length}</h2><p>الدورات المسجلة</p></div>
              <div className="stat-item"><h2 style={{ color: "var(--success-color)" }}>{registrations.length}</h2><p>الشهادات المكتسبة</p></div>
            </div>
            <h3 style={{ textAlign: "center", color: "var(--primary-color)", marginTop: 50 }}>أدوات القياس والتقييم الأساسية</h3>
            <div className="horizontal-grid" style={{ marginTop: 25 }}>
              <div className="interactive-card" style={{ minWidth: 280 }}><h3 style={{ color: "var(--secondary-color)" }}>1. الاختبار التحصيلي</h3><p>قياس الجوانب المعرفية ومستويات التذكر والفهم والتطبيق لدى المتدربين لضمان جودة المخرجات بدقة.</p></div>
              <div className="interactive-card" style={{ minWidth: 280 }}><h3 style={{ color: "var(--secondary-color)" }}>2. بطاقة ملاحظة الأداء</h3><p>رصد الجوانب المهارية والعملية أثناء التطبيقات الميدانية وورش العمل ومقارنتها بمعايير الاعتماد.</p></div>
            </div>
          </div>
        </section>

        <section id="courses" className={`tab-content ${activeTab === "courses" ? "active" : ""}`}>
          <h2 style={{ textAlign: "center", marginBottom: 30, color: "var(--primary-color)" }}>برامج الجودة والاعتماد الأكاديمي</h2>
          <div className="horizontal-grid">
            {courses.map((course) => {
              const registered = registrationByCourse.has(course.id);
              return (
                <div className="interactive-card" key={course.id}>
                  <div><h3>{course.title}</h3><p>{course.description}</p></div>
                  <button
                    type="button"
                    className={`action-btn ${registered ? "registered" : ""}`}
                    disabled={registered || pending}
                    onClick={() => setRegistrationCourse(course)}
                  >
                    {registered ? "✓ تم التسجيل بنجاح" : "تسجيل الآن"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section id="certificates" className={`tab-content ${activeTab === "certificates" ? "active" : ""}`}>
          <h2 style={{ textAlign: "center", marginBottom: 10, color: "var(--primary-color)" }}>الشهادات والاعتمادات الرقمية</h2>
          <p style={{ textAlign: "center", marginBottom: 40, color: "#64748b" }}>تظهر الشهادات هنا فور تسجيلك بالدورات، مدمجة ببياناتك الأكاديمية الجاهزة للطباعة.</p>
          <div className="horizontal-grid">
            {courses.map((course, index) => {
              const registration = registrationByCourse.get(course.id);
              return (
                <div className={`certificate-box ${registration ? "unlocked" : ""}`} key={course.id}>
                  <span className={`status-badge ${registration ? "badge-unlocked" : "badge-locked"}`}>{registration ? "متاحة للطباعة" : "مغلقة"}</span>
                  <h4 style={{ marginTop: 15, color: "var(--primary-color)" }}>{certificateTitles[index] ?? `شهادة ${course.title}`}</h4>
                  <p style={{ fontSize: 13, color: "#64748b", margin: "15px 0", flexGrow: 1 }}>تمنح للمتدرب لتوثيق الجدارة والكفاءة في هذا المجال الأكاديمي.</p>
                  <button
                    type="button"
                    className="action-btn"
                    disabled={!registration}
                    style={{ backgroundColor: registration ? "var(--primary-color)" : "#cbd5e1", cursor: registration ? "pointer" : "not-allowed" }}
                    onClick={() => registration && setCertificate(registration)}
                  >
                    {registration ? "استعراض وطباعة الشهادة الرقمية" : "معاينة أو طباعة الشهادة"}
                  </button>
                  {registration && <a className="cert-link" href={`/certificates/${registration.id}`}>فتح الشهادة في صفحة مستقلة</a>}
                </div>
              );
            })}
          </div>
        </section>

        <section id="forum" className={`tab-content ${activeTab === "forum" ? "active" : ""}`}>
          <div className="hero-section" style={{ background: "transparent", boxShadow: "none", padding: "10px 0" }}>
            <div className="forum-toolbar">
              <h2>النقاشات الأكاديمية الفعالة</h2>
              <button type="button" className="add-topic-btn" onClick={() => setTopicModalOpen(true)}><span>+</span> أضف موضوعاً جديداً</button>
            </div>
            <div>
              {topics.map((topic, index) => (
                <div className="forum-thread-modern" key={topic.id} style={index === 0 && !initialTopics.some((item) => item.id === topic.id) ? { borderRightColor: "var(--success-color)" } : undefined}>
                  <div className="thread-avatar">{topic.author.charAt(0).toUpperCase()}</div>
                  <div className="thread-content">
                    <div className="thread-title">{topic.title}</div>
                    <div className="thread-meta"><span>بواسطة: {topic.author}</span><span>تاريخ: {formatArabicDate(topic.createdAt)}</span></div>
                    <p className="thread-text">{topic.content}</p>
                    <div className="thread-actions">
                      <button type="button" className="thread-action-btn" disabled>💬 {topic.replyCount} ردود</button>
                      <button type="button" className="thread-action-btn" disabled>👍 {topic.likeCount} إعجاب</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="know-more" className={`tab-content ${activeTab === "know-more" ? "active" : ""}`}>
          <h2 style={{ textAlign: "center", marginBottom: 30, color: "var(--primary-color)" }}>مضامين ومعلومات هامة عن إدارة الجودة</h2>
          <div className="know-slider-container">
            {knowSlides.map(([title, text], index) => (
              <div className={`know-slide ${knowIndex === index ? "active" : ""}`} key={title}><div className="know-slide-content"><h3>{title}</h3><p>{text}</p></div></div>
            ))}
            <button type="button" aria-label="الشريحة السابقة" className="know-nav-btn know-prev" onClick={() => setKnowIndex((knowIndex + 1) % knowSlides.length)}>&#10095;</button>
            <button type="button" aria-label="الشريحة التالية" className="know-nav-btn know-next" onClick={() => setKnowIndex((knowIndex - 1 + knowSlides.length) % knowSlides.length)}>&#10094;</button>
            <div className="know-dots-container">{knowSlides.map(([,], index) => <button type="button" aria-label={`الانتقال إلى الشريحة ${index + 1}`} className={`know-dot ${knowIndex === index ? "active" : ""}`} key={index} onClick={() => setKnowIndex(index)} />)}</div>
          </div>
        </section>

        <section id="about" className={`tab-content ${activeTab === "about" ? "active" : ""}`}>
          <div className="hero-section" style={{ maxWidth: 900, margin: "0 auto", textAlign: "justify", lineHeight: 2 }}>
            <h2 style={{ textAlign: "center", color: "var(--primary-color)", marginBottom: 20 }}>عن المنصة وهيئة التدريب</h2>
            <p style={{ fontSize: 16 }}>تعتبر هيئة التدريب بجامعة الأزهر صرحاً أكاديمياً رائداً يهدف إلى نشر ثقافة الجودة والاعتماد المؤسسي. وتعمل الهيئة بصفة مستمرة على توفير بيئة تفاعلية تخدم مسيرة التطوير المهني لجميع منسوبي الجامعة لتلبية الاحتياجات الأكاديمية والتقنية المعاصرة.</p>
            <p style={{ fontSize: 16, marginTop: 15 }}>يشرف على تصميم وتطوير البرامج والمواد الأكاديمية ونظم التقويم الذاتي بالمنصة نخبة من الخبراء وأعضاء هيئة التدريس ذوي الكفاءة العالية، نذكر منهم <strong>أ.م.د. سيد سيد أحمد غريب</strong> (أستاذ تكنولوجيا التعليم المساعد)، و <strong>د. محمود عتاقي</strong>، و <strong>د. أسامة زينهم</strong>، و <strong>د. هاشم الشرنوبي</strong>، وذلك لضمان تقديم مخرجات تعليمية تحقق أعلى مقاييس الجودة وتدعم بنية التعلم الإلكتروني.</p>
          </div>
          <h3 style={{ textAlign: "center", color: "var(--primary-color)", marginTop: 50 }}>الركائز السبع لضمان الجودة</h3>
          <div className="modern-slider-wrapper">
            <div className="modern-slides-inner" style={{ transform: `translateX(${aboutIndex * 100}%)` }}>
              {aboutSlides.map(([title, text]) => <div className="modern-slide" key={title}><h3>{title}</h3><p>{text}</p></div>)}
            </div>
            <button type="button" aria-label="الشريحة السابقة" className="modern-nav-btn modern-prev" onClick={() => setAboutIndex((aboutIndex + 1) % aboutSlides.length)}>&#10095;</button>
            <button type="button" aria-label="الشريحة التالية" className="modern-nav-btn modern-next" onClick={() => setAboutIndex((aboutIndex - 1 + aboutSlides.length) % aboutSlides.length)}>&#10094;</button>
            <div className="modern-dots">{aboutSlides.map(([,], index) => <button type="button" aria-label={`الانتقال إلى الركيزة ${index + 1}`} className={`mdot ${aboutIndex === index ? "active" : ""}`} key={index} onClick={() => setAboutIndex(index)} />)}</div>
          </div>
        </section>

        <section id="contact" className={`tab-content ${activeTab === "contact" ? "active" : ""}`}>
          <div className="hero-section" style={{ maxWidth: 700, margin: "0 auto" }}>
            <h2 style={{ color: "var(--primary-color)", marginBottom: 20 }}>تواصل معنا</h2>
            <p style={{ marginBottom: 25, color: "#666" }}>نسعد باستقبال استفساراتكم واقتراحاتكم لتطوير منظومة التدريب والجودة.</p>
            <form onSubmit={submitContact} style={{ textAlign: "right" }}>
              <div className="form-grid">
                <div className="form-group full-width"><label htmlFor="contactFullName">الاسم الكريم:</label><input id="contactFullName" name="fullName" type="text" minLength={2} maxLength={160} required placeholder="أدخل اسمك" /></div>
                <div className="form-group full-width"><label htmlFor="contactEmail">البريد الإلكتروني:</label><input id="contactEmail" name="email" type="email" maxLength={254} required placeholder="example@alazhar.edu.eg" /></div>
                <div className="form-group full-width"><label htmlFor="contactMessage">الرسالة أو الاستفسار:</label><textarea id="contactMessage" name="message" rows={5} minLength={10} maxLength={3000} required placeholder="اكتب رسالتك هنا..." /></div>
                <div className="form-group full-width"><button type="submit" className="action-btn" disabled={pending}>{pending ? "جارٍ الإرسال..." : "إرسال الرسالة"}</button></div>
              </div>
            </form>
          </div>
        </section>
      </main>

      <div className="modal" aria-hidden={!registrationCourse} onMouseDown={(event) => event.target === event.currentTarget && setRegistrationCourse(null)}>
        <div className="modal-content" role="dialog" aria-modal="true" aria-label="استمارة التسجيل">
          <button type="button" className="close-modal" aria-label="إغلاق" onClick={() => setRegistrationCourse(null)}>&times;</button>
          <h3 style={{ color: "var(--primary-color)", borderBottom: "2px solid #e2e8f0", paddingBottom: 10 }}>تسجيل متدرب: {registrationCourse?.title}</h3>
          <form onSubmit={submitRegistration}>
            <div className="form-grid" style={{ textAlign: "right" }}>
              <div className="form-group full-width"><label htmlFor="fullName">الاسم الكامل (سيظهر في الشهادة):</label><input id="fullName" name="fullName" type="text" minLength={4} maxLength={160} required placeholder="أدخل اسمك رباعياً" /></div>
              <div className="form-group"><label htmlFor="age">السن:</label><input id="age" name="age" type="number" min={18} max={120} required placeholder="مثال: 25" /></div>
              <div className="form-group"><label htmlFor="address">العنوان الكامل:</label><input id="address" name="address" type="text" minLength={4} maxLength={240} required placeholder="المحافظة - المدينة" /></div>
              <div className="form-group"><label htmlFor="university">الجامعة التابع لها:</label><input id="university" name="university" type="text" minLength={2} maxLength={180} required defaultValue="جامعة الأزهر" placeholder="الجامعة" /></div>
              <div className="form-group"><label htmlFor="college">الكلية / المعهد:</label><input id="college" name="college" type="text" minLength={2} maxLength={180} required placeholder="الكلية المقيد بها" /></div>
              <div className="form-group"><label htmlFor="degree">الدرجة العلمية الحالية:</label><select id="degree" name="degree" required defaultValue="عضو هيئة تدريس / معاون"><option value="طالب بكالوريوس/ليسانس">طالب بكالوريوس/ليسانس</option><option value="طالب دبلوم">طالب دبلوم</option><option value="باحث ماجستير">باحث ماجستير</option><option value="باحث دكتوراه">باحث دكتوراه</option><option value="عضو هيئة تدريس / معاون">عضو هيئة تدريس / معاون</option></select></div>
              <div className="form-group"><label htmlFor="specialty">التخصص العام أو الدقيق:</label><input id="specialty" name="specialty" type="text" minLength={2} maxLength={180} required placeholder="القسم الأكاديمي" /></div>
            </div>
            <button type="submit" className="action-btn" style={{ backgroundColor: "var(--success-color)" }} disabled={pending}>{pending ? "جارٍ الحفظ..." : "تأكيد الحفظ والتسجيل الفوري"}</button>
          </form>
        </div>
      </div>

      <div className="modal" aria-hidden={!topicModalOpen} onMouseDown={(event) => event.target === event.currentTarget && setTopicModalOpen(false)}>
        <div className="modal-content" role="dialog" aria-modal="true" aria-label="إنشاء موضوع نقاش">
          <button type="button" className="close-modal" aria-label="إغلاق" onClick={() => setTopicModalOpen(false)}>&times;</button>
          <h3 style={{ color: "var(--primary-color)", borderBottom: "2px solid #e2e8f0", paddingBottom: 10, marginBottom: 20 }}>إنشاء موضوع نقاش جديد</h3>
          <form onSubmit={submitTopic} style={{ textAlign: "right" }}>
            <div className="form-group" style={{ marginBottom: 15 }}><label htmlFor="topicAuthor">اسم الكاتب:</label><input id="topicAuthor" name="author" type="text" minLength={2} maxLength={120} required placeholder="أدخل اسمك أو صفتك الأكاديمية" /></div>
            <div className="form-group" style={{ marginBottom: 15 }}><label htmlFor="topicTitle">عنوان الموضوع:</label><input id="topicTitle" name="title" type="text" minLength={5} maxLength={180} required placeholder="اكتب عنواناً واضحاً وموجزاً" /></div>
            <div className="form-group" style={{ marginBottom: 20 }}><label htmlFor="topicContent">محتوى النقاش:</label><textarea id="topicContent" name="content" rows={6} minLength={10} maxLength={3000} required placeholder="اطرح فكرتك، استفسارك، أو موضوع النقاش هنا بالتفصيل..." /></div>
            <button type="submit" className="action-btn" style={{ backgroundColor: "var(--primary-color)" }} disabled={pending}>{pending ? "جارٍ النشر..." : "نشر الموضوع الآن"}</button>
          </form>
        </div>
      </div>

      <div id="certPrintModal" className="modal" aria-hidden={!certificate} onMouseDown={(event) => event.target === event.currentTarget && setCertificate(null)}>
        <div className="modal-content" style={{ maxWidth: 800 }} role="dialog" aria-modal="true" aria-label="معاينة الشهادة">
          <button type="button" className="close-modal" aria-label="إغلاق" onClick={() => setCertificate(null)}>&times;</button>
          <div className="certificate-print-frame">{certificate && <CertificateContent registration={certificate} />}</div>
          <div className="print-btn-container" style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button type="button" className="action-btn" onClick={() => window.print()} style={{ backgroundColor: "var(--primary-color)", flex: 1 }}>إصدار أمر الطباعة الآن (Print / PDF)</button>
            <button type="button" className="action-btn" onClick={() => setCertificate(null)} style={{ backgroundColor: "#7f8c8d", width: "auto" }}>إغلاق المعاينة</button>
          </div>
        </div>
      </div>
    </div>
  );
}
