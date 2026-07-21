import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS } from "@/lib/auth/constants";
import { createAdminToken, verifyAdminToken } from "@/lib/auth/session-token";
import { getAdminConfig, getOptionalAuthSecret } from "@/lib/env";

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const config = getAdminConfig();
  const supplied = Buffer.from(username, "utf8");
  const expected = Buffer.from(config.username, "utf8");
  const usernameOk = supplied.length === expected.length && timingSafeEqual(supplied, expected);
  const passwordOk = await bcrypt.compare(password, config.passwordHash);
  return usernameOk && passwordOk;
}

export async function createAdminSession(): Promise<void> {
  const config = getAdminConfig();
  const token = await createAdminToken(config.authSecret);
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = getOptionalAuthSecret();
  if (!secret) return false;
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return verifyAdminToken(token, secret);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
}
