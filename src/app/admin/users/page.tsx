import type { Prisma, Role } from "@prisma/client";
import {
  MessageSquare,
  Package,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { setUserRole, toggleUserVerified } from "@/lib/admin-actions";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

const actionButton =
  "grid h-8 w-8 place-items-center rounded-lg border border-ink/10 bg-cream text-ink-soft transition-colors";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; verified?: string }>;
}) {
  const viewer = await requireAdmin();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const role = params.role === "ADMIN" || params.role === "USER" ? params.role : undefined;
  const verifiedOnly = params.verified === "1";

  const baseWhere: Prisma.UserWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { phone: { contains: q } },
          { email: { contains: q, mode: "insensitive" } },
          { businessName: { contains: q, mode: "insensitive" } },
          { locality: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [roleGroups, verifiedCount, users] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
    prisma.user.count({ where: { ...baseWhere, isVerified: true } }),
    prisma.user.findMany({
      where: {
        ...baseWhere,
        ...(role ? { role: role as Role } : {}),
        ...(verifiedOnly ? { isVerified: true } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { listings: true, inquiries: true } } },
    }),
  ]);

  const roleCount = (tab: string) =>
    roleGroups.find((group) => group.role === tab)?._count._all ?? 0;
  const total = roleGroups.reduce((sum, group) => sum + group._count._all, 0);

  function filterHref(next: { role?: string; verified?: boolean }) {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (next.role) query.set("role", next.role);
    if (next.verified) query.set("verified", "1");
    const qs = query.toString();
    return qs ? `/admin/users?${qs}` : "/admin/users";
  }

  const activeTab = verifiedOnly ? "verified" : role ?? "all";

  const tabs = [
    { key: "all", label: "All", count: total, href: filterHref({}) },
    { key: "USER", label: "Members", count: roleCount("USER"), href: filterHref({ role: "USER" }) },
    { key: "ADMIN", label: "Admins", count: roleCount("ADMIN"), href: filterHref({ role: "ADMIN" }) },
    { key: "verified", label: "Verified", count: verifiedCount, href: filterHref({ verified: true }) },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest">Community</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Users</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {users.length} shown · {total} neighbours · {roleCount("ADMIN")} admins
          </p>
        </div>
        <form
          action="/admin/users"
          method="get"
          className="flex w-full max-w-sm items-center gap-2 rounded-full border border-ink/10 bg-paper py-1.5 pl-4 pr-1.5 shadow-card"
        >
          <Search className="h-4 w-4 shrink-0 text-ink-soft/50" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name, phone, email, business…"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft/40"
          />
          {role && <input type="hidden" name="role" value={role} />}
          {verifiedOnly && <input type="hidden" name="verified" value="1" />}
          <button
            type="submit"
            className="shrink-0 rounded-full bg-forest px-4 py-1.5 text-xs font-bold text-cream hover:bg-forest-deep"
          >
            Search
          </button>
        </form>
      </header>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              activeTab === tab.key
                ? "border-ink bg-ink text-cream"
                : "border-ink/10 bg-paper text-ink-soft hover:border-forest/30 hover:text-forest"
            }`}
          >
            {tab.label} <span className="ml-1 opacity-60">{tab.count}</span>
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-cream/70 text-[10px] font-black uppercase tracking-[0.12em] text-ink-soft/50">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Locality</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Verified</th>
                <th className="px-3 py-3">Activity</th>
                <th className="px-3 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {users.map((user) => {
                const isSelf = user.id === viewer.id;
                return (
                  <tr key={user.id} className="align-middle hover:bg-cream/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-xs font-black text-cream">
                          {user.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                            <span className="max-w-[170px] truncate">{user.name}</span>
                            {isSelf && (
                              <span className="rounded-full bg-saffron-soft px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-rust">
                                You
                              </span>
                            )}
                          </p>
                          <p className="max-w-[200px] truncate text-[11px] text-ink-soft/60">
                            {user.businessName ?? "Individual"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <a
                        href={`tel:${user.phone}`}
                        className="block text-[11px] font-semibold text-ink-soft hover:text-forest"
                      >
                        {user.phone}
                      </a>
                      {user.email && (
                        <p className="max-w-[150px] truncate text-[10px] text-ink-soft/50">
                          {user.email}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-[11px] font-semibold text-ink-soft">
                      {user.locality ?? "—"}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
                          user.role === "ADMIN"
                            ? "bg-saffron-soft text-rust"
                            : "bg-cream text-ink-soft/70"
                        }`}
                      >
                        {user.role === "ADMIN" ? (
                          <Shield className="h-2.5 w-2.5" />
                        ) : (
                          <UserRound className="h-2.5 w-2.5" />
                        )}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      {user.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-forest">
                          <ShieldCheck className="h-3.5 w-3.5" /> Yes
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-ink-soft/40">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-3 text-[11px] font-semibold text-ink-soft">
                        <span className="inline-flex items-center gap-1">
                          <Package className="h-3 w-3 text-ink-soft/40" /> {user._count.listings}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3 text-ink-soft/40" /> {user._count.inquiries}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[11px] font-semibold text-ink-soft/60">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <form action={toggleUserVerified} className="inline-flex">
                          <input type="hidden" name="id" value={user.id} />
                          <input type="hidden" name="verified" value={user.isVerified ? "0" : "1"} />
                          <button
                            type="submit"
                            title={user.isVerified ? "Remove verification" : "Verify user"}
                            className={`${actionButton} ${
                              user.isVerified
                                ? "border-forest/20 bg-sage text-forest"
                                : "hover:border-forest/30 hover:text-forest"
                            }`}
                          >
                            {user.isVerified ? (
                              <ShieldOff className="h-3.5 w-3.5" />
                            ) : (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </form>
                        {!isSelf && (
                          <form action={setUserRole} className="inline-flex">
                            <input type="hidden" name="id" value={user.id} />
                            <input
                              type="hidden"
                              name="role"
                              value={user.role === "ADMIN" ? "USER" : "ADMIN"}
                            />
                            <button
                              type="submit"
                              title={
                                user.role === "ADMIN" ? "Remove admin access" : "Make administrator"
                              }
                              className={`${actionButton} hover:border-saffron/50 hover:text-rust`}
                            >
                              {user.role === "ADMIN" ? (
                                <UserRound className="h-3.5 w-3.5" />
                              ) : (
                                <Shield className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <div className="px-6 py-16 text-center">
            <Users className="mx-auto h-8 w-8 text-ink-soft/30" />
            <p className="mt-3 font-display text-lg font-semibold text-ink">No users found</p>
            <p className="mt-1 text-sm text-ink-soft">
              {q ? `Nothing matches “${q}”.` : "Try a different filter."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
