import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { query } from "@/lib/db";
import { getAdminConfig } from "@/lib/env";

const WINDOW_MINUTES = 15;
const MAX_FAILURES = 5;

export async function createLoginFingerprint(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const realIp = requestHeaders.get("x-real-ip") ?? "unknown";
  const userAgent = requestHeaders.get("user-agent") ?? "unknown";
  const secret = getAdminConfig().authSecret;
  return createHmac("sha256", secret)
    .update(`${forwarded}|${realIp}|${userAgent}`)
    .digest("hex");
}

export async function isLoginRateLimited(fingerprintHash: string): Promise<boolean> {
  const result = await query<{ failures: string }>(
    `SELECT COUNT(*)::text AS failures
     FROM admin_login_attempts
     WHERE fingerprint_hash = $1
       AND was_successful = FALSE
       AND attempted_at >= NOW() - ($2::text || ' minutes')::interval`,
    [fingerprintHash, WINDOW_MINUTES],
  );
  return Number(result.rows[0]?.failures ?? 0) >= MAX_FAILURES;
}

export async function recordLoginAttempt(
  fingerprintHash: string,
  successful: boolean,
): Promise<void> {
  await query(
    `INSERT INTO admin_login_attempts(fingerprint_hash, was_successful)
     VALUES ($1, $2)`,
    [fingerprintHash, successful],
  );

  if (successful) {
    await query(
      `DELETE FROM admin_login_attempts
       WHERE fingerprint_hash = $1
         AND was_successful = FALSE`,
      [fingerprintHash],
    );
  }

  await query(
    `DELETE FROM admin_login_attempts
     WHERE attempted_at < NOW() - INTERVAL '30 days'`,
  );
}
