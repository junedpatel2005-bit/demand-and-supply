import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, ShieldCheck, Tag } from "lucide-react";
import ListingCard from "@/components/marketplace/ListingCard";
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

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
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
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: { select: { name: true } },
        },
      },
    },
  });

  if (!user) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/browse"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-soft/60 transition-colors hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to browse
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] border border-ink/5 bg-paper p-6 shadow-card sm:p-8">
        <span className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sage blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-forest font-display text-3xl font-bold text-cream">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                {user.businessName || user.name}
              </h1>
              {user.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-forest">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </span>
              )}
            </div>
            {user.businessName && <p className="text-sm font-semibold text-ink-soft">{user.name}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink-soft/70">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-rust/70" /> {user.locality || "Palej"}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" /> Member since {formatDate(user.createdAt)}
              </span>
              <span className="rounded-full bg-sage px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-forest">
                {user.listings.length} active listing{user.listings.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Listings from this neighbour
        </h2>

        {user.listings.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {user.listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-3xl border border-dashed border-ink/10 bg-paper px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage text-forest">
              <Tag className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink">
              No active listings
            </h3>
            <p className="mt-1 text-sm text-ink-soft">This neighbour has no live ads right now.</p>
            <Link
              href="/browse"
              className="mt-5 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-cream hover:bg-forest-deep"
            >
              Browse the marketplace
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
