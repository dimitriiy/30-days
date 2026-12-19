import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const speechCacheControl = "private, no-store";
export const speechCookie = "speech_session";
export const speechSessionMaxAge = 30 * 24 * 60 * 60;

function getConfig() {
  const { FREE_PASSWORD: password, AUTH_SECRET: secret } = process.env;
  return password && secret && secret.length >= 32 ? { password, secret } : null;
}

function signExpiry(expiresAt: string, config: NonNullable<ReturnType<typeof getConfig>>): string {
  return createHmac("sha256", config.secret)
    .update(JSON.stringify(["speech-session", expiresAt, config.password]))
    .digest("base64url");
}

export function createSpeechSession(input: string): { token: string } | { error: string } {
  if (!input) return { error: "Введите пароль" };
  const config = getConfig();
  if (!config) return { error: "Вход пока не настроен" };

  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(digest(input), digest(config.password))) return { error: "Неверный пароль" };

  const expiresAt = String(Math.floor(Date.now() / 1000) + speechSessionMaxAge);
  return { token: `${expiresAt}.${signExpiry(expiresAt, config)}` };
}

export function hasSpeechAccess(token: string | undefined): boolean {
  const parts = token?.match(/^(\d{1,12})\.([A-Za-z0-9_-]{43})$/);
  const config = getConfig();
  if (!parts || !config || Number(parts[1]) <= Math.floor(Date.now() / 1000)) return false;

  return timingSafeEqual(Buffer.from(parts[2]), Buffer.from(signExpiry(parts[1], config)));
}
