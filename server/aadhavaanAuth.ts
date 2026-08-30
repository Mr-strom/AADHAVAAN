import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { jwtVerify, SignJWT } from "jose";
import { ENV } from "./_core/env";

const scrypt = promisify(scryptCallback);
const encoder = new TextEncoder();

export const MEMBER_SESSION_COOKIE = "aadhavaan_member_session";

export function isTwentySecondPandaNote(durationSeconds: number) {
  return durationSeconds === 20;
}

export function isOwnerPandaStorageKey(memberId: number, storageKey: string) {
  return storageKey.startsWith(`members/${memberId}/panda/`) && storageKey.length > `members/${memberId}/panda/`.length;
}

function sessionKey(secret = ENV.cookieSecret) {
  if (!secret) throw new Error("Aadhavaan session signing secret is not configured.");
  return encoder.encode(secret);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [salt, expectedHash] = storedHash.split(":");
  if (!salt || !expectedHash) return false;
  const actualHash = (await scrypt(password, salt, 64)) as Buffer;
  const expected = Buffer.from(expectedHash, "hex");
  return expected.length === actualHash.length && timingSafeEqual(expected, actualHash);
}

export async function createMemberSessionToken(memberId: number, secret?: string) {
  return new SignJWT({ memberId, kind: "aadhavaan-member" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(sessionKey(secret));
}

export async function readMemberSessionId(cookieHeader?: string, secret?: string) {
  const value = cookieHeader
    ?.split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(`${MEMBER_SESSION_COOKIE}=`))
    ?.split("=")
    .slice(1)
    .join("=");
  if (!value) return null;

  try {
    const { payload } = await jwtVerify(value, sessionKey(secret));
    const memberId = payload.memberId;
    return typeof memberId === "number" && Number.isInteger(memberId) ? memberId : null;
  } catch {
    return null;
  }
}

export function memberCookieOptions() {
  return {
    httpOnly: true,
    secure: ENV.isProduction,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}
