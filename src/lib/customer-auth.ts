import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const CUSTOMER_SESSION_HOURS = 24;

export interface CustomerSession {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
}

export async function registerCustomer(
  email: string,
  password: string,
  name?: string,
  phone?: string
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return null;

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name: name || null,
      phone: phone || null,
      role: "CUSTOMER",
    },
  });

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + CUSTOMER_SESSION_HOURS);

  await prisma.adminSession.create({
    data: {
      userId: user.id,
      token,
      expiresAt,
    },
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
    },
  };
}

export async function loginCustomer(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== "CUSTOMER") return null;

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + CUSTOMER_SESSION_HOURS);

  await prisma.adminSession.create({
    data: {
      userId: user.id,
      token,
      expiresAt,
    },
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
    },
  };
}

export async function validateCustomerSession(
  token: string | undefined | null
): Promise<CustomerSession | null> {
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

  if (!user || user.role !== "CUSTOMER") return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
  };
}

export async function destroyCustomerSession(token: string) {
  await prisma.adminSession.deleteMany({ where: { token } });
}
