import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "./demo-accounts";

const JWT_SECRET = process.env.JWT_SECRET || (
  process.env.NODE_ENV === "production"
    ? (() => { throw new Error("JWT_SECRET environment variable is required in production!"); })()
    : "enterprise-ai-platform-secret-key-2024"
);
const JWT_EXPIRES_IN = "7d";

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

// Compare password
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Generate JWT token
export function generateToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Verify JWT token - returns payload or null
export function verifyToken(token: string): { userId: string; role: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
  } catch {
    return null;
  }
}

// Extract Bearer token from request header
export function extractToken(authHeader: string | null): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

// Get authenticated user from request - used in API routes
export async function getAuthUser(authHeader: string | null) {
  const token = extractToken(authHeader);
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await db.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true, avatar: true },
  });
  return user;
}

// Create or restore a demo account when it is used with the demo password
export async function ensureDemoAccount(email: string, password: string) {
  const demo = DEMO_ACCOUNTS.find((a) => a.email === email);
  if (!demo || !DEMO_PASSWORD || password !== DEMO_PASSWORD) return;
  const existing = await db.user.findUnique({ where: { email } });
  if (existing?.password && existing.role === demo.role && (await comparePassword(password, existing.password))) return;
  const account = { password: await hashPassword(password), role: demo.role };
  await db.user.upsert({
    where: { email },
    update: account,
    create: { ...account, email, name: demo.name },
  });
}

// Seed default admin user if there are none besides the demo accounts
export async function seedDefaultUser() {
  const existing = await db.user.findFirst({
    where: { password: { not: null }, NOT: { email: { endsWith: "@demo.local" } } },
  });
  if (existing) return;
  // Never create an admin with a guessable password
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) return;
  const hashedPassword = await hashPassword(adminPassword);
  await db.user.create({
    data: {
      email: adminEmail,
      name: "Admin User",
      password: hashedPassword,
      role: "admin",
    },
  });
}
