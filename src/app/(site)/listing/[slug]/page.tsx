import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  CalendarDays,
  CheckCircle2,
  Eye,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import ListingCard from "@/components/marketplace/ListingCard";
import ListingGallery from "@/components/marketplace/ListingGallery";
import { createInquiry } from "@/lib/actions";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const conditionLabels: Record<string, string> = {
  NEW: "Brand new",
  OLD: "Used / old",
  EXCHANGE: "Open to exchange",
  NA: "Not applicable",
};

const frequencyLabels: Record<string, string> = {
  ONE_TIME: "One time",
  DAILY: "Daily",
  WEEKLY: "Weekly",
  YEARLY: "Yearly",
};

const skillLabels: Record<string, string> = {
  SKILLED: "Skilled",
  UNSKILLED: "Unskilled",
  NA: "Not needed",
};

const fieldClass =
  "w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/40 focus:border-forest/40 focus:bg-paper";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const listing = await prisma.listing.findUnique({
    where: { slug },
    select: { title: true, description: true },
  });
  return listing
    ? { title: `${listing.title} | My Palej`, description: listing.description.slice(0, 150) }
    : { title: "Listing | My Palej" };
}

export default async function ListingDetailPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ inquiry?: string; reason?: string }>;
}) {
  const { slug } = await props.params;
  const { inquiry, reason } = await props.searchParams;

  const listing = await prisma.listing.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: true,
      user: {
        select: {
          id: true,
          name: true,
          businessName: true,
          isVerified: true,
          createdAt: true,
        },
      },
    },
  });

  if (!listing || listing.status === "REJECTED") notFound();

  const sessionUser = await getSessionUser();

  await prisma.listing.update({
    where: { id: listing.id },
    data: { views: { increment: 1 } },
  });

  const similarListings = await prisma.listing.findMany({
    where: {
      status: "ACTIVE",
      categoryId: listing.categoryId,
      id: { not: listing.id },
    },
    orderBy: { createdAt: "desc" },
    take: 3,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      category: { select: { name: true } },
    },
  });

  const digits = listing.contactPhone.replace(/\D/g, "").slice(-10);
  const whatsappUrl = `https://wa.me/91${digits}?text=${encodeURIComponent(
    `Hi, I am interested in your listing: ${listing.title} on My Palej.`,
  )}`;
  const price =
    listing.price !== null ? `₹${listing.price.toLocaleString("en-IN")}` : "Ask for a quote";

  const detailItems = [
    { label: "Condition", value: conditionLabels[listing.condition], icon: Tag },
    { label: "Frequency", value: frequencyLabels[listing.frequency], icon: CalendarDays },
    ...(listing.skillLevel !== "NA"
      ? [{ label: "Skill level", value: skillLabels[listing.skillLevel], icon: Wrench }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/40">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <span>/</span>
        <Link href="/browse" className="hover:text-forest">
          Browse
        </Link>
        <span>/</span>
        <Link href={`/browse?category=${listing.category.slug}`} className="hover:text-forest">
          {listing.category.name}
        </Link>
      </div>

      {inquiry === "sent" && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-forest/20 bg-sage px-4 py-3 text-sm font-semibold text-forest">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          Your inquiry was sent — the seller can now call or message you back.
        </div>
      )}
      {inquiry === "error" && (
        <div className="mt-5 rounded-2xl border border-rust/20 bg-rust-soft px-4 py-3 text-sm font-semibold text-rust">
          {reason || "Could not send your inquiry. Please try again."}
        </div>
      )}

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-6">
          <ListingGallery images={listing.images} title={listing.title} />

          <section className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider text-cream ${
                  listing.side === "DEMAND" ? "bg-rust" : "bg-forest"
                }`}
              >
                {listing.side === "DEMAND" ? "Wanted" : "Offering"}
              </span>
              <Link
                href={`/browse?category=${listing.category.slug}`}
                className="rounded-full bg-sage px-3 py-1 text-[10px] font-black uppercase tracking-wider text-forest transition-colors hover:bg-sage-deep"
              >
                {listing.category.name}
              </Link>
              {listing.isOffer && (
                <span className="inline-flex items-center gap-1 rounded-full bg-saffron px-3 py-1 text-[10px] font-black uppercase tracking-wider text-ink">
                  <BadgePercent className="h-3 w-3" /> Special offer
                </span>
              )}
              {listing.isNewArrival && (
                <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-[10px] font-black uppercase tracking-wider text-forest ring-1 ring-forest/15">
                  <Sparkles className="h-3 w-3" /> New arrival
                </span>
              )}
              {listing.status === "FULFILLED" && (
                <span className="rounded-full bg-ink/5 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-ink-soft">
                  Fulfilled
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {listing.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-soft">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-rust/70" />
                {listing.locality}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-ink-soft/40" />
                Posted {formatDate(listing.createdAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-ink-soft/40" />
                {listing.views + 1} views
              </span>
            </div>

            <div className="mt-6 border-t border-ink/5 pt-6">
              <h2 className="font-display text-xl font-semibold text-ink">The details</h2>
              <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-ink-soft">
                {listing.description}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {detailItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl bg-cream p-4">
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-ink-soft/50">
                      <Icon className="h-3 w-3" /> {item.label}
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-ink">{item.value}</p>
                  </div>
                );
              })}
            </div>

            {listing.status === "FULFILLED" && (
              <p className="mt-6 rounded-2xl bg-sage px-4 py-3 text-xs font-semibold text-forest">
                This listing is marked as fulfilled — it may no longer be available.
              </p>
            )}
            {listing.status === "PAUSED" && (
              <p className="mt-6 rounded-2xl bg-saffron-soft px-4 py-3 text-xs font-semibold text-rust">
                This listing is currently paused by the owner.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft/50">
              Price
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="font-display text-4xl font-semibold leading-none text-ink">
                {price}
              </span>
              {listing.price !== null && listing.priceUnit && (
                <span className="text-sm font-semibold text-ink-soft">/ {listing.priceUnit}</span>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={`tel:+91${digits}`}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-black text-cream transition-all hover:bg-forest-deep active:scale-[0.99]"
              >
                <Phone className="h-4 w-4" /> Call the seller
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-saffron py-3.5 text-sm font-black text-ink transition-all hover:bg-saffron/90 active:scale-[0.99]"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
            <p className="mt-3 text-center text-[10px] font-medium text-ink-soft/50">
              Contact number posted by the seller
            </p>
          </div>

          <div className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft/50">
              Posted by
            </p>
            <Link
              href={`/profile/${listing.user.id}`}
              className="group mt-3 flex items-center gap-3"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest font-display text-lg font-bold text-cream">
                {listing.user.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg font-semibold text-ink transition-colors group-hover:text-forest">
                  {listing.user.businessName || listing.user.name}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-forest">
                  {listing.user.isVerified ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified neighbour
                    </>
                  ) : (
                    "Palej neighbour"
                  )}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-ink-soft/40 transition-colors group-hover:text-forest" />
            </Link>
            <div className="mt-4 flex items-center justify-between border-t border-ink/5 pt-3 text-[11px] font-semibold text-ink-soft/60">
              <span>Member since {formatDate(listing.user.createdAt)}</span>
              <Link href={`/profile/${listing.user.id}`} className="text-forest hover:underline">
                View ads
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
              <Send className="h-4 w-4 text-forest" /> Message the seller
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-soft/70">
              Leave your number and the seller will reach out. No account needed.
            </p>
            <form action={createInquiry} className="mt-4 flex flex-col gap-2.5">
              <input type="hidden" name="listingId" value={listing.id} />
              <input
                name="senderName"
                required
                minLength={2}
                defaultValue={sessionUser?.name ?? ""}
                placeholder="Your name"
                className={fieldClass}
              />
              <div className="flex">
                <span className="flex items-center rounded-l-xl border border-r-0 border-ink/10 bg-cream px-3 text-sm font-bold text-ink-soft/60">
                  +91
                </span>
                <input
                  name="senderPhone"
                  required
                  maxLength={10}
                  inputMode="numeric"
                  defaultValue={sessionUser?.phone ?? ""}
                  placeholder="98XXXXXXXX"
                  className={`${fieldClass} rounded-l-none border-l-0`}
                />
              </div>
              <textarea
                name="message"
                required
                minLength={5}
                rows={3}
                placeholder="Hi, is this still available?"
                className={fieldClass}
              />
              <button
                type="submit"
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-black text-cream transition-colors hover:bg-forest"
              >
                Send inquiry <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-ink p-6 text-cream">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <ShieldCheck className="h-4 w-4 text-saffron" /> Stay safe in Palej
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-cream/60">
              <li>Meet in a public place around Palej.</li>
              <li>Check the item or service before paying.</li>
              <li>Never pay in advance to unverified people.</li>
            </ul>
          </div>
        </aside>
      </div>

      {similarListings.length > 0 && (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-forest">
                Keep looking
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                More in {listing.category.name}
              </h2>
            </div>
            <Link
              href={`/browse?category=${listing.category.slug}`}
              className="flex items-center gap-1 text-sm font-bold text-forest hover:text-forest-deep"
            >
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similarListings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
