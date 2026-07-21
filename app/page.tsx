import Platform from "@/components/public/Platform";
import { getVisitorId } from "@/lib/auth/visitor";
import {
  listActiveCourses,
  listForumTopics,
  listVisitorRegistrations,
} from "@/lib/repositories/public-repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function loadPageData() {
  try {
    const visitorId = await getVisitorId();
    const [courses, topics, registrations] = await Promise.all([
      listActiveCourses(),
      listForumTopics(),
      listVisitorRegistrations(visitorId),
    ]);
    return { ok: true as const, courses, topics, registrations };
  } catch (error) {
    console.error("Homepage data loading failed", error instanceof Error ? error.message : "Unknown error");
    return { ok: false as const };
  }
}

export default async function HomePage() {
  const result = await loadPageData();
  if (!result.ok) {
    return (
      <main className="fatal-state">
        <h1>تعذر تحميل المنصة</h1>
        <p>تأكد من إعداد قاعدة البيانات وتشغيل أوامر الترحيل والبيانات الأساسية، ثم أعد تحميل الصفحة.</p>
      </main>
    );
  }

  return (
    <Platform
      courses={result.courses}
      initialTopics={result.topics}
      initialRegistrations={result.registrations}
    />
  );
}
