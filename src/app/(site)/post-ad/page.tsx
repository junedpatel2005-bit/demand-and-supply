import Link from "next/link";
import { Plus } from "lucide-react";
import PostAdForm from "./PostAdForm";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Post a free ad | My Palej",
};

export default async function PostAdPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser();
  const { error } = await props.searchParams;

  const categories = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: {
      children: { orderBy: { sortOrder: "asc" } },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/40">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <span>/</span>
        <span className="text-forest">Post an ad</span>
      </div>

      <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.24em] text-forest">
            <Plus className="h-3.5 w-3.5" /> Free forever
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Post to all of Palej
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            A few details and your ad is live — buy, sell, hire or ask.
          </p>
        </div>
        <div className="rounded-2xl border border-ink/5 bg-paper px-4 py-3 text-right shadow-card">
          <p className="text-[10px] font-black uppercase tracking-wider text-ink-soft/50">
            Posting as
          </p>
          <p className="font-display text-lg font-semibold leading-tight text-ink">{user.name}</p>
          <p className="text-[11px] font-semibold text-forest">+91 {user.phone}</p>
        </div>
      </header>

      {error && (
        <div className="mt-5 rounded-2xl border border-rust/20 bg-rust-soft px-4 py-3 text-sm font-semibold text-rust">
          {error}
        </div>
      )}

      <div className="mt-7">
        <PostAdForm
          categories={categories}
          defaults={{
            name: user.name,
            locality: user.locality ?? "",
            phone: user.phone,
          }}
        />
      </div>
    </div>
  );
}
