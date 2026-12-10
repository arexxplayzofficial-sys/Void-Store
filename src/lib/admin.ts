import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal signed admin-session helper for the starter.
 * For a public production launch, replace with a mature auth provider
 * (e.g. Supabase Auth / Auth.js), MFA, and role checks.
 */
const COOKIE = "void_admin";
function signature(payload: string) {
  const secret = process.env.ADMIN_SETUP_SECRET;
  if (!secret || secret.length < 32) throw new Error("ADMIN_SETUP_SECRET must be at least 32 chars");
  return createHmac("sha256", secret).update(payload).digest("hex");
}
export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [email, expires, sig] = token.split(".");
  if (!email || !expires || !sig || Number(expires) < Date.now()) return false;
  const expected = signature(`${email}.${expires}`);
  const a = Buffer.from(sig), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a,b) && email === process.env.ADMIN_EMAIL;
}
export function makeAdminCookie(email: string) {
  const expires = String(Date.now() + 8 * 60 * 60 * 1000);
  const payload = `${email}.${expires}`;
  return `${payload}.${signature(payload)}`;
}
export const adminCookieName = COOKIE;
