import Link from "next/link";
import { ArrowUpRight, LogOut, ShieldCheck } from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import { logout } from "@/lib/auth-actions";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();

  const [listingCount, newInquiries, userCount, categoryCount] = await Promise.all([
    prisma.listing.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.user.count(),
    prisma.category.count(),
  ]);

  const counts = {
    listings: listingCount,
    inquiries: newInquiries,
    users: userCount,
    categories: categoryCount,
  };

  const initials = admin.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-cream">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-forest-deep px-5 py-6 text-cream lg:flex">
          <Link href="/admin" className="flex items-center gap-3 px-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-saffron font-display text-xl font-bold text-forest-deep">
              P
            </span>
            <span>
              <span className="block font-display text-lg font-semibold leading-tight">
                My Palej
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cream/50">
                <ShieldCheck className="h-3 w-3 text-saffron" /> Admin console
              </span>
            </span>
          </Link>

          <div className="mt-10 flex-1">
            <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-cream/40">
              Manage
            </p>
            <AdminNav counts={counts} />
          </div>

          <div className="rounded-2xl border border-cream/10 bg-cream/5 p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-saffron font-display text-sm font-bold text-forest-deep">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{admin.name}</p>
                <p className="truncate text-[11px] text-cream/50">{admin.phone}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link
                href="/"
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-cream/10 px-2 py-2 text-[11px] font-bold text-cream transition-colors hover:bg-cream/20"
              >
                <ArrowUpRight className="h-3 w-3" /> Site
              </Link>
              <form action={logout} className="flex-1">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1 rounded-xl bg-saffron px-2 py-2 text-[11px] font-black text-forest-deep transition-colors hover:bg-saffron/90"
                >
                  <LogOut className="h-3 w-3" /> Sign out
                </button>
              </form>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/85 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-10 lg:py-4">
              <div className="flex items-center gap-2.5 lg:hidden">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest font-display text-base font-bold text-saffron">
                  P
                </span>
                <div>
                  <p className="font-display text-sm font-semibold leading-tight">Admin console</p>
                  <p className="text-[10px] text-ink-soft/60">My Palej</p>
                </div>
              </div>
              <p className="hidden items-center gap-2 text-sm text-ink-soft lg:flex">
                <ShieldCheck className="h-4 w-4 text-forest" />
                {admin.name} · signed in as administrator
              </p>
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-3.5 py-2 text-xs font-bold text-ink transition-colors hover:border-forest/30 hover:text-forest"
              >
                View site <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="px-4 pb-2 lg:hidden">
              <AdminNav counts={counts} variant="mobile" />
            </div>
          </header>

          <div className="flex-1 px-4 py-6 lg:px-10 lg:py-8">{children}</div>

          <footer className="border-t border-ink/5 px-4 py-4 text-[11px] text-ink-soft/50 lg:px-10">
            My Palej admin · every listing, neighbour and conversation in one place.
          </footer>
        </div>
      </div>
    </div>
  );
}
