"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createAdminSession,
  destroyAdminSession,
  requireAdmin,
  verifyAdminCredentials,
} from "@/lib/auth/admin";
import {
  createLoginFingerprint,
  isLoginRateLimited,
  recordLoginAttempt,
} from "@/lib/auth/rate-limit";
import {
  deleteContactMessage,
  deleteForumTopic,
  deleteRegistration,
} from "@/lib/repositories/admin-repository";
import { adminLoginSchema, uuidSchema } from "@/lib/validation/schemas";

export async function loginAdmin(formData: FormData): Promise<never> {
  const parsed = adminLoginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/admin/login?error=invalid");

  try {
    const fingerprint = await createLoginFingerprint();
    if (await isLoginRateLimited(fingerprint)) {
      redirect("/admin/login?error=rate");
    }

    const valid = await verifyAdminCredentials(parsed.data.username, parsed.data.password);
    await recordLoginAttempt(fingerprint, valid);
    if (!valid) redirect("/admin/login?error=invalid");

    await createAdminSession();
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("Admin login failed", error instanceof Error ? error.message : "Unknown error");
    redirect("/admin/login?error=unavailable");
  }

  redirect("/admin");
}

export async function logoutAdmin(): Promise<never> {
  await destroyAdminSession();
  redirect("/admin/login");
}

async function validateAdminId(formData: FormData): Promise<string | null> {
  await requireAdmin();
  const parsed = uuidSchema.safeParse(formData.get("id"));
  return parsed.success ? parsed.data : null;
}

export async function removeRegistration(formData: FormData): Promise<void> {
  const id = await validateAdminId(formData);
  if (!id) return;
  await deleteRegistration(id);
  revalidatePath("/admin");
}

export async function removeForumTopic(formData: FormData): Promise<void> {
  const id = await validateAdminId(formData);
  if (!id) return;
  await deleteForumTopic(id);
  revalidatePath("/admin");
}

export async function removeContactMessage(formData: FormData): Promise<void> {
  const id = await validateAdminId(formData);
  if (!id) return;
  await deleteContactMessage(id);
  revalidatePath("/admin");
}
