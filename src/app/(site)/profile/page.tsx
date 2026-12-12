import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  CalendarDays,
  Eye,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
  Store,
  Tag,
} from "lucide-react";
import { logout } from "@/lib/auth-actions";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "My account | My Palej",
};

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  ACTIVE: "border-forest/20 bg-sage text-forest",
  FULFILLED: "border-ink/10 bg-ink/5 text-ink-soft",
  PAUSED: "border-saffron/40 bg-saffron-soft text-rust",
  REJECTED: "border-rust/20 bg-rust-soft text-rust",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function ProfilePage() {
  const user = await requireUser();

  const [listings, receivedCount, sentCount, account] = await Promise.all([
    prisma.listing.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: { select: { name: true } },
      },
    }),
    prisma.inquiry.count({ where: { listing: { userId: user.id } } }),
    prisma.inquiry.count({ where: { senderId: user.id } }),
    prisma.user.findUnique({ where: { id: user.id }, select: { createdAt: true } }),
  ]);

  const activeCount = listings.filter((listing) => listing.status === "ACTIVE").length;
  const totalViews = listings.reduce((sum, listing) => sum + listing.views, 0);

  const stats = [
    { label: "Live ads", value: activeCount, icon: Store },
    { label: "Inquiries", value: receivedCount, icon: MessageSquare },
    { label: "Sent", value: sentCount, icon: Mail },
    { label: "Total views", value: totalViews, icon: Eye },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/40">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <span>/</span>
        <span className="text-forest">My account</span>
      </div>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] bg-forest-deep p-6 text-cream shadow-lift sm:p-8">
        <span className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-saffron/10 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-forest/50 blur-3xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-saffron font-display text-2xl font-bold text-forest-deep sm:h-20 sm:w-20 sm:text-3xl">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-semibold sm:text-3xl">{user.name}</h1>
                {user.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cream/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-saffron">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                )}
                {user.role === "ADMIN" && (
                  <span className="rounded-full bg-saffron px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-forest-deep">
                    Admin
                  </span>
                )}
              </div>
              {user.businessName && (
                <p className="mt-0.5 text-sm font-semibold text-cream/80">{user.businessName}</p>
              )}
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cream/50">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-saffron" /> {user.locality || "Palej"}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" /> +91 {user.phone}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/post-ad"
              className="flex items-center gap-1.5 rounded-full bg-saffron px-4 py-2.5 text-xs font-black text-forest-deep transition-colors hover:bg-saffron/90"
            >
              <Plus className="h-4 w-4" /> Post new ad
            </Link>
            <Link
              href="/inquiries"
              className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-4 py-2.5 text-xs font-bold text-cream transition-colors hover:bg-cream/10"
            >
              <MessageSquare className="h-4 w-4" /> Inquiries
            </Link>
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-4 py-2.5 text-xs font-bold text-cream transition-colors hover:bg-cream/10"
              >
                <LayoutDashboard className="h-4 w-4" /> Admin
              </Link>
            )}
            <form action={logout}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-4 py-2.5 text-xs font-bold text-cream/80 transition-colors hover:bg-cream/10"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </form>
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-cream/10 bg-cream/5 px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-cream/40">
                    {stat.label}
                  </span>
                  <Icon className="h-3.5 w-3.5 text-saffron/70" />
                </div>
                <p className="mt-1 font-display text-2xl font-semibold">{stat.value}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">My listings</h2>
              <p className="text-xs text-ink-soft/60">
                {listings.length} total · {activeCount} live
              </p>
            </div>
            <Link
              href="/browse"
              className="text-xs font-bold text-forest hover:text-forest-deep"
            >
              Browse market
            </Link>
          </div>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {listings.map((listing) => (
                <Link
                  key={listing.id}
                  href={`/listing/${listing.slug}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage">
                    {listing.images[0] ? (
                      <Image
                        src={listing.images[0].url}
                        alt={listing.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 40vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-forest/25">
                        <Tag className="h-10 w-10" />
                      </span>
                    )}
                    <span
                      className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${
                        statusStyles[listing.status] ?? statusStyles.FULFILLED
                      }`}
                    >
                      {listing.status.toLowerCase()}
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-full bg-cream/95 px-3 py-1 text-sm font-black text-ink shadow-card">
                      {listing.price !== null
                        ? `₹${listing.price.toLocaleString("en-IN")}`
                        : "Quote"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
                      {listing.category.name}
                    </span>
                    <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-forest">
                      {listing.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between border-t border-ink/5 pt-3 text-[11px] font-semibold text-ink-soft/60">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {listing.views} views
                      </span>
                      <span className="flex items-center gap-1 text-forest">
                        View <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/10 bg-paper px-6 py-14 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage text-forest">
                <Tag className="h-6 w-6" />
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-ink">No ads yet</h3>
              <p className="mt-1 text-sm text-ink-soft">
                Post your first free ad for the Palej community.
              </p>
              <Link
                href="/post-ad"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-cream hover:bg-forest-deep"
              >
                <Plus className="h-4 w-4" /> Post a free ad
              </Link>
            </div>
          )}
        </section>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-ink/5 bg-paper p-5 shadow-card">
            <h2 className="font-display text-lg font-semibold text-ink">Account</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-ink-soft/50">
                    Phone
                  </dt>
                  <dd className="font-semibold text-ink">+91 {user.phone}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-ink-soft/50">
                    Email
                  </dt>
                  <dd className="break-all font-semibold text-ink">{user.email ?? "Not added"}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-ink-soft/50">
                    Locality
                  </dt>
                  <dd className="font-semibold text-ink">{user.locality ?? "Palej"}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-ink-soft/50">
                    Business
                  </dt>
                  <dd className="font-semibold text-ink">{user.businessName ?? "Individual"}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-ink-soft/50">
                    Member since
                  </dt>
                  <dd className="font-semibold text-ink">
                    {account ? formatDate(account.createdAt) : "—"}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl bg-sage p-5">
            <h2 className="font-display text-lg font-semibold text-forest">Quick links</h2>
            <div className="mt-3 flex flex-col gap-2 text-sm font-bold">
              <Link
                href="/inquiries"
                className="flex items-center justify-between rounded-xl bg-paper/70 px-3.5 py-2.5 text-forest transition-colors hover:bg-paper"
              >
                Inquiries inbox <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/browse"
                className="flex items-center justify-between rounded-xl bg-paper/70 px-3.5 py-2.5 text-forest transition-colors hover:bg-paper"
              >
                Browse listings <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/post-ad"
                className="flex items-center justify-between rounded-xl bg-paper/70 px-3.5 py-2.5 text-forest transition-colors hover:bg-paper"
              >
                Post a new ad <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
