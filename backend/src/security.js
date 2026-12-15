import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const SESSION_COOKIE_NAME = "gitlore_session";
export const OAUTH_STATE_COOKIE_NAME = "gitlore_oauth_state";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

function getJwtSecret() {
  return process.env.GITLORE_JWT_SECRET || "dev-only-insecure-secret-change-in-production-32bytes";
}

function getEncryptionKey() {
  const configuredKey =
    process.env.GITLORE_TOKEN_ENCRYPTION_KEY || "dev-only-32-char-aes-key-change!";
  return createHash("sha256").update(configuredKey, "utf8").digest().subarray(0, 16);
}

export function issueSessionToken(userId, ttlSeconds = SESSION_TTL_SECONDS) {
  const payload = Buffer.from(
    `${userId}:${Math.floor(Date.now() / 1000) + ttlSeconds}`,
  ).toString("base64url");
  const signature = createHmac("sha256", getJwtSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token) {
  if (typeof token !== "string") return null;
  const separator = token.indexOf(".");
  if (separator <= 0) return null;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = createHmac("sha256", getJwtSecret()).update(payload).digest("base64url");
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const [userId, expiry] = Buffer.from(payload, "base64url").toString("utf8").split(":");
    const parsedUserId = Number(userId);
    const parsedExpiry = Number(expiry);
    if (
      !Number.isSafeInteger(parsedUserId) ||
      !Number.isSafeInteger(parsedExpiry) ||
      parsedExpiry < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsedUserId;
  } catch {
    return null;
  }
}

export function encryptAccessToken(token) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-128-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return Buffer.concat([iv, encrypted, cipher.getAuthTag()]).toString("base64");
}

export function decryptAccessToken(encodedToken) {
  const combined = Buffer.from(encodedToken, "base64");
  if (combined.length < 28) throw new Error("Stored GitHub token is invalid.");
  const iv = combined.subarray(0, 12);
  const tag = combined.subarray(combined.length - 16);
  const encrypted = combined.subarray(12, combined.length - 16);
  const decipher = createDecipheriv("aes-128-gcm", getEncryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export function parseCookies(header = "") {
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim().split("="))
      .filter(([name, value]) => name && value !== undefined)
      .map(([name, ...value]) => [name, decodeURIComponent(value.join("="))]),
  );
}

export function setCookie(res, name, value, { maxAge, httpOnly = true } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, "Path=/", "SameSite=Lax"];
  if (httpOnly) parts.push("HttpOnly");
  if (maxAge !== undefined) parts.push(`Max-Age=${maxAge}`);
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  res.append("Set-Cookie", parts.join("; "));
}
