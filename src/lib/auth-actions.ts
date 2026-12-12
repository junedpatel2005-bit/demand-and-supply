"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/session";
import { redirect } from "next/navigation";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function loginError(message: string): never {
  redirect(`/login?error=${encodeURIComponent(message)}`);
}

export async function login(formData: FormData) {
  const phone = text(formData, "phone");
  const password = text(formData, "password");

  if (!phone || !password) loginError("Phone number and password are required.");

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) loginError("Invalid phone number or password.");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) loginError("Invalid phone number or password.");

  await createSession(user.id);
  redirect("/");
}

export async function register(formData: FormData) {
  const name = text(formData, "name");
  const phone = text(formData, "phone");
  const password = text(formData, "password");
  const email = text(formData, "email");
  const locality = text(formData, "locality");
  const businessName = text(formData, "businessName");

  const fail = (message: string): never =>
    redirect(`/register?error=${encodeURIComponent(message)}`);

  if (name.length < 2) fail("Please enter your full name.");
  if (!/^\d{10}$/.test(phone)) fail("Enter a valid 10-digit phone number.");
  if (password.length < 6) fail("Password must be at least 6 characters.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter a valid email address.");

  const existing = await prisma.user.findFirst({
    where: { OR: [{ phone }, ...(email ? [{ email }] : [])] },
    select: { phone: true },
  });
  if (existing) fail("An account with this phone or email already exists.");

  const user = await prisma.user.create({
    data: {
      name,
      phone,
      email: email || null,
      passwordHash: await bcrypt.hash(password, 10),
      locality: locality || null,
      businessName: businessName || null,
    },
    select: { id: true },
  });

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
