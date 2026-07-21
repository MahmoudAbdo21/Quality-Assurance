import "server-only";
import { query } from "@/lib/db";
import type { Course, ForumTopic, Registration } from "@/lib/types";

type CourseRow = {
  id: string;
  title: string;
  description: string;
  sort_order: number;
};

type RegistrationRow = {
  id: string;
  course_id: string;
  course_title: string;
  full_name: string;
  age: number;
  address: string;
  university: string;
  college: string;
  degree: string;
  specialty: string;
  created_at: Date;
};

type TopicRow = {
  id: string;
  author: string;
  title: string;
  content: string;
  reply_count: number;
  like_count: number;
  created_at: Date;
};

function mapRegistration(row: RegistrationRow): Registration {
  return {
    id: row.id,
    courseId: row.course_id,
    courseTitle: row.course_title,
    fullName: row.full_name,
    age: row.age,
    address: row.address,
    university: row.university,
    college: row.college,
    degree: row.degree,
    specialty: row.specialty,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listActiveCourses(): Promise<Course[]> {
  const result = await query<CourseRow>(
    `SELECT id, title, description, sort_order
     FROM courses
     WHERE is_active = TRUE
     ORDER BY sort_order ASC`,
  );
  return result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    sortOrder: row.sort_order,
  }));
}

export async function listForumTopics(): Promise<ForumTopic[]> {
  const result = await query<TopicRow>(
    `SELECT id, author, title, content, reply_count, like_count, created_at
     FROM forum_topics
     ORDER BY created_at DESC, id DESC`,
  );
  return result.rows.map((row) => ({
    id: row.id,
    author: row.author,
    title: row.title,
    content: row.content,
    replyCount: row.reply_count,
    likeCount: row.like_count,
    createdAt: row.created_at.toISOString(),
  }));
}

export async function listVisitorRegistrations(
  visitorId: string,
): Promise<Registration[]> {
  const result = await query<RegistrationRow>(
    `SELECT r.id, r.course_id, c.title AS course_title, r.full_name, r.age,
            r.address, r.university, r.college, r.degree, r.specialty, r.created_at
     FROM registrations r
     JOIN courses c ON c.id = r.course_id
     WHERE r.visitor_id = $1
     ORDER BY r.created_at DESC`,
    [visitorId],
  );
  return result.rows.map(mapRegistration);
}

export async function createRegistration(input: {
  visitorId: string;
  courseId: string;
  fullName: string;
  age: number;
  address: string;
  university: string;
  college: string;
  degree: string;
  specialty: string;
}): Promise<Registration> {
  const result = await query<RegistrationRow>(
    `WITH inserted AS (
       INSERT INTO registrations(
         visitor_id, course_id, full_name, age, address, university, college, degree, specialty
       )
       SELECT $1, c.id, $3, $4, $5, $6, $7, $8, $9
       FROM courses c
       WHERE c.id = $2 AND c.is_active = TRUE
       RETURNING id, course_id, full_name, age, address, university, college, degree, specialty, created_at
     )
     SELECT i.id, i.course_id, c.title AS course_title, i.full_name, i.age,
            i.address, i.university, i.college, i.degree, i.specialty, i.created_at
     FROM inserted i
     JOIN courses c ON c.id = i.course_id`,
    [
      input.visitorId,
      input.courseId,
      input.fullName,
      input.age,
      input.address,
      input.university,
      input.college,
      input.degree,
      input.specialty,
    ],
  );

  const row = result.rows[0];
  if (!row) throw new Error("COURSE_NOT_FOUND");
  return mapRegistration(row);
}

export async function createForumTopic(input: {
  author: string;
  title: string;
  content: string;
}): Promise<ForumTopic> {
  const result = await query<TopicRow>(
    `INSERT INTO forum_topics(author, title, content, reply_count, like_count)
     VALUES ($1, $2, $3, 0, 0)
     RETURNING id, author, title, content, reply_count, like_count, created_at`,
    [input.author, input.title, input.content],
  );
  const row = result.rows[0];
  if (!row) throw new Error("TOPIC_CREATE_FAILED");
  return {
    id: row.id,
    author: row.author,
    title: row.title,
    content: row.content,
    replyCount: row.reply_count,
    likeCount: row.like_count,
    createdAt: row.created_at.toISOString(),
  };
}

export async function createContactMessage(input: {
  fullName: string;
  email: string;
  message: string;
}): Promise<void> {
  await query(
    `INSERT INTO contact_messages(full_name, email, message)
     VALUES ($1, $2, $3)`,
    [input.fullName, input.email, input.message],
  );
}

export async function findRegistrationForCertificate(
  registrationId: string,
): Promise<(Registration & { visitorId: string }) | null> {
  const result = await query<RegistrationRow & { visitor_id: string }>(
    `SELECT r.id, r.visitor_id, r.course_id, c.title AS course_title, r.full_name,
            r.age, r.address, r.university, r.college, r.degree, r.specialty, r.created_at
     FROM registrations r
     JOIN courses c ON c.id = r.course_id
     WHERE r.id = $1`,
    [registrationId],
  );
  const row = result.rows[0];
  return row ? { ...mapRegistration(row), visitorId: row.visitor_id } : null;
}
