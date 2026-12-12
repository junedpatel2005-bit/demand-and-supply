"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X, ShoppingBag, Tag, BadgePercent, Check } from "lucide-react";

type CategoryOption = { id: string; name: string; slug: string };

type FilterParams = {
  category?: string;
  side?: string;
  condition?: string;
  isOffer?: string;
  q?: string;
  sort?: string;
  pillar?: string;
};

const conditions = [
  { value: "NEW", label: "New" },
  { value: "OLD", label: "Old / used" },
  { value: "EXCHANGE", label: "Exchange" },
];

function buildHref(params: FilterParams, key: keyof FilterParams, value?: string) {
  const next = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) next.set(k, v);
  });
  if (value) next.set(key, value);
  else next.delete(key);
  const qs = next.toString();
  return qs ? `/browse?${qs}` : "/browse";
}

function FilterContent({
  categories,
  params,
  onNavigate,
}: {
  categories: CategoryOption[];
  params: FilterParams;
  onNavigate?: () => void;
}) {
  const activeCount = [params.category, params.side, params.condition, params.isOffer].filter(
    Boolean,
  ).length;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-ink">
          <SlidersHorizontal className="h-4 w-4 text-forest" /> Filters
        </h2>
        {activeCount > 0 && (
          <Link
            href="/browse"
            onClick={onNavigate}
            className="rounded-full bg-saffron-soft px-2.5 py-1 text-[11px] font-bold text-rust hover:bg-saffron/30"
          >
            Clear all
          </Link>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
          Market side
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "SUPPLY", label: "Offering", icon: Tag },
            { value: "DEMAND", label: "Looking for", icon: ShoppingBag },
          ].map((item) => {
            const Icon = item.icon;
            const active = params.side === item.value;
            return (
              <Link
                key={item.value}
                href={buildHref(params, "side", active ? undefined : item.value)}
                onClick={onNavigate}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-center text-xs font-bold transition-all ${
                  active
                    ? "border-forest bg-forest text-cream shadow-card"
                    : "border-ink/10 bg-paper text-ink-soft hover:border-forest/30 hover:text-forest"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
          Categories
        </h3>
        <div className="flex flex-col gap-1">
          {categories.map((category) => {
            const active = params.category === category.slug;
            return (
              <Link
                key={category.id}
                href={buildHref(params, "category", active ? undefined : category.slug)}
                onClick={onNavigate}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active ? "bg-sage text-forest" : "text-ink-soft hover:bg-cream hover:text-ink"
                }`}
              >
                {category.name}
                {active && <Check className="h-4 w-4" />}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
          Condition
        </h3>
        <div className="flex flex-wrap gap-2">
          {conditions.map((condition) => {
            const active = params.condition === condition.value;
            return (
              <Link
                key={condition.value}
                href={buildHref(params, "condition", active ? undefined : condition.value)}
                onClick={onNavigate}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? "border-ink bg-ink text-cream"
                    : "border-ink/10 bg-paper text-ink-soft hover:border-forest/30 hover:text-forest"
                }`}
              >
                {condition.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
          Deals
        </h3>
        <Link
          href={buildHref(params, "isOffer", params.isOffer ? undefined : "1")}
          onClick={onNavigate}
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition-all ${
            params.isOffer
              ? "border-saffron bg-saffron-soft text-ink"
              : "border-ink/10 bg-paper text-ink-soft hover:border-saffron/50"
          }`}
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-saffron text-ink">
            <BadgePercent className="h-4 w-4" />
          </span>
          Special offers only
          {params.isOffer && <Check className="ml-auto h-4 w-4" />}
        </Link>
      </div>

      <div className="rounded-2xl border border-forest/10 bg-sage p-4">
        <p className="font-display text-base font-semibold text-forest">Selling in Palej?</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          Post your ad for free and reach every neighbour in town.
        </p>
        <Link
          href="/post-ad"
          onClick={onNavigate}
          className="mt-3 inline-flex rounded-full bg-forest px-4 py-2 text-xs font-bold text-cream hover:bg-forest-deep"
        >
          Post a free ad
        </Link>
      </div>
    </div>
  );
}

export default function BrowseFilters({
  categories,
  params,
}: {
  categories: CategoryOption[];
  params: FilterParams;
}) {
  const [open, setOpen] = useState(false);
  const activeCount = [params.category, params.side, params.condition, params.isOffer].filter(
    Boolean,
  ).length;

  return (
    <>
      <aside className="sticky top-24 hidden h-fit w-full lg:block">
        <div className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card">
          <FilterContent categories={categories} params={params} />
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between rounded-2xl border border-ink/10 bg-paper px-4 py-3 text-sm font-bold text-ink shadow-card lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-forest" /> Filters
        </span>
        {activeCount > 0 && (
          <span className="rounded-full bg-forest px-2 py-0.5 text-[11px] font-black text-cream">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[2rem] bg-cream p-6 pb-10 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/50">
                Refine results
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full bg-paper text-ink-soft shadow-card"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <FilterContent categories={categories} params={params} onNavigate={() => setOpen(false)} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-6 w-full rounded-2xl bg-ink py-3.5 text-sm font-black text-cream"
            >
              Show results
            </button>
          </div>
        </div>
      )}
    </>
  );
}
