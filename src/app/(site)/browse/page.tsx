import Link from "next/link";
import type { ItemCondition, MarketSide, Pillar } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { PackageSearch, Search, X } from "lucide-react";
import BrowseFilters from "@/components/browse/BrowseFilters";
import SortSelect from "@/components/browse/SortSelect";
import ListingCard from "@/components/marketplace/ListingCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type BrowseParams = {
  category?: string;
  side?: string;
  pillar?: string;
  condition?: string;
  q?: string;
  sort?: string;
  isOffer?: string;
};

const conditionLabels: Record<string, string> = {
  NEW: "New",
  OLD: "Used",
  EXCHANGE: "Exchange",
};

const pillarLabels: Record<string, string> = {
  GOODS: "Goods",
  SERVICE: "Services",
  JOB: "Jobs",
  INFO: "Info",
};

export default async function BrowsePage(props: { searchParams: Promise<BrowseParams> }) {
  const searchParams = await props.searchParams;
  const q = searchParams.q?.trim() ?? "";

  const side = Object.values(["DEMAND", "SUPPLY"] as const).includes(
    searchParams.side as "DEMAND" | "SUPPLY",
  )
    ? (searchParams.side as "DEMAND" | "SUPPLY")
    : undefined;
  const pillar = Object.values(["GOODS", "SERVICE", "JOB", "INFO"] as const).includes(
    searchParams.pillar as "GOODS" | "SERVICE" | "JOB" | "INFO",
  )
    ? (searchParams.pillar as "GOODS" | "SERVICE" | "JOB" | "INFO")
    : undefined;
  const condition = Object.values(["NEW", "OLD", "EXCHANGE"] as const).includes(
    searchParams.condition as "NEW" | "OLD" | "EXCHANGE",
  )
    ? (searchParams.condition as "NEW" | "OLD" | "EXCHANGE")
    : undefined;
  const category = searchParams.category?.trim() || undefined;
  const offerOnly = searchParams.isOffer === "1";
  const sort =
    searchParams.sort === "price-low" || searchParams.sort === "price-high"
      ? searchParams.sort
      : "newest";
  const activeFilterCount = [category, side, pillar, condition, offerOnly ? "1" : undefined].filter(
    Boolean,
  ).length;

  const where: Prisma.ListingWhereInput = { status: "ACTIVE" };

  if (category) {
    where.category = { is: { OR: [{ slug: category }, { parent: { slug: category } }] } };
  }
  if (side) where.side = side as MarketSide;
  if (pillar) where.pillar = pillar as Pillar;
  if (condition) where.condition = condition as ItemCondition;
  if (offerOnly) where.isOffer = true;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { locality: { contains: q, mode: "insensitive" } },
    ];
  }

  let orderBy: Prisma.ListingOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price-low") orderBy = { price: { sort: "asc", nulls: "last" } };
  if (sort === "price-high") orderBy = { price: { sort: "desc", nulls: "last" } };

  const [listings, categories] = await Promise.all([
    prisma.listing.findMany({
      where,
      orderBy,
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        category: { select: { name: true } },
      },
    }),
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  const filterParams = {
    category,
    side,
    pillar,
    condition,
    isOffer: offerOnly ? "1" : undefined,
    q: q || undefined,
    sort,
  };

  const chips: { key: keyof BrowseParams; label: string }[] = [];
  if (category) {
    chips.push({
      key: "category",
      label: categories.find((item) => item.slug === category)?.name ?? category,
    });
  }
  if (side) chips.push({ key: "side", label: side === "DEMAND" ? "Looking for" : "Offering" });
  if (pillar) chips.push({ key: "pillar", label: pillarLabels[pillar] });
  if (condition) chips.push({ key: "condition", label: conditionLabels[condition] });
  if (offerOnly) chips.push({ key: "isOffer", label: "Special offers" });
  if (q) chips.push({ key: "q", label: `“${q}”` });

  function removeHref(key: keyof BrowseParams) {
    const next = new URLSearchParams();
    Object.entries(searchParams).forEach(([entryKey, value]) => {
      if (value && entryKey !== key) next.set(entryKey, value);
    });
    const qs = next.toString();
    return qs ? `/browse?${qs}` : "/browse";
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/40">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <span>/</span>
        <span className="text-forest">Browse</span>
        {activeFilterCount > 0 && (
          <span className="rounded-full bg-saffron-soft px-2 py-0.5 text-[10px] font-black text-rust">
            {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
          </span>
        )}
      </div>

      <header className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            {category
              ? (categories.find((item) => item.slug === category)?.name ?? "Browse")
              : pillar
                ? pillarLabels[pillar]
                : "Everything in Palej"}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {listings.length} live listing{listings.length === 1 ? "" : "s"}
            {q ? ` for “${q}”` : ""} · goods, services, jobs and information
          </p>
        </div>

        <form
          action="/browse"
          method="get"
          className="flex w-full max-w-md items-center gap-2 rounded-full border border-ink/10 bg-paper py-1.5 pl-4 pr-1.5 shadow-card"
        >
          <Search className="h-4 w-4 shrink-0 text-ink-soft/50" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search in Palej…"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft/40"
          />
          {category && <input type="hidden" name="category" value={category} />}
          {side && <input type="hidden" name="side" value={side} />}
          {pillar && <input type="hidden" name="pillar" value={pillar} />}
          {condition && <input type="hidden" name="condition" value={condition} />}
          {offerOnly && <input type="hidden" name="isOffer" value="1" />}
          {sort !== "newest" && <input type="hidden" name="sort" value={sort} />}
          <button
            type="submit"
            className="shrink-0 rounded-full bg-forest px-4 py-1.5 text-xs font-bold text-cream transition-colors hover:bg-forest-deep"
          >
            Search
          </button>
        </form>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <BrowseFilters
          categories={categories}
          params={{
            category,
            side,
            pillar,
            condition,
            isOffer: offerOnly ? "1" : undefined,
            q: q || undefined,
            sort,
          }}
        />

        <main>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-ink-soft/60">
              Showing <span className="text-ink">{listings.length}</span> result
              {listings.length === 1 ? "" : "s"}
            </p>
            <SortSelect value={sort} params={filterParams} />
          </div>

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <Link
                  key={chip.key}
                  href={removeHref(chip.key)}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-sage px-3 py-1.5 text-xs font-bold text-forest transition-colors hover:bg-sage-deep"
                >
                  {chip.label}
                  <X className="h-3 w-3 opacity-50 group-hover:opacity-100" />
                </Link>
              ))}
              <Link
                href="/browse"
                className="text-xs font-bold text-ink-soft/50 underline-offset-4 hover:text-rust hover:underline"
              >
                Clear all
              </Link>
            </div>
          )}

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/10 bg-paper px-6 py-16 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage text-forest">
                <PackageSearch className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                Nothing here yet
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
                Try a different search or loosen the filters — or be the first to post something in
                Palej.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/browse"
                  className="rounded-full border border-ink/10 bg-cream px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:border-forest/30 hover:text-forest"
                >
                  Clear filters
                </Link>
                <Link
                  href="/post-ad"
                  className="rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-cream transition-colors hover:bg-forest-deep"
                >
                  Post a free ad
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
