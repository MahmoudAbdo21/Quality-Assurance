"use server";

import { getVisitorId } from "@/lib/auth/visitor";
import {
  createContactMessage,
  createForumTopic,
  createRegistration,
} from "@/lib/repositories/public-repository";
import {
  contactMessageSchema,
  forumTopicSchema,
  registrationSchema,
} from "@/lib/validation/schemas";
import type { ForumTopic, Registration } from "@/lib/types";

export type PublicActionResult<T = undefined> =
  | { ok: true; data: T; message: string }
  | { ok: false; message: string };

export async function registerForCourse(
  input: unknown,
): Promise<PublicActionResult<Registration>> {
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "يرجى مراجعة بيانات التسجيل وإكمالها بصورة صحيحة." };
  }

  try {
    const visitorId = await getVisitorId();
    const registration = await createRegistration({
      visitorId,
      ...parsed.data,
    });
    return {
      ok: true,
      data: registration,
      message: "تم حفظ التسجيل بنجاح وأصبحت الشهادة متاحة.",
    };
  } catch (error) {
    const code =
      typeof error === "object" && error && "code" in error
        ? String(error.code)
        : "";
    if (code === "23505") {
      return { ok: false, message: "أنت مسجل بالفعل في هذا البرنامج التدريبي." };
    }
    if (error instanceof Error && error.message === "COURSE_NOT_FOUND") {
      return { ok: false, message: "البرنامج التدريبي غير متاح حاليًا." };
    }
    console.error("Registration creation failed", error instanceof Error ? error.message : "Unknown error");
    return { ok: false, message: "تعذر حفظ التسجيل الآن. يرجى المحاولة مرة أخرى." };
  }
}

export async function publishForumTopic(
  input: unknown,
): Promise<PublicActionResult<ForumTopic>> {
  const parsed = forumTopicSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "يرجى إدخال اسم الكاتب والعنوان ومحتوى النقاش بصورة صحيحة." };
  }

  try {
    const topic = await createForumTopic(parsed.data);
    return { ok: true, data: topic, message: "تم نشر موضوعك بنجاح في المنتدى." };
  } catch (error) {
    console.error("Forum topic creation failed", error instanceof Error ? error.message : "Unknown error");
    return { ok: false, message: "تعذر نشر الموضوع الآن. يرجى المحاولة مرة أخرى." };
  }
}

export async function sendContactMessage(
  input: unknown,
): Promise<PublicActionResult> {
  const parsed = contactMessageSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "يرجى إدخال الاسم والبريد الإلكتروني والرسالة بصورة صحيحة." };
  }

  try {
    await createContactMessage(parsed.data);
    return { ok: true, data: undefined, message: "تم إرسال رسالتك بنجاح. سنتواصل معك قريبًا." };
  } catch (error) {
    console.error("Contact message creation failed", error instanceof Error ? error.message : "Unknown error");
    return { ok: false, message: "تعذر إرسال الرسالة الآن. يرجى المحاولة مرة أخرى." };
  }
}
