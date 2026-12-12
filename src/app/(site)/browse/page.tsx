import { prisma } from "@/lib/prisma";
import { ItemCondition, MarketSide, Pillar, Prisma } from "@prisma/client";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Tag, Filter, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BrowsePage(props: {
  searchParams: Promise<{
    category?: string;
    side?: string;
    pillar?: string;
    condition?: string;
    q?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const { category, side, pillar, condition, q } = searchParams;

  const where: Prisma.ListingWhereInput = {
    status: "ACTIVE",
  };

  if (category) {
    where.category = {
      is: { OR: [{ slug: category }, { parent: { slug: category } }] },
    };
  }
  if (side && Object.values(MarketSide).includes(side as MarketSide)) {
    where.side = side as MarketSide;
  }
  if (pillar && Object.values(Pillar).includes(pillar as Pillar)) {
    where.pillar = pillar as Pillar;
  }
  if (condition && Object.values(ItemCondition).includes(condition as ItemCondition)) {
    where.condition = condition as ItemCondition;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const [listings, categories] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: { images: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Filters Sidebar */}
        <aside className="w-full shrink-0 md:w-64">
          <div className="sticky top-24 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b pb-4">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Filter className="h-4 w-4" /> Filters
              </h2>
              {(category || side || pillar || condition) && (
                <Link href="/browse" className="text-xs text-blue-600 hover:underline">
                  Clear All
                </Link>
              )}
            </div>

            {/* Market Side Filter */}
            <div>
              <h3 className="mb-3 font-semibold text-zinc-700">Market Side</h3>
              <div className="flex flex-col gap-2">
                {["DEMAND", "SUPPLY"].map((s) => (
                  <Link
                    key={s}
                    href={{ query: { ...searchParams, side: s } }}
                    className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                      side === s ? "bg-blue-600 text-white font-bold" : "bg-white text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    {s === "DEMAND" ? "Looking for (Demand)" : "Offering (Supply)"}
                  </Link>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <h3 className="mb-3 font-semibold text-zinc-700">Categories</h3>
              <div className="flex flex-col gap-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={{ query: { ...searchParams, category: cat.slug } }}
                    className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                      category === cat.slug ? "bg-blue-600 text-white font-bold" : "bg-white text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Condition Filter */}
            <div>
              <h3 className="mb-3 font-semibold text-zinc-700">Condition</h3>
              <div className="flex flex-col gap-2">
                {["NEW", "OLD", "EXCHANGE", "NA"].map((c) => (
                  <Link
                    key={c}
                    href={{ query: { ...searchParams, condition: c } }}
                    className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                      condition === c ? "bg-blue-600 text-white font-bold" : "bg-white text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    {c}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-zinc-800">
              {q ? `Results for "${q}"` : "Browse All Listings"}
              <span className="ml-2 text-sm font-normal text-zinc-500">({listings.length} items)</span>
            </h1>
          </div>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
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
                        <Tag className="h-12 w-12" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-col gap-1">
                       <div className={`rounded-full px-3 py-1 text-[10px] font-bold text-white ${listing.side === "DEMAND" ? "bg-orange-500" : "bg-green-500"}`}>
                         {listing.side}
                       </div>
                       {listing.isOffer && (
                         <div className="rounded-full bg-red-500 px-3 py-1 text-[10px] font-bold text-white">
                           OFFER
                         </div>
                       )}
                    </div>
                    <div className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-2 py-1 text-sm font-bold text-white backdrop-blur-sm">
                      {listing.price !== null ? `₹${listing.price.toLocaleString()}` : "Quote"}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-600">
                      {listing.category.name}
                    </div>
                    <h3 className="mb-2 line-clamp-2 font-bold text-zinc-800 group-hover:text-blue-600">
                      {listing.title}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-zinc-500">
                      <MapPin className="h-3 w-3" />
                      <span className="line-clamp-1">{listing.locality}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl bg-white py-20 text-center shadow-sm">
              <div className="mb-4 rounded-full bg-zinc-100 p-6">
                <Search className="h-12 w-12 text-zinc-400" />
              </div>
              <h3 className="text-xl font-bold text-zinc-800">No matching listings found</h3>
              <p className="mt-2 text-zinc-500">Try adjusting your filters or search keywords.</p>
              <Link href="/browse" className="mt-6 font-bold text-blue-600 hover:underline">
                Clear all filters
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
