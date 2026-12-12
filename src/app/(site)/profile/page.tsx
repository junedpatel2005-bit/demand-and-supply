import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MapPin, PlusCircle, LogOut, ShieldCheck, Tag, MessageSquare } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { logout } from "@/lib/auth-actions";

export const metadata: Metadata = {
  title: "My Account | My Palej",
};

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700",
  FULFILLED: "bg-blue-100 text-blue-700",
  PAUSED: "bg-amber-100 text-amber-700",
  REJECTED: "bg-red-100 text-red-700",
};

export default async function ProfilePage() {
  const user = await requireUser();

  const [listings, inquiryCount] = await Promise.all([
    prisma.listing.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { images: true, category: true },
    }),
    prisma.inquiry.count({ where: { listing: { userId: user.id } } }),
  ]);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <div className="mb-10 overflow-hidden rounded-3xl bg-zinc-950 p-8 text-white md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-black">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black">{user.name}</h1>
                {user.isVerified && <ShieldCheck className="h-5 w-5 text-emerald-400" />}
              </div>
              {user.businessName && (
                <p className="text-sm font-semibold text-blue-300">{user.businessName}</p>
              )}
              <p className="mt-1 flex items-center gap-1 text-sm text-zinc-400">
                <MapPin className="h-3.5 w-3.5" />
                {user.locality || "Palej"}
              </p>
              <p className="text-sm text-zinc-500">+91 {user.phone}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/10 px-5 py-3 text-center">
              <div className="text-2xl font-black">{listings.length}</div>
              <div className="text-xs uppercase tracking-wide text-zinc-400">Ads</div>
            </div>
            <div className="rounded-2xl bg-white/10 px-5 py-3 text-center">
              <div className="text-2xl font-black">{inquiryCount}</div>
              <div className="text-xs uppercase tracking-wide text-zinc-400">Inquiries</div>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-2xl border border-zinc-700 px-5 py-3 font-bold text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-zinc-900">My Listings</h2>
        <div className="flex gap-3">
          <Link
            href="/inquiries"
            className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-700 shadow-sm hover:bg-zinc-50"
          >
            <MessageSquare className="h-4 w-4" /> Inquiries
          </Link>
          <Link
            href="/post-ad"
            className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <PlusCircle className="h-4 w-4" /> Post New Ad
          </Link>
        </div>
      </div>

      {listings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <Link
              key={listing.id}
              href={`/listing/${listing.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/60 bg-white shadow-sm transition-all hover:shadow-md"
            >
              <div className="relative aspect-video w-full bg-zinc-200">
                {listing.images[0] ? (
                  <Image
                    src={listing.images[0].url}
                    alt={listing.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-400">
                    <Tag className="h-10 w-10" />
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    statusStyles[listing.status] ?? "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {listing.status}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                    {listing.category.name}
                  </span>
                  <h3 className="mt-1 line-clamp-2 font-bold text-zinc-800 group-hover:text-blue-600">
                    {listing.title}
                  </h3>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500">
                  <span>{listing.views} views</span>
                  <span className="font-semibold text-zinc-400">
                    {listing.price !== null ? `₹${listing.price.toLocaleString()}` : "Quote"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
          <Tag className="mx-auto mb-4 h-12 w-12 text-zinc-300" />
          <h3 className="text-xl font-bold text-zinc-800">No ads yet</h3>
          <p className="mt-2 text-zinc-500">Post your first free ad for the Palej community.</p>
          <Link href="/post-ad" className="mt-6 inline-block font-bold text-blue-600 hover:underline">
            Post a Free Ad
          </Link>
        </div>
      )}
    </div>
  );
}
