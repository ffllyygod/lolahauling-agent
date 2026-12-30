import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "team";

const password = () => {
  const value = process.env.TEAM_PASSWORD;
  if (!value) throw new Error("TEAM_PASSWORD is not set");
  return value;
};
const sign = (text: string) => createHmac("sha256", password()).update(text).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

export async function isTeam() {
  const value = (await cookies()).get(COOKIE)?.value;
  return value !== undefined && same(value, sign("team-session"));
}

export async function logIn(attempt: string) {
  if (!same(attempt, password())) return false;
  (await cookies()).set(COOKIE, sign("team-session"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
  return true;
}

export const hashIp = (ip: string) => sign(`ip:${ip}`);
