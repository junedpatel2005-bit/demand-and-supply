import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgePercent,
  Eye,
  FolderTree,
  MessageSquare,
  Package,
  Plus,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatCount(value: number) {
  return value.toLocaleString("en-IN");
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(date);
}

function formatPrice(price: number | null, unit: string | null) {
  if (price === null) return "—";
  return `₹${price.toLocaleString("en-IN")}${unit ? ` ${unit}` : ""}`;
}

const tones: Record<string, string> = {
  forest: "bg-forest text-cream",
  saffron: "bg-saffron-soft text-rust",
  sage: "bg-sage text-forest",
  ink: "bg-ink text-cream",
};

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: keyof typeof tones;
}) {
  return (
    <div className="rounded-3xl border border-ink/5 bg-paper p-5 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.16em] text-ink-soft/60">
          {label}
        </span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold leading-none text-ink">{value}</p>
      <p className="mt-2 text-[11px] font-semibold text-ink-soft/70">{hint}</p>
    </div>
  );
}

const pillarStyles: Record<string, { label: string; bar: string }> = {
  GOODS: { label: "Goods", bar: "bg-forest" },
  SERVICE: { label: "Services", bar: "bg-saffron" },
  JOB: { label: "Jobs", bar: "bg-rust" },
  INFO: { label: "Information", bar: "bg-ink-soft" },
};

