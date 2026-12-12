import Image from "next/image";
import Link from "next/link";
import type { ListingStatus, Prisma } from "@prisma/client";
import {
  BadgePercent,
  CheckCircle2,
  ExternalLink,
  Package,
  Pause,
  Play,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import ConfirmButton from "@/components/admin/ConfirmButton";
import StatusBadge from "@/components/admin/StatusBadge";
import { deleteListing, setListingStatus, toggleListingOffer } from "@/lib/admin-actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const statusTabs = ["ACTIVE", "PAUSED", "FULFILLED", "REJECTED"] as const;

const actionButton =
  "grid h-8 w-8 place-items-center rounded-lg border border-ink/10 bg-cream text-ink-soft transition-colors";

function formatPrice(price: number | null, unit: string | null) {
  if (price === null) return "—";
  return `₹${price.toLocaleString("en-IN")}${unit ? ` ${unit}` : ""}`;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = statusTabs.includes(params.status as (typeof statusTabs)[number])
    ? (params.status as (typeof statusTabs)[number])
    : undefined;

  const baseWhere: Prisma.ListingWhereInput = q
    ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { locality: { contains: q, mode: "insensitive" } },
          { contactPhone: { contains: q } },
          { user: { name: { contains: q, mode: "insensitive" } } },
          { user: { phone: { contains: q } } },
        ],
      }
    : {};

  const [groups, listings] = await Promise.all([
    prisma.listing.groupBy({ by: ["status"], where: baseWhere, _count: { _all: true } }),
    prisma.listing.findMany({
      where: status ? { ...baseWhere, status: status as ListingStatus } : baseWhere,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        category: { select: { name: true } },
        user: { select: { name: true, phone: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
  ]);

  const statusCount = (tab: string) =>
    groups.find((group) => group.status === tab)?._count._all ?? 0;
  const total = groups.reduce((sum, group) => sum + group._count._all, 0);

  function filterHref(nextStatus?: string) {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (nextStatus) query.set("status", nextStatus);
    const qs = query.toString();
    return qs ? `/admin/listings?${qs}` : "/admin/listings";
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest">Marketplace</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Listings</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {listings.length} shown · {total} matching · {statusCount("ACTIVE")} active
          </p>
        </div>
        <form
          action="/admin/listings"
          method="get"
          className="flex w-full max-w-sm items-center gap-2 rounded-full border border-ink/10 bg-paper py-1.5 pl-4 pr-1.5 shadow-card"
        >
          <Search className="h-4 w-4 shrink-0 text-ink-soft/50" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search title, owner, locality, phone…"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft/40"
          />
          {status && <input type="hidden" name="status" value={status} />}
          <button
            type="submit"
            className="shrink-0 rounded-full bg-forest px-4 py-1.5 text-xs font-bold text-cream hover:bg-forest-deep"
          >
            Search
          </button>
        </form>
      </header>

      <div className="flex flex-wrap gap-2">
        <Link
          href={filterHref()}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
            !status
              ? "border-ink bg-ink text-cream"
              : "border-ink/10 bg-paper text-ink-soft hover:border-forest/30 hover:text-forest"
          }`}
        >
          All <span className="ml-1 opacity-60">{total}</span>
        </Link>
        {statusTabs.map((tab) => (
          <Link
            key={tab}
            href={filterHref(tab)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold capitalize transition-colors ${
              status === tab
                ? "border-ink bg-ink text-cream"
                : "border-ink/10 bg-paper text-ink-soft hover:border-forest/30 hover:text-forest"
            }`}
          >
            {tab.toLowerCase()} <span className="ml-1 opacity-60">{statusCount(tab)}</span>
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-cream/70 text-[10px] font-black uppercase tracking-[0.12em] text-ink-soft/50">
              <tr>
                <th className="px-5 py-3">Listing</th>
                <th className="px-3 py-3">Owner</th>
                <th className="px-3 py-3">Price</th>
                <th className="px-3 py-3">Views</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Posted</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {listings.map((listing) => (
                <tr key={listing.id} className="align-middle hover:bg-cream/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sage">
                        {listing.images[0] ? (
                          <Image
                            src={listing.images[0].url}
                            alt=""
                            fill
                            sizes="44px"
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
                          className="block max-w-[240px] truncate font-bold text-ink hover:text-forest"
                        >
                          {listing.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-ink-soft/60">
                          <span>{listing.category.name}</span>
                          <span className="text-ink/20">·</span>
                          <span>{listing.side === "SUPPLY" ? "Offering" : "Looking"}</span>
                          {listing.isOffer && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-saffron-soft px-1.5 font-bold text-rust">
                              <BadgePercent className="h-2.5 w-2.5" /> Offer
                            </span>
                          )}
                          {listing.isNewArrival && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-sage px-1.5 font-bold text-forest">
                              <Sparkles className="h-2.5 w-2.5" /> New
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="max-w-[130px] truncate text-xs font-bold text-ink">
                      {listing.user.name}
                    </p>
                    <a
                      href={`tel:${listing.user.phone}`}
                      className="text-[11px] text-ink-soft/60 hover:text-forest"
                    >
                      {listing.user.phone}
                    </a>
                  </td>
                  <td className="px-3 py-3.5 text-xs font-semibold text-ink-soft">
                    {formatPrice(listing.price, listing.priceUnit)}
                  </td>
                  <td className="px-3 py-3.5 text-xs font-semibold text-ink-soft">{listing.views}</td>
                  <td className="px-3 py-3.5">
                    <StatusBadge status={listing.status} />
                  </td>
                  <td className="px-3 py-3.5 text-[11px] font-semibold text-ink-soft/60">
                    {formatDate(listing.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      <Link
                        href={`/listing/${listing.slug}`}
                        title="View public page"
                        className={`${actionButton} hover:border-forest/30 hover:text-forest`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <form action={toggleListingOffer} className="inline-flex">
                        <input type="hidden" name="id" value={listing.id} />
                        <input type="hidden" name="offer" value={listing.isOffer ? "0" : "1"} />
                        <button
                          type="submit"
                          title={listing.isOffer ? "Remove offer" : "Mark as offer"}
                          className={`${actionButton} ${
                            listing.isOffer
                              ? "border-saffron bg-saffron-soft text-rust"
                              : "hover:border-saffron/50 hover:text-rust"
                          }`}
                        >
                          <BadgePercent className="h-3.5 w-3.5" />
                        </button>
                      </form>
                      {listing.status !== "ACTIVE" && (
                        <form action={setListingStatus} className="inline-flex">
                          <input type="hidden" name="id" value={listing.id} />
                          <input type="hidden" name="status" value="ACTIVE" />
                          <button
                            type="submit"
                            title="Activate"
                            className={`${actionButton} hover:border-forest/30 hover:text-forest`}
                          >
                            <Play className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      {listing.status === "ACTIVE" && (
                        <form action={setListingStatus} className="inline-flex">
                          <input type="hidden" name="id" value={listing.id} />
                          <input type="hidden" name="status" value="PAUSED" />
                          <button
                            type="submit"
                            title="Pause"
                            className={`${actionButton} hover:border-saffron/50 hover:text-rust`}
                          >
                            <Pause className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      {listing.status !== "FULFILLED" && (
                        <form action={setListingStatus} className="inline-flex">
                          <input type="hidden" name="id" value={listing.id} />
                          <input type="hidden" name="status" value="FULFILLED" />
                          <button
                            type="submit"
                            title="Mark fulfilled"
                            className={`${actionButton} hover:border-forest/30 hover:text-forest`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      {listing.status !== "REJECTED" && (
                        <form action={setListingStatus} className="inline-flex">
                          <input type="hidden" name="id" value={listing.id} />
                          <input type="hidden" name="status" value="REJECTED" />
                          <button
                            type="submit"
                            title="Reject"
                            className={`${actionButton} hover:border-rust/30 hover:text-rust`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      <form action={deleteListing} className="inline-flex">
                        <input type="hidden" name="id" value={listing.id} />
                        <ConfirmButton
                          message={`Delete "${listing.title}"? This also removes its inquiries.`}
                          title="Delete listing"
                          className={`${actionButton} hover:border-rust/30 hover:bg-rust-soft hover:text-rust`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {listings.length === 0 && (
          <div className="px-6 py-16 text-center">
            <Package className="mx-auto h-8 w-8 text-ink-soft/30" />
            <p className="mt-3 font-display text-lg font-semibold text-ink">No listings found</p>
            <p className="mt-1 text-sm text-ink-soft">
              {q ? `Nothing matches “${q}”.` : "Nothing in this status yet."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
