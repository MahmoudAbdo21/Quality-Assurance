import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { VISITOR_COOKIE } from "@/lib/auth/constants";

const uuid = z.string().uuid();

export async function getVisitorId(): Promise<string> {
  const store = await cookies();
  const value = store.get(VISITOR_COOKIE)?.value;
  const result = uuid.safeParse(value);
  if (!result.success) {
    throw new Error("Visitor identifier is unavailable. Refresh the page and try again.");
  }
  return result.data;
}
