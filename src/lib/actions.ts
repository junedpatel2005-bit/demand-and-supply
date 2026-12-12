"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ItemCondition,
  SkillLevel,
  UsageFrequency,
  MarketSide,
} from "@prisma/client";
import { getSessionUser, requireUser } from "@/lib/session";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function enumValue<T extends Record<string, string>>(
  values: T,
  raw: string,
  fallback: T[keyof T],
): T[keyof T] {
  return (Object.values(values) as string[]).includes(raw)
    ? (raw as T[keyof T])
    : fallback;
}

function slugify(title: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${base || "ad"}-${Math.random().toString(36).slice(2, 8)}`;
}

function postAdError(message: string): never {
  redirect(`/post-ad?error=${encodeURIComponent(message)}`);
}

export async function createListing(formData: FormData) {
  const user = await requireUser();

  const title = text(formData, "title");
  const description = text(formData, "description");
  const side = text(formData, "side");
  const categoryId = text(formData, "categoryId");
  const priceRaw = text(formData, "price");
  const priceUnit = text(formData, "priceUnit");
  const locality = text(formData, "locality");
  const contactPhone = text(formData, "contactPhone");
  const condition = enumValue(ItemCondition, text(formData, "condition"), ItemCondition.NA);
  const frequency = enumValue(UsageFrequency, text(formData, "frequency"), UsageFrequency.ONE_TIME);
  const skillLevel = enumValue(SkillLevel, text(formData, "skillLevel"), SkillLevel.NA);
  const isOffer = formData.get("isOffer") === "on";

  if (title.length < 3) postAdError("Ad title must be at least 3 characters.");
  if (description.length < 10) postAdError("Please describe your ad in at least 10 characters.");
  if (!["DEMAND", "SUPPLY"].includes(side)) postAdError("Choose whether you are offering or looking.");
  if (!/^\d{10}$/.test(contactPhone)) postAdError("Enter a valid 10-digit phone number.");
  if (!locality) postAdError("Please enter a locality in Palej.");

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true, pillar: true },
  });
  if (!category) postAdError("Please choose a valid category.");

  let price: number | null = null;
  if (priceRaw) {
    price = Number(priceRaw);
    if (!Number.isInteger(price) || price < 0) postAdError("Price must be a whole, non-negative number.");
  }

  const slug = slugify(title);

  await prisma.listing.create({
    data: {
      title,
      slug,
      description,
      side: side as MarketSide,
      pillar: category.pillar,
      categoryId: category.id,
      price,
      priceUnit: priceUnit || null,
      locality,
      contactPhone,
      condition,
      frequency,
      skillLevel,
      isOffer,
      userId: user.id,
      status: "ACTIVE",
    },
  });

  revalidatePath("/");
  revalidatePath("/browse");
  redirect(`/listing/${slug}`);
}

export async function createInquiry(formData: FormData) {
  const listingId = text(formData, "listingId");
  const message = text(formData, "message");
  const senderName = text(formData, "senderName");
  const senderPhone = text(formData, "senderPhone");

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { id: true, slug: true, status: true },
  });
  if (!listing || listing.status !== "ACTIVE") {
    redirect("/browse?unavailable=1");
  }

  const fail = (reason: string): never =>
    redirect(`/listing/${listing.slug}?inquiry=error&reason=${encodeURIComponent(reason)}`);

  if (senderName.length < 2) fail("Please enter your name.");
  if (!/^\d{10}$/.test(senderPhone)) fail("Enter a valid 10-digit phone number.");
  if (message.length < 5) fail("Please write a short message.");

  const sessionUser = await getSessionUser();

  await prisma.inquiry.create({
    data: {
      listingId: listing.id,
      message,
      senderName,
      senderPhone,
      senderId: sessionUser?.id ?? null,
    },
  });

  revalidatePath("/inquiries");
  redirect(`/listing/${listing.slug}?inquiry=sent`);
}
