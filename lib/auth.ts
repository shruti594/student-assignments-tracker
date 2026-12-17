import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse, connection } from "next/server";
import { SessionUser } from "@/types";

const SECRET = process.env.JWT_SECRET || "fallback_secret_key_12345";

export function signToken(payload: SessionUser) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, SECRET) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  // This line tells Next.js: "Wait for a real user request before doing this"
  await connection(); 
  
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  
  return verifyToken(token);
}

export async function requireRole(roles: string[]) {
  const user = await getSessionUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!roles.includes(user.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}