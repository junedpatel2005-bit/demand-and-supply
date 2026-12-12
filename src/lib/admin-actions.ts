"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ListingStatus, Pillar, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

const LISTING_STATUSES = ["ACTIVE", "FULFILLED", "PAUSED", "REJECTED"] as const;
const INQUIRY_STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
const PILLARS = ["GOODS", "SERVICE", "JOB", "INFO"] as const;
const ROLES = ["USER", "ADMIN"] as const;

async function requireAdminAction() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") throw new Error("Not authorized");
  return user;
}

function read(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function refreshAdmin() {
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  revalidatePath("/browse");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function back(path: string, params: Record<string, string>): never {
  const query = new URLSearchParams(params).toString();
  redirect(query ? `${path}?${query}` : path);
}

export async function setListingStatus(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  const status = read(formData, "status");
  if (!id || !LISTING_STATUSES.includes(status as (typeof LISTING_STATUSES)[number])) return;

  const listing = await prisma.listing
    .update({
      where: { id },
      data: { status: status as ListingStatus },
      select: { slug: true },
    })
    .catch(() => null);
  if (!listing) return;

  refreshAdmin();
  revalidatePath(`/listing/${listing.slug}`);
}

export async function toggleListingOffer(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  const offer = read(formData, "offer") === "1";
  if (!id) return;

  const listing = await prisma.listing
    .update({ where: { id }, data: { isOffer: offer }, select: { slug: true } })
    .catch(() => null);
  if (!listing) return;

  refreshAdmin();
  revalidatePath(`/listing/${listing.slug}`);
}

export async function deleteListing(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  if (!id) return;

  const listing = await prisma.listing
    .findUnique({ where: { id }, select: { slug: true } })
    .catch(() => null);
  if (!listing) return;

  await prisma.listing.delete({ where: { id } }).catch(() => null);
  refreshAdmin();
  revalidatePath(`/listing/${listing.slug}`);
}

export async function setInquiryStatus(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  const status = read(formData, "status");
  if (!id || !INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number])) return;

  const inquiry = await prisma.inquiry
    .update({
      where: { id },
      data: { status },
      select: { listing: { select: { slug: true } } },
    })
    .catch(() => null);
  if (!inquiry) return;

  revalidatePath("/admin", "layout");
  revalidatePath(`/listing/${inquiry.listing.slug}`);
}

export async function deleteInquiry(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  if (!id) return;

  const inquiry = await prisma.inquiry
    .findUnique({ where: { id }, select: { listing: { select: { slug: true } } } })
    .catch(() => null);
  if (!inquiry) return;

  await prisma.inquiry.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin", "layout");
  revalidatePath(`/listing/${inquiry.listing.slug}`);
}

export async function toggleUserVerified(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  const verified = read(formData, "verified") === "1";
  if (!id) return;

  await prisma.user.update({ where: { id }, data: { isVerified: verified } }).catch(() => null);
  revalidatePath("/admin", "layout");
}

export async function setUserRole(formData: FormData) {
  const admin = await requireAdminAction();
  const id = read(formData, "id");
  const role = read(formData, "role");
  if (!id || !ROLES.includes(role as (typeof ROLES)[number])) return;
  if (id === admin.id) return;

  await prisma.user.update({ where: { id }, data: { role: role as Role } }).catch(() => null);
  revalidatePath("/admin", "layout");
}

export async function createCategory(formData: FormData) {
  await requireAdminAction();
  const name = read(formData, "name");
  const pillarValue = read(formData, "pillar");
  const parentId = read(formData, "parentId");

  if (!name) back("/admin/categories", { error: "Category name is required" });
  if (!PILLARS.includes(pillarValue as (typeof PILLARS)[number])) {
    back("/admin/categories", { error: "Pick a valid pillar" });
  }

  const base = slugify(name);
  if (!base) back("/admin/categories", { error: "Name must contain letters or numbers" });

  let slug = base;
  let suffix = 2;
  while (await prisma.category.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  let resolvedParentId: string | null = null;
  let pillar = pillarValue as Pillar;

  if (parentId) {
    const parent = await prisma.category.findUnique({
      where: { id: parentId },
      select: { id: true, pillar: true },
    });
    if (!parent) back("/admin/categories", { error: "Parent category not found" });
    resolvedParentId = parent.id;
    pillar = parent.pillar;
  }

  await prisma.category.create({
    data: { name, slug, pillar, parentId: resolvedParentId },
  });

  revalidatePath("/admin", "layout");
  revalidatePath("/browse");
  back("/admin/categories", { created: "Category created" });
}

export async function deleteCategory(formData: FormData) {
  await requireAdminAction();
  const id = read(formData, "id");
  if (!id) return;

  const category = await prisma.category
    .findUnique({
      where: { id },
      include: { _count: { select: { listings: true, children: true } } },
    })
    .catch(() => null);

  if (!category) back("/admin/categories", { error: "Category not found" });
  if (category._count.listings > 0) {
    back("/admin/categories", { error: "Reassign or delete its listings first" });
  }
  if (category._count.children > 0) {
    back("/admin/categories", { error: "Delete its child categories first" });
  }

  await prisma.category.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin", "layout");
  revalidatePath("/browse");
  back("/admin/categories", { deleted: "Category deleted" });
}
