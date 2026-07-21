import "server-only";
import { query } from "@/lib/db";
import type { AdminStats, ContactMessage, ForumTopic, Registration } from "@/lib/types";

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

type MessageRow = {
  id: string;
  full_name: string;
  email: string;
  message: string;
  created_at: Date;
};

export async function getAdminStats(): Promise<AdminStats> {
  const result = await query<{
    courses: string;
    registrations: string;
    topics: string;
    messages: string;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM courses WHERE is_active = TRUE)::text AS courses,
       (SELECT COUNT(*) FROM registrations)::text AS registrations,
       (SELECT COUNT(*) FROM forum_topics)::text AS topics,
       (SELECT COUNT(*) FROM contact_messages)::text AS messages`,
  );
  const row = result.rows[0];
  return {
    courses: Number(row?.courses ?? 0),
    registrations: Number(row?.registrations ?? 0),
    topics: Number(row?.topics ?? 0),
    messages: Number(row?.messages ?? 0),
  };
}

export async function listAllRegistrations(): Promise<Registration[]> {
  const result = await query<RegistrationRow>(
    `SELECT r.id, r.course_id, c.title AS course_title, r.full_name, r.age,
            r.address, r.university, r.college, r.degree, r.specialty, r.created_at
     FROM registrations r
     JOIN courses c ON c.id = r.course_id
     ORDER BY r.created_at DESC`,
  );
  return result.rows.map((row) => ({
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
  }));
}

export async function listAllTopics(): Promise<ForumTopic[]> {
  const result = await query<TopicRow>(
    `SELECT id, author, title, content, reply_count, like_count, created_at
     FROM forum_topics ORDER BY created_at DESC`,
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

export async function listAllMessages(): Promise<ContactMessage[]> {
  const result = await query<MessageRow>(
    `SELECT id, full_name, email, message, created_at
     FROM contact_messages ORDER BY created_at DESC`,
  );
  return result.rows.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    message: row.message,
    createdAt: row.created_at.toISOString(),
  }));
}

export async function deleteRegistration(id: string): Promise<void> {
  await query("DELETE FROM registrations WHERE id = $1", [id]);
}

export async function deleteForumTopic(id: string): Promise<void> {
  await query("DELETE FROM forum_topics WHERE id = $1", [id]);
}

export async function deleteContactMessage(id: string): Promise<void> {
  await query("DELETE FROM contact_messages WHERE id = $1", [id]);
}
