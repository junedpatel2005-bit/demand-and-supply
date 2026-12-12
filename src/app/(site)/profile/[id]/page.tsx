import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, ShieldCheck, Tag, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await props.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { name: true, businessName: true },
  });
  return {
    title: user ? `${user.businessName || user.name} | My Palej` : "Seller Profile | My Palej",
  };
}

export default async function SellerProfilePage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      businessName: true,
      locality: true,
      isVerified: true,
      createdAt: true,
      listings: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        include: { images: true, category: true },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/browse"
        className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to browse
      </Link>

      <div className="mb-10 flex flex-wrap items-center gap-4 rounded-3xl bg-white p-8 shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-3xl font-black text-blue-600">
          {user.name.charAt(0)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-zinc-900">{user.businessName || user.name}</h1>
            {user.isVerified && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                <ShieldCheck className="h-3.5 w-3.5" /> VERIFIED
              </span>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
            <MapPin className="h-3.5 w-3.5" />
            {user.locality || "Palej"}
          </p>
          <p className="text-xs text-zinc-400">
            Member since {user.createdAt.toLocaleDateString()} · {user.listings.length} active ads
          </p>
        </div>
      </div>

      {user.listings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {user.listings.map((listing) => (
            <Link
              key={listing.id}
              href={`/listing/${listing.slug}`}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:shadow-md"
            >
              <div className="relative aspect-video w-full bg-zinc-200">
                {listing.images[0] ? (
                  <Image
                    src={listing.images[0].url}
                    alt={listing.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-400">
                    <Tag className="h-10 w-10" />
                  </div>
                )}
                <div className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-2 py-1 text-sm font-bold text-white backdrop-blur-sm">
                  {listing.price !== null ? `₹${listing.price.toLocaleString()}` : "Quote"}
                </div>
              </div>
              <div className="p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  {listing.category.name}
                </span>
                <h3 className="mt-1 line-clamp-2 font-bold text-zinc-800 group-hover:text-blue-600">
                  {listing.title}
                </h3>
                <p className="mt-2 flex items-center gap-1 text-xs text-zinc-500">
                  <MapPin className="h-3 w-3" /> {listing.locality}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
          <Tag className="mx-auto mb-4 h-12 w-12 text-zinc-300" />
          <h3 className="text-xl font-bold text-zinc-800">No active listings</h3>
          <p className="mt-2 text-zinc-500">This seller has no active ads right now.</p>
        </div>
      )}
    </div>
  );
}