export default async function AdminOverviewPage() {
  const [
    statusGroups,
    totalUsers,
    verifiedUsers,
    totalInquiries,
    newInquiries,
    viewsAggregate,
    offerCount,
    recentListings,
    recentInquiries,
    recentUsers,
    pillarGroups,
    categoryCount,
  ] = await Promise.all([
    prisma.listing.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.count(),
    prisma.user.count({ where: { isVerified: true } }),
    prisma.inquiry.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.listing.aggregate({ _sum: { views: true } }),
    prisma.listing.count({ where: { isOffer: true } }),
    prisma.listing.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        category: { select: { name: true } },
        user: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { listing: { select: { title: true, slug: true } } },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { listings: true } } },
    }),
    prisma.listing.groupBy({
      by: ["pillar"],
      where: { status: "ACTIVE" },
      _count: { _all: true },
    }),
    prisma.category.count(),
  ]);

  function statusCount(status: string) {
    return statusGroups.find((group) => group.status === status)?._count._all ?? 0;
  }

  const totalListings = statusGroups.reduce((total, group) => total + group._count._all, 0);
  const activeListings = statusCount("ACTIVE");
  const pausedListings = statusCount("PAUSED");
  const fulfilledListings = statusCount("FULFILLED");
  const rejectedListings = statusCount("REJECTED");
  const totalViews = viewsAggregate._sum.views ?? 0;
  const totalPillar = pillarGroups.reduce((total, group) => total + group._count._all, 0);
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest">
            Admin overview · {today}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
            Everything happening in Palej
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Listings, neighbours, inquiries and categories — all in one console.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/listings"
            className="flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-bold text-cream transition-colors hover:bg-forest-deep"
          >
            <Package className="h-3.5 w-3.5" /> Manage listings
          </Link>
          <Link
            href="/admin/inquiries"
            className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-2.5 text-xs font-bold text-ink transition-colors hover:border-forest/30 hover:text-forest"
          >
            <MessageSquare className="h-3.5 w-3.5" /> Inbox
            {newInquiries > 0 && (
              <span className="rounded-full bg-saffron px-1.5 py-0.5 text-[10px] font-black text-ink">
                {newInquiries}
              </span>
            )}
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Active listings"
          value={formatCount(activeListings)}
          hint={`${formatCount(totalListings)} total · ${formatCount(pausedListings)} paused`}
          icon={Package}
          tone="forest"
        />
        <StatCard
          label="Neighbours"
          value={formatCount(totalUsers)}
          hint={`${formatCount(verifiedUsers)} verified accounts`}
          icon={Users}
          tone="sage"
        />
        <StatCard
          label="Inquiries"
          value={formatCount(totalInquiries)}
          hint={`${formatCount(newInquiries)} waiting for a reply`}
          icon={MessageSquare}
          tone="saffron"
        />
        <StatCard
          label="Total views"
          value={formatCount(totalViews)}
          hint={`${formatCount(offerCount)} special offers live`}
          icon={Eye}
          tone="ink"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-3xl border border-ink/5 bg-paper shadow-card xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-ink/5 px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Latest listings</h2>
              <p className="text-[11px] text-ink-soft/60">Six most recently posted ads</p>
            </div>
            <Link
              href="/admin/listings"
              className="flex items-center gap-1 text-[11px] font-bold text-forest hover:text-forest-deep"
            >
              Manage all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-cream/60 text-[10px] font-black uppercase tracking-[0.12em] text-ink-soft/50">
                <tr>
                  <th className="px-5 py-2.5">Listing</th>
                  <th className="px-3 py-2.5">Price</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Posted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {recentListings.map((listing) => (
                  <tr key={listing.id} className="hover:bg-cream/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-sage">
                          {listing.images[0] ? (
                            <Image
                              src={listing.images[0].url}
                              alt=""
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="grid h-full w-full place-items-center text-forest/40">
                              <Package className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/listing/${listing.slug}`}
                            className="block max-w-[230px] truncate font-bold text-ink hover:text-forest"
                          >
                            {listing.title}
                          </Link>
                          <p className="text-[11px] text-ink-soft/60">
                            {listing.category.name} · {listing.user.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs font-semibold text-ink-soft">
                      {formatPrice(listing.price, listing.priceUnit)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={listing.status} />
                        {listing.isOffer && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rust">
                            <BadgePercent className="h-3 w-3" /> Offer
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-[11px] font-semibold text-ink-soft/60">
                      {formatDate(listing.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-ink/5 px-5 py-3 text-[11px] font-semibold text-ink-soft/60">
            <span>{formatCount(fulfilledListings)} fulfilled</span>
            <span className="text-ink/20">·</span>
            <span>{formatCount(rejectedListings)} rejected</span>
            <span className="text-ink/20">·</span>
            <Link href="/admin/listings?status=PAUSED" className="text-forest hover:underline">
              {formatCount(pausedListings)} paused
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-ink/5 bg-paper shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-ink/5 px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Recent inquiries</h2>
              <p className="text-[11px] text-ink-soft/60">{newInquiries} new to review</p>
            </div>
            <Link
              href="/admin/inquiries"
              className="flex items-center gap-1 text-[11px] font-bold text-forest hover:text-forest-deep"
            >
              Inbox <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-ink/5">
            {recentInquiries.map((inquiry) => (
              <div key={inquiry.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">{inquiry.senderName}</p>
                  <StatusBadge status={inquiry.status} />
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                  {inquiry.message}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold text-ink-soft/60">
                  <Link
                    href={`/listing/${inquiry.listing.slug}`}
                    className="max-w-[150px] truncate text-forest hover:underline"
                  >
                    {inquiry.listing.title}
                  </Link>
                  <span>{formatDate(inquiry.createdAt)}</span>
                </div>
              </div>
            ))}
            {recentInquiries.length === 0 && (
              <p className="px-5 py-8 text-center text-xs text-ink-soft/60">No inquiries yet.</p>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-3xl border border-ink/5 bg-paper shadow-card xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-ink/5 px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Newest neighbours</h2>
              <p className="text-[11px] text-ink-soft/60">Latest accounts on My Palej</p>
            </div>
            <Link
              href="/admin/users"
              className="flex items-center gap-1 text-[11px] font-bold text-forest hover:text-forest-deep"
            >
              All users <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-cream/60 text-[10px] font-black uppercase tracking-[0.12em] text-ink-soft/50">
                <tr>
                  <th className="px-5 py-2.5">User</th>
                  <th className="px-3 py-2.5">Phone</th>
                  <th className="px-3 py-2.5">Role</th>
                  <th className="px-5 py-2.5 text-right">Listings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {recentUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-cream/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-[11px] font-black text-cream">
                          {user.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1 truncate font-bold text-ink">
                            {user.name}
                            {user.isVerified && <ShieldCheck className="h-3.5 w-3.5 text-forest" />}
                          </p>
                          <p className="max-w-[200px] truncate text-[11px] text-ink-soft/60">
                            {user.businessName ?? user.locality ?? "Palej"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs font-semibold text-ink-soft">{user.phone}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
                          user.role === "ADMIN"
                            ? "bg-saffron-soft text-rust"
                            : "bg-cream text-ink-soft/70"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-bold text-ink">
                      {user._count.listings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-ink/5 bg-paper p-5 shadow-card">
          <h2 className="font-display text-lg font-semibold text-ink">Active by pillar</h2>
          <p className="text-[11px] text-ink-soft/60">Where supply and demand live right now</p>
          <div className="mt-5 space-y-4">
            {pillarGroups.map((group) => {
              const style = pillarStyles[group.pillar] ?? pillarStyles.INFO;
              const percent = totalPillar ? Math.round((group._count._all / totalPillar) * 100) : 0;
              return (
                <div key={group.pillar}>
                  <div className="flex items-center justify-between text-xs font-bold text-ink">
                    <span>{style.label}</span>
                    <span className="text-ink-soft/60">
                      {group._count._all} · {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className={`h-full rounded-full ${style.bar}`}
                      style={{ width: `${Math.max(percent, group._count._all ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {pillarGroups.length === 0 && (
              <p className="text-xs text-ink-soft/60">No active listings yet.</p>
            )}
          </div>
          <div className="mt-6 rounded-2xl bg-sage p-4">
            <div className="flex items-center gap-2">
              <FolderTree className="h-4 w-4 text-forest" />
              <p className="font-display text-base font-semibold text-forest">
                {categoryCount} categories
              </p>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
              Keep the category tree tidy so neighbours find things fast.
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                href="/admin/categories"
                className="rounded-full bg-forest px-3 py-1.5 text-[11px] font-bold text-cream hover:bg-forest-deep"
              >
                Manage
              </Link>
              <Link
                href="/admin/categories"
                className="flex items-center gap-1 rounded-full border border-forest/20 px-3 py-1.5 text-[11px] font-bold text-forest hover:bg-paper"
              >
                <Plus className="h-3 w-3" /> Add
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
