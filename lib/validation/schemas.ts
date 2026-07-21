import { z } from "zod";

const cleanText = (min: number, max: number) =>
  z.string().trim().min(min).max(max);

export const uuidSchema = z.string().uuid();

export const registrationSchema = z.object({
  courseId: uuidSchema,
  fullName: cleanText(4, 160),
  age: z.coerce.number().int().min(18).max(120),
  address: cleanText(4, 240),
  university: cleanText(2, 180),
  college: cleanText(2, 180),
  degree: cleanText(2, 120),
  specialty: cleanText(2, 180),
});

export const forumTopicSchema = z.object({
  author: cleanText(2, 120),
  title: cleanText(5, 180),
  content: cleanText(10, 3000),
});

export const contactMessageSchema = z.object({
  fullName: cleanText(2, 160),
  email: z.string().trim().toLowerCase().email().max(254),
  message: cleanText(10, 3000),
});

export const adminLoginSchema = z.object({
  username: cleanText(1, 120),
  password: z.string().min(1).max(512),
});
