import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Inbox,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Inquiries | My Palej",
};

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  NEW: "border-saffron/40 bg-saffron-soft text-rust",
  CONTACTED: "border-forest/20 bg-sage text-forest",
  CLOSED: "border-ink/10 bg-ink/5 text-ink-soft",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function InquiriesPage() {
  const user = await requireUser();

  const [received, sent] = await Promise.all([
    prisma.inquiry.findMany({
      where: { listing: { userId: user.id } },
      orderBy: { createdAt: "desc" },
      include: { listing: { select: { title: true, slug: true } } },
    }),
    prisma.inquiry.findMany({
      where: { senderId: user.id },
      orderBy: { createdAt: "desc" },
      include: { listing: { select: { title: true, slug: true } } },
    }),
  ]);

  const newCount = received.filter((inquiry) => inquiry.status === "NEW").length;

  const stats = [
    { label: "Received", value: received.length, icon: Inbox },
    { label: "New", value: newCount, icon: Mail },
    { label: "Sent", value: sent.length, icon: Send },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/40">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <span>/</span>
        <span className="text-forest">Inquiries</span>
      </div>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] bg-ink px-6 py-7 text-cream shadow-lift sm:px-8">
        <span className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-saffron/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.24em] text-saffron">
              <MessageSquare className="h-3.5 w-3.5" /> Your conversations
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Inquiries</h1>
            <p className="mt-1 text-sm text-cream/60">
              Messages about your ads, and everything you have sent.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-cream/10 bg-cream/5 px-4 py-3 text-center"
                >
                  <Icon className="mx-auto h-4 w-4 text-saffron/70" />
                  <p className="mt-1 font-display text-2xl font-semibold">{stat.value}</p>
                  <p className="text-[9px] font-black uppercase tracking-wider text-cream/40">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink">
            <Inbox className="h-5 w-5 text-forest" /> Received
          </h2>
          {newCount > 0 && (
            <span className="rounded-full bg-saffron-soft px-3 py-1 text-[10px] font-black uppercase tracking-wide text-rust">
              {newCount} new
            </span>
          )}
        </div>

        {received.length > 0 ? (
          <div className="space-y-4">
            {received.map((inquiry) => (
              <article
                key={inquiry.id}
                className={`rounded-3xl border bg-paper p-5 shadow-card sm:p-6 ${
                  inquiry.status === "NEW" ? "border-saffron/30" : "border-ink/5"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-sm font-black text-cream">
                      {inquiry.senderName.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-display text-base font-semibold text-ink">
                        {inquiry.senderName}
                      </p>
                      <a
                        href={`tel:+91${inquiry.senderPhone}`}
                        className="text-[11px] font-semibold text-ink-soft/60 transition-colors hover:text-forest"
                      >
                        +91 {inquiry.senderPhone}
                      </a>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${
                        statusStyles[inquiry.status] ?? statusStyles.CLOSED
                      }`}
                    >
                      {inquiry.status.toLowerCase()}
                    </span>
                    <span className="text-[10px] font-semibold text-ink-soft/40">
                      {formatDate(inquiry.createdAt)}
                    </span>
                  </div>
                </div>

                <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-sm leading-relaxed text-ink-soft">
                  “{inquiry.message}”
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/listing/${inquiry.listing.slug}`}
                    className="flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                  >
                    {inquiry.listing.title} <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  <div className="flex gap-2">
                    <a
                      href={`tel:+91${inquiry.senderPhone}`}
                      className="flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[11px] font-bold text-cream transition-colors hover:bg-forest-deep"
                    >
                      <Phone className="h-3 w-3" /> Call
                    </a>
                    <a
                      href={`https://wa.me/91${inquiry.senderPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-full bg-saffron px-4 py-2 text-[11px] font-bold text-ink transition-colors hover:bg-saffron/90"
                    >
                      <MessageCircle className="h-3 w-3" /> WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-ink/10 bg-paper px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage text-forest">
              <Inbox className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink">No inquiries yet</h3>
            <p className="mt-1 text-sm text-ink-soft">
              When someone contacts you about an ad, it will show up here.
            </p>
            <Link
              href="/post-ad"
              className="mt-5 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-cream hover:bg-forest-deep"
            >
              Post an ad
            </Link>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-semibold text-ink">
          <Send className="h-5 w-5 text-rust" /> Sent
        </h2>

        {sent.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {sent.map((inquiry) => (
              <article
                key={inquiry.id}
                className="rounded-3xl border border-ink/5 bg-paper p-5 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/listing/${inquiry.listing.slug}`}
                    className="font-display text-base font-semibold leading-snug text-ink transition-colors hover:text-forest"
                  >
                    {inquiry.listing.title}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${
                      statusStyles[inquiry.status] ?? statusStyles.CLOSED
                    }`}
                  >
                    {inquiry.status.toLowerCase()}
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">
                  “{inquiry.message}”
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-3 text-[10px] font-semibold text-ink-soft/50">
                  <span>Sent {formatDate(inquiry.createdAt)}</span>
                  <Link
                    href={`/listing/${inquiry.listing.slug}`}
                    className="flex items-center gap-1 text-forest hover:underline"
                  >
                    View listing <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-ink/10 bg-paper px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rust-soft text-rust">
              <Send className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink">
              No sent inquiries
            </h3>
            <p className="mt-1 text-sm text-ink-soft">
              Find something on the marketplace and message the seller.
            </p>
            <Link
              href="/browse"
              className="mt-5 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-cream hover:bg-forest-deep"
            >
              Browse listings
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
