import { SignJWT, jwtVerify } from "jose";
import { ADMIN_SESSION_SECONDS } from "@/lib/auth/constants";

const encoder = new TextEncoder();

export async function createAdminToken(secret: string): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject("quality-platform-admin")
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_SECONDS}s`)
    .sign(encoder.encode(secret));
}

export async function verifyAdminToken(
  token: string,
  secret: string,
): Promise<boolean> {
  try {
    const result = await jwtVerify(token, encoder.encode(secret), {
      algorithms: ["HS256"],
      subject: "quality-platform-admin",
    });
    return result.payload.role === "admin";
  } catch {
    return false;
  }
}
