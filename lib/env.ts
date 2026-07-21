import "server-only";

function read(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

export function getDatabaseUrl(): string {
  const value = read("DATABASE_URL");
  if (!value) throw new Error("DATABASE_URL is not configured.");
  return value;
}

export function getMigrationDatabaseUrl(): string {
  return read("DATABASE_URL_UNPOOLED") ?? getDatabaseUrl();
}

export function getAdminConfig(): {
  username: string;
  passwordHash: string;
  authSecret: string;
} {
  const username = read("ADMIN_USERNAME");
  const passwordHash = read("ADMIN_PASSWORD_HASH");
  const authSecret = read("AUTH_SECRET");

  if (!username || !passwordHash || !authSecret) {
    throw new Error("Admin authentication environment variables are incomplete.");
  }
  if (authSecret.length < 32) {
    throw new Error("AUTH_SECRET must be at least 32 characters.");
  }

  return { username, passwordHash, authSecret };
}

export function getOptionalAuthSecret(): string | undefined {
  return read("AUTH_SECRET");
}
