import process from "node:process";
import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED or DATABASE_URL.");
  process.exit(1);
}

const courses = [
  ["10000000-0000-4000-8000-000000000001", "المفاهيم الأساسية لنظم الجودة", "التعرف على المبادئ والمفاهيم الأساسية لضمان الجودة والاعتماد الأكاديمي وثقافة الجودة.", 1],
  ["10000000-0000-4000-8000-000000000002", "التقويم الذاتي", "إكساب المتدربين مهارات وآليات تنفيذ التقويم الذاتي للمؤسسات وتحديد مجالات التحسين.", 2],
  ["10000000-0000-4000-8000-000000000003", "الدراسة الذاتية", "كيفية إعداد وصياغة وثيقة الدراسة الذاتية وفقاً لمعايير الهيئة القومية لضمان جودة التعليم.", 3],
  ["10000000-0000-4000-8000-000000000004", "معايير الاعتماد المؤسسي والبرامجي", "دراسة تفصيلية لمعايير الاعتماد وكيفية استيفاء مؤشراتها وشواهدها وأدلتها بدقة.", 4],
  ["10000000-0000-4000-8000-000000000005", "توصيف البرامج والمقررات", "التدريب العملي على الصياغة الصحيحة لتوصيف البرامج والمقررات الدراسية وفق اللوائح.", 5],
  ["10000000-0000-4000-8000-000000000006", "نواتج التعلم", "كيفية صياغة نواتج التعلم المستهدفة (ILOs) للمقررات وطرق قياسها وربطها بأساليب التدريس.", 6],
  ["10000000-0000-4000-8000-000000000007", "مؤشرات الأداء", "تحديد وصياغة مؤشرات الأداء الرئيسية (KPIs) وطرق قياس مدى تحقق الأهداف التشغيلية.", 7],
  ["10000000-0000-4000-8000-000000000008", "التخطيط الاستراتيجي", "مهارات إعداد الخطة الاستراتيجية متضمنة الرؤية والرسالة والتحليل البيئي (SWOT).", 8],
  ["10000000-0000-4000-8000-000000000009", "إعداد الاستبيانات وتحليل نتائجها", "تصميم الاستبيانات وتحليل بياناتها إحصائياً لدعم اتخاذ القرار المؤسسي.", 9],
  ["10000000-0000-4000-8000-000000000010", "تقارير البرامج وخطط التحسين", "إعداد التقرير السنوي وبناء خطط التحسين والمتابعة المستمرة لغلق دائرة الجودة.", 10]
];

const topics = [
  [
    "20000000-0000-4000-8000-000000000001",
    "د. أحمد كمال",
    "أفضل ممارسات نشر ثقافة الجودة بين الطلاب",
    "كيف يمكننا تحفيز الطلاب على المشاركة الفعالة في تعبئة استبيانات تقويم المقررات بصدق وموضوعية؟ شاركونا تجاربكم الناجحة في هذا السياق.",
    5,
    12,
    "2026-07-15T09:00:00.000Z"
  ],
  [
    "20000000-0000-4000-8000-000000000002",
    "م. منى سعيد",
    "تحديات صياغة نواتج التعلم (ILOs) للمقررات العملية",
    "نرجو تبادل الخبرات حول كيفية صياغة نواتج تعلم تقيس المهارات العملية والأدائية بشكل دقيق ومباشر داخل المعامل والمدرجات التطبيقية.",
    12,
    28,
    "2026-07-13T09:00:00.000Z"
  ]
];

const client = new Client({
  connectionString,
});

try {
  await client.connect();
  await client.query("BEGIN");

  for (const [id, title, description, sortOrder] of courses) {
    await client.query(
      `INSERT INTO courses(id, title, description, sort_order, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         sort_order = EXCLUDED.sort_order,
         is_active = TRUE,
         updated_at = NOW()`,
      [id, title, description, sortOrder],
    );
  }

  for (const [id, author, title, content, replyCount, likeCount, createdAt] of topics) {
    await client.query(
      `INSERT INTO forum_topics(id, author, title, content, reply_count, like_count, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         author = EXCLUDED.author,
         title = EXCLUDED.title,
         content = EXCLUDED.content,
         reply_count = EXCLUDED.reply_count,
         like_count = EXCLUDED.like_count,
         created_at = EXCLUDED.created_at`,
      [id, author, title, content, replyCount, likeCount, createdAt],
    );
  }

  await client.query("COMMIT");
  console.log("Seed completed: 10 courses and 2 initial forum topics.");
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
