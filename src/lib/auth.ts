import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const SESSION_DURATION_HOURS = 8;

export async function authenticateAdmin(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return null;
  }

  // Create session
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + SESSION_DURATION_HOURS);

  const session = await prisma.adminSession.create({
    data: {
      userId: user.id,
      token,
      expiresAt,
    },
  });

  return {
    token: session.token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

export async function validateSession(token: string | undefined | null) {
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { token },
  });

  if (!session) return null;
  if (new Date() > session.expiresAt) {
    await prisma.adminSession.delete({ where: { id: session.id } });
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user || user.role !== "ADMIN") return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function destroySession(token: string) {
  await prisma.adminSession.deleteMany({ where: { token } });
}
