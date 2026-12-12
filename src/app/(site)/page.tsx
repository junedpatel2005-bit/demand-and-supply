import { prisma } from "@/lib/prisma";
import { Pillar } from "@prisma/client";
import {
  ShoppingBag,
  Wrench,
  Briefcase,
  Info,
  ArrowRight,
  Search,
  MapPin,
  Sparkles,
  Repeat,
  BadgePercent,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  IndianRupee,
  ArrowUpRight,
  Store,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import ListingCard from "@/components/marketplace/ListingCard";

export const dynamic = "force-dynamic";

const pillarIcons: Record<Pillar, LucideIcon> = {
  GOODS: ShoppingBag,
  SERVICE: Wrench,
  JOB: Briefcase,
  INFO: Info,
};

const quickPills = [
  { name: "Menswear", slug: "menswear" },
  { name: "Ladies Wear", slug: "ladieswear" },
  { name: "Home Appliances", slug: "home-appliances" },
  { name: "Labour", slug: "labour-service" },
  { name: "Skilled Worker", slug: "skilled-worker" },
  { name: "Job Vacancy", slug: "job-vacancy" },
  { name: "Farming", slug: "gardening-info" },
];

export default async function Home() {
  const [categories, newArrivals, specialOffers, exchangeAndUsed, activeCount, pillarGroups] =
    await Promise.all([
      prisma.category.findMany({
        where: { parentId: null },
        include: { children: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.listing.findMany({
        where: { status: "ACTIVE", isNewArrival: true },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { images: true, category: true },
      }),
      prisma.listing.findMany({
        where: { status: "ACTIVE", isOffer: true },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { images: true, category: true },
      }),
      prisma.listing.findMany({
        where: { status: "ACTIVE", condition: { in: ["OLD", "EXCHANGE"] } },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { images: true, category: true },
      }),
      prisma.listing.count({ where: { status: "ACTIVE" } }),
      prisma.listing.groupBy({
        by: ["pillar"],
        where: { status: "ACTIVE" },
        _count: { _all: true },
      }),
    ]);

  const pillarCounts = pillarGroups.reduce<Record<string, number>>((acc, group) => {
    acc[group.pillar] = group._count._all;
    return acc;
  }, {});

  const featured = newArrivals[0];
  const featuredImage = featured?.images[0]?.url ?? "/presentation-image.jpg";
  const marqueeItems = categories.flatMap((category) => [category.name, ...category.children.map((c) => c.name)]);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -right-32 -top-40 h-[26rem] w-[26rem] rounded-full bg-saffron/20 blur-3xl" />
        <div className="absolute -left-40 bottom-0 h-[24rem] w-[24rem] rounded-full bg-forest/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(24,36,32,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,36,32,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-forest/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-forest">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-forest/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-forest" />
              </span>
              Palej&apos;s own marketplace
            </span>

            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight text-ink sm:text-6xl xl:text-7xl">
              Buy, sell &amp; hire{" "}
              <span className="italic text-forest underline decoration-saffron decoration-[6px] underline-offset-[10px]">
                everything
              </span>{" "}
              in Palej.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
              From the bazaar to GIDC — find goods, trusted services, jobs and local info from
              people right here in town. No middlemen, no commission.
            </p>

            <form
              action="/browse"
              method="GET"
              className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-ink/10 bg-paper p-1.5 shadow-soft transition-shadow focus-within:shadow-lift"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-ink-soft/50" />
              <input
                name="q"
                placeholder="Try “fridge”, “electrician”, “job”…"
                className="h-11 w-full min-w-0 bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/50"
              />
              <button
                type="submit"
                className="flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-cream transition-colors hover:bg-forest"
              >
                <Search className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft/50">
                Popular
              </span>
              {quickPills.slice(0, 5).map((pill) => (
                <Link
                  key={pill.slug}
                  href={`/browse?category=${pill.slug}`}
                  className="rounded-full border border-ink/10 bg-paper/70 px-3 py-1 text-xs font-semibold text-ink-soft transition-colors hover:border-forest/30 hover:text-forest"
                >
                  {pill.name}
                </Link>
              ))}
            </div>

            <dl className="mt-10 flex items-center gap-8 border-t border-ink/10 pt-6">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft/50">
                  Live ads
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-ink">{activeCount}</dd>
              </div>
              <div className="h-10 w-px bg-ink/10" />
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft/50">
                  Categories
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-ink">
                  {categories.length}
                </dd>
              </div>
              <div className="h-10 w-px bg-ink/10" />
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft/50">
                  Posting
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-forest">Free</dd>
              </div>
            </dl>
          </div>

          {/* Hero collage */}
          <div className="relative mx-auto hidden h-[480px] w-full max-w-md sm:block lg:max-w-none">
            <div className="absolute inset-x-6 inset-y-8 rotate-2 rounded-[2.25rem] border border-ink/5 bg-paper p-3 shadow-lift">
              <div className="relative h-[300px] overflow-hidden rounded-[1.65rem] bg-sage">
                <Image
                  src={featuredImage}
                  alt={featured?.title ?? "My Palej marketplace"}
                  fill
                  sizes="(max-width: 1024px) 50vw, 40vw"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/60 to-transparent" />
                {featured && (
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-saffron">
                        {featured.category.name}
                      </p>
                      <p className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-tight text-cream">
                        {featured.title}
                      </p>
                    </div>
                    {featured.price !== null && (
                      <span className="shrink-0 rounded-full bg-cream px-3 py-1.5 text-sm font-black text-ink">
                        ₹{featured.price.toLocaleString()}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between px-3 py-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                  <MapPin className="h-3.5 w-3.5 text-rust" />
                  {featured?.locality ?? "Palej, Bharuch"}
                </div>
                <Link
                  href={featured ? `/listing/${featured.slug}` : "/browse"}
                  className="flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                >
                  View listing <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="absolute -left-2 top-4 -rotate-3 animate-float rounded-2xl bg-forest px-5 py-4 text-cream shadow-lift">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-cream/60">
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" /> Live now
              </div>
              <p className="mt-1 font-display text-2xl font-semibold">{activeCount} local ads</p>
              <p className="text-xs text-cream/60">and counting every day</p>
            </div>

            <div className="absolute -bottom-2 right-0 w-56 rotate-2 animate-float-slow rounded-2xl border border-ink/10 bg-saffron-soft p-4 shadow-lift">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-saffron text-ink">
                  <Sparkles className="h-4 w-4" />
                </span>
                <p className="font-display text-base font-semibold leading-tight text-ink">
                  100% local &amp; free
                </p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                Goods, services, jobs and exchange — all in one place.
              </p>
            </div>

            <div className="absolute -right-3 top-24 rotate-6 rounded-2xl bg-paper px-3.5 py-2 text-xs font-bold text-forest shadow-card">
              <ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> Verified locals
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-ink/10 bg-paper py-4">
        <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems].map((item, index) => (
            <span key={`${item}-${index}`} className="flex items-center gap-8">
              <span className="font-display text-lg font-medium text-ink/70">{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
            </span>
          ))}
        </div>
      </div>

      {/* Categories bento */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-forest">
              Explore the market
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Four ways to trade in Palej
            </h2>
          </div>
          <Link
            href="/browse"
            className="group flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-forest/30 hover:text-forest"
          >
            Browse everything
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon = pillarIcons[category.pillar] ?? Store;
            const dark = index === 0;
            const saffron = index === 2;
            return (
              <Link
                key={category.id}
                href={`/browse?category=${category.slug}`}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift ${
                  dark
                    ? "border-forest-deep bg-gradient-to-br from-forest to-forest-deep text-cream"
                    : saffron
                      ? "border-saffron/30 bg-saffron-soft text-ink"
                      : "border-ink/5 bg-paper text-ink"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`grid h-12 w-12 place-items-center rounded-2xl ${
                      dark ? "bg-cream/10 text-saffron" : saffron ? "bg-saffron text-ink" : "bg-sage text-forest"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${
                      dark ? "bg-cream/10 text-cream/70" : "bg-ink/5 text-ink-soft"
                    }`}
                  >
                    {pillarCounts[category.pillar] ?? 0} ads
                  </span>
                </div>

                <h3 className="mt-6 font-display text-2xl font-semibold leading-tight">
                  {category.name}
                </h3>
                <p
                  className={`mt-2 line-clamp-2 text-sm leading-relaxed ${
                    dark ? "text-cream/60" : "text-ink-soft"
                  }`}
                >
                  {category.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {category.children.slice(0, 3).map((child) => (
                    <span
                      key={child.id}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        dark
                          ? "bg-cream/10 text-cream/70"
                          : saffron
                            ? "bg-paper/70 text-ink-soft"
                            : "bg-cream text-ink-soft"
                      }`}
                    >
                      {child.name}
                    </span>
                  ))}
                </div>

                <span
                  className={`mt-6 grid h-9 w-9 place-items-center rounded-full transition-transform group-hover:translate-x-1 ${
                    dark ? "bg-saffron text-ink" : "bg-ink text-cream"
                  }`}
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Special offers */}
      {specialOffers.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-forest-deep p-6 text-cream sm:p-10 lg:p-12">
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-saffron/15 blur-2xl" />
            <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-forest/50 blur-2xl" />

            <div className="relative mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-saffron text-ink">
                  <BadgePercent className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-saffron">
                    Limited time
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                    Specials from Palej shops
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-cream/60">
                    Seasonal discounts and bulk deals posted directly by local businesses.
                  </p>
                </div>
              </div>
              <Link
                href="/browse?isOffer=1"
                className="rounded-full bg-cream px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-saffron"
              >
                View all deals
              </Link>
            </div>

            <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {specialOffers.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-forest">
              <Sparkles className="h-3.5 w-3.5" /> Fresh in the market
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              New arrivals
            </h2>
          </div>
          <Link
            href="/browse"
            className="group flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
          >
            View all listings
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {newArrivals.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivals.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-ink/15 bg-paper p-12 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-forest/30" />
            <p className="mt-4 font-display text-xl font-semibold">No listings yet</p>
            <p className="mt-1 text-sm text-ink-soft">Be the first to post in Palej.</p>
          </div>
        )}
      </section>

      {/* Pre-owned & exchange */}
      {exchangeAndUsed.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-5 rounded-3xl border border-rust/15 bg-rust-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rust text-cream">
                <Repeat className="h-6 w-6" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Old gold deserves a second life
                </h2>
                <p className="mt-1 max-w-lg text-sm text-ink-soft">
                  Pre-owned goods and exchanges from homes around Palej — save money, reduce waste.
                </p>
              </div>
            </div>
            <Link
              href="/browse?condition=EXCHANGE"
              className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream transition-colors hover:bg-rust"
            >
              Explore exchanges
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {exchangeAndUsed.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-forest">
            Simple by design
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Trading in town, the easy way
          </h2>
          <p className="mt-3 text-ink-soft">
            No shipping, no middlemen. Post an ad, connect directly, meet your neighbour.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Post in minutes",
              text: "Describe what you sell or need, pick a category and publish. It is free, always.",
              icon: BadgePercent,
            },
            {
              step: "02",
              title: "Get local responses",
              text: "Buyers and sellers reach you directly by call, WhatsApp or a quick inquiry.",
              icon: MessageCircle,
            },
            {
              step: "03",
              title: "Meet & deal in Palej",
              text: "Inspect the item, agree on a fair price, and complete the deal face to face.",
              icon: MapPin,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group relative overflow-hidden rounded-3xl border border-ink/5 bg-paper p-7 shadow-card transition-transform hover:-translate-y-1"
              >
                <span className="font-display text-5xl font-semibold text-ink/10">
                  {item.step}
                </span>
                <div className="mt-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-xl font-semibold text-ink">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{item.text}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {[
            { icon: IndianRupee, label: "100% free posting" },
            { icon: MapPin, label: "Palej only, always local" },
            { icon: MessageCircle, label: "Direct WhatsApp contact" },
            { icon: ShieldCheck, label: "Verified local members" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="flex items-center gap-2 text-sm font-semibold text-ink-soft"
              >
                <Icon className="h-4 w-4 text-forest" />
                {item.label}
              </span>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-forest via-forest to-forest-deep px-6 py-14 text-center text-cream sm:px-12 lg:py-20">
          <div className="absolute -left-16 top-0 h-64 w-64 rounded-full bg-saffron/15 blur-2xl" />
          <div className="absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-cream/10 blur-2xl" />
          <div className="absolute inset-0 bg-[radial-gradient(#f6f3ec10_1px,transparent_1px)] [background-size:22px_22px]" />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-cream/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-cream/80">
              <Store className="h-3.5 w-3.5 text-saffron" /> Free for Palej
            </span>
            <h2 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Got something to sell or need a hand?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-cream/70">
              Join the neighbours already buying, selling and hiring on My Palej. Your ad goes
              live in minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/post-ad"
                className="rounded-full bg-saffron px-7 py-3.5 text-sm font-black uppercase tracking-wide text-ink transition-transform hover:scale-105 active:scale-95"
              >
                Post a free ad
              </Link>
              <Link
                href="/browse"
                className="rounded-full border border-cream/25 px-7 py-3.5 text-sm font-bold text-cream transition-colors hover:bg-cream/10"
              >
                Explore marketplace
              </Link>
            </div>
            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-cream/50">
              <CheckCircle2 className="h-3.5 w-3.5 text-saffron" />
              No account needed to browse · login only to post
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
