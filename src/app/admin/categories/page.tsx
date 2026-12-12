import {
  Briefcase,
  CornerDownRight,
  FolderTree,
  Info,
  Plus,
  Tag,
  Trash2,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { createCategory, deleteCategory } from "@/lib/admin-actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const pillars: {
  key: "GOODS" | "SERVICE" | "JOB" | "INFO";
  label: string;
  icon: LucideIcon;
  tone: string;
  dot: string;
}[] = [
  { key: "GOODS", label: "Goods", icon: Tag, tone: "bg-forest text-cream", dot: "bg-forest" },
  { key: "SERVICE", label: "Services", icon: Wrench, tone: "bg-saffron text-ink", dot: "bg-saffron" },
  { key: "JOB", label: "Jobs", icon: Briefcase, tone: "bg-rust text-cream", dot: "bg-rust" },
  { key: "INFO", label: "Information", icon: Info, tone: "bg-ink text-cream", dot: "bg-ink-soft" },
];

type CategoryRowData = {
  id: string;
  name: string;
  slug: string;
  parent: { name: string } | null;
  _count: { listings: number; children: number };
};

function CategoryRow({ category, child = false }: { category: CategoryRowData; child?: boolean }) {
  const canDelete = category._count.listings === 0 && category._count.children === 0;

  return (
    <div className={`flex items-center gap-2.5 px-4 py-2.5 ${child ? "bg-cream/30 pl-10" : ""}`}>
      {child && <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-ink-soft/30" />}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{category.name}</p>
        <p className="truncate text-[10px] text-ink-soft/50">
          /{category.slug}
          {category.parent ? ` · in ${category.parent.name}` : ""}
        </p>
      </div>
      <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-ink-soft">
        {category._count.listings} ads
      </span>
      {category._count.children > 0 && (
        <span className="hidden shrink-0 rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-forest sm:inline">
          {category._count.children} sub
        </span>
      )}
      {canDelete ? (
        <form action={deleteCategory} className="shrink-0">
          <input type="hidden" name="id" value={category.id} />
          <ConfirmButton
            message={`Delete the "${category.name}" category?`}
            title="Delete category"
            className="grid h-7 w-7 place-items-center rounded-lg border border-ink/10 bg-paper text-ink-soft/50 transition-colors hover:border-rust/30 hover:text-rust"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </ConfirmButton>
        </form>
      ) : (
        <span
          title="Move its listings and subcategories before deleting"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-soft/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </span>
      )}
    </div>
  );
}

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; created?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      parent: { select: { name: true } },
      _count: { select: { listings: true, children: true } },
    },
  });

  const placedListings = categories.reduce((sum, category) => sum + category._count.listings, 0);
  const emptyCount = categories.filter((category) => category._count.listings === 0).length;
  const notice = params.error
    ? { tone: "error", text: params.error }
    : params.created
      ? { tone: "success", text: params.created }
      : params.deleted
        ? { tone: "success", text: params.deleted }
        : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest">Structure</p>
          <h1 className="mt-1 flex items-center gap-2 font-display text-3xl font-semibold text-ink">
            <FolderTree className="h-7 w-7 text-forest" /> Categories
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {categories.length} categories · {placedListings} placed listings · {emptyCount} empty
          </p>
        </div>
      </header>

      {notice && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
            notice.tone === "error"
              ? "border-rust/20 bg-rust-soft text-rust"
              : "border-forest/20 bg-sage text-forest"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            const all = categories.filter((category) => category.pillar === pillar.key);
            const roots = all.filter((category) => !category.parentId);
            const pillarListings = all.reduce(
              (sum, category) => sum + category._count.listings,
              0,
            );
            return (
              <section
                key={pillar.key}
                className="overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card"
              >
                <div className="flex items-center justify-between gap-3 border-b border-ink/5 bg-cream/40 px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className={`grid h-8 w-8 place-items-center rounded-lg ${pillar.tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-base font-semibold text-ink">
                        {pillar.label}
                      </h2>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft/50">
                        {roots.length} top-level · {pillarListings} ads
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-ink-soft/60">
                    <span className={`h-2 w-2 rounded-full ${pillar.dot}`} />
                    {all.length} categories
                  </span>
                </div>
                <div className="divide-y divide-ink/5">
                  {roots.map((root) => (
                    <div key={root.id}>
                      <CategoryRow category={root} />
                      {categories
                        .filter((category) => category.parentId === root.id)
                        .map((child) => (
                          <CategoryRow key={child.id} category={child} child />
                        ))}
                    </div>
                  ))}
                  {roots.length === 0 && (
                    <p className="px-4 py-6 text-xs text-ink-soft/60">
                      No categories in this pillar yet.
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="h-fit space-y-4 xl:sticky xl:top-24">
          <div className="rounded-3xl border border-ink/5 bg-paper p-5 shadow-card">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sage text-forest">
                <Plus className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">Add category</h2>
                <p className="text-[11px] text-ink-soft/60">Grow the browse tree</p>
              </div>
            </div>
            <form action={createCategory} className="mt-4 space-y-3">
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wide text-ink-soft/60">
                  Name
                </span>
                <input
                  name="name"
                  required
                  maxLength={60}
                  placeholder="e.g. Tutoring, Furniture…"
                  className="mt-1 w-full rounded-xl border border-ink/10 bg-cream px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-ink-soft/40 focus:border-forest/40"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wide text-ink-soft/60">
                  Pillar
                </span>
                <select
                  name="pillar"
                  defaultValue="GOODS"
                  className="mt-1 w-full cursor-pointer rounded-xl border border-ink/10 bg-cream px-3.5 py-2.5 text-sm text-ink outline-none focus:border-forest/40"
                >
                  {pillars.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wide text-ink-soft/60">
                  Parent category
                </span>
                <select
                  name="parentId"
                  defaultValue=""
                  className="mt-1 w-full cursor-pointer rounded-xl border border-ink/10 bg-cream px-3.5 py-2.5 text-sm text-ink outline-none focus:border-forest/40"
                >
                  <option value="">None — top level</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name} ({category.pillar})
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-[10px] leading-relaxed text-ink-soft/50">
                Choosing a parent makes this a subcategory and inherits the parent&apos;s pillar.
              </p>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3 text-sm font-black text-cream transition-colors hover:bg-forest-deep"
              >
                <Plus className="h-4 w-4" /> Create category
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-ink p-5 text-cream">
            <p className="font-display text-lg font-semibold">Category health</p>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-cream/60">Total categories</dt>
                <dd className="font-bold">{categories.length}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-cream/60">Listings placed</dt>
                <dd className="font-bold">{placedListings}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-cream/60">Empty categories</dt>
                <dd className="font-bold">{emptyCount}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[10px] leading-relaxed text-cream/50">
              Empty categories can be deleted safely. Categories with ads keep their history — move
              or delete the ads first.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
