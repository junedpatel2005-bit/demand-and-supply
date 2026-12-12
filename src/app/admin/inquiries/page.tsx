import Link from "next/link";
import type { Prisma } from "@prisma/client";
import {
  Archive,
  CheckCheck,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import ConfirmButton from "@/components/admin/ConfirmButton";
import StatusBadge from "@/components/admin/StatusBadge";
import { deleteInquiry, setInquiryStatus } from "@/lib/admin-actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const statusTabs = ["NEW", "CONTACTED", "CLOSED"] as const;

const actionButton =
  "grid h-8 w-8 place-items-center rounded-lg border border-ink/10 bg-cream text-ink-soft transition-colors";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = statusTabs.includes(params.status as (typeof statusTabs)[number])
    ? (params.status as (typeof statusTabs)[number])
    : undefined;

  const baseWhere: Prisma.InquiryWhereInput = q
    ? {
        OR: [
          { senderName: { contains: q, mode: "insensitive" } },
          { senderPhone: { contains: q } },
          { message: { contains: q, mode: "insensitive" } },
          { listing: { title: { contains: q, mode: "insensitive" } } },
        ],
      }
    : {};

  const [groups, inquiries] = await Promise.all([
    prisma.inquiry.groupBy({ by: ["status"], where: baseWhere, _count: { _all: true } }),
    prisma.inquiry.findMany({
      where: status ? { ...baseWhere, status } : baseWhere,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        listing: { select: { title: true, slug: true } },
        sender: { select: { name: true, phone: true } },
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
    return qs ? `/admin/inquiries?${qs}` : "/admin/inquiries";
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest">Conversations</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Inquiries</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {total} total · {statusCount("NEW")} new · {statusCount("CONTACTED")} in progress
          </p>
        </div>
        <form
          action="/admin/inquiries"
          method="get"
          className="flex w-full max-w-sm items-center gap-2 rounded-full border border-ink/10 bg-paper py-1.5 pl-4 pr-1.5 shadow-card"
        >
          <Search className="h-4 w-4 shrink-0 text-ink-soft/50" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search sender, phone, message, listing…"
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
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-cream/70 text-[10px] font-black uppercase tracking-[0.12em] text-ink-soft/50">
              <tr>
                <th className="px-5 py-3">From</th>
                <th className="px-3 py-3">About listing</th>
                <th className="px-3 py-3">Message</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Received</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {inquiries.map((inquiry) => (
                <tr
                  key={inquiry.id}
                  className={`align-middle hover:bg-cream/40 ${
                    inquiry.status === "NEW" ? "bg-saffron-soft/20" : ""
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <p className="flex items-center gap-2 text-xs font-bold text-ink">
                      {inquiry.senderName}
                      {inquiry.sender && (
                        <span className="rounded-full bg-sage px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-forest">
                          Member
                        </span>
                      )}
                    </p>
                    <a
                      href={`tel:${inquiry.senderPhone}`}
                      className="text-[11px] text-ink-soft/60 hover:text-forest"
                    >
                      {inquiry.senderPhone}
                    </a>
                  </td>
                  <td className="px-3 py-3.5">
                    <Link
                      href={`/listing/${inquiry.listing.slug}`}
                      className="flex max-w-[190px] items-center gap-1 truncate text-xs font-bold text-forest hover:underline"
                    >
                      <span className="truncate">{inquiry.listing.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </Link>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="max-w-[260px] text-xs leading-relaxed text-ink-soft line-clamp-2">
                      “{inquiry.message}”
                    </p>
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusBadge status={inquiry.status} />
                  </td>
                  <td className="px-3 py-3.5 text-[11px] font-semibold text-ink-soft/60">
                    {formatDate(inquiry.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      {inquiry.status !== "NEW" && (
                        <form action={setInquiryStatus} className="inline-flex">
                          <input type="hidden" name="id" value={inquiry.id} />
                          <input type="hidden" name="status" value="NEW" />
                          <button
                            type="submit"
                            title="Mark as new / reopen"
                            className={`${actionButton} hover:border-saffron/50 hover:text-rust`}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      {inquiry.status === "NEW" && (
                        <form action={setInquiryStatus} className="inline-flex">
                          <input type="hidden" name="id" value={inquiry.id} />
                          <input type="hidden" name="status" value="CONTACTED" />
                          <button
                            type="submit"
                            title="Mark contacted"
                            className={`${actionButton} hover:border-forest/30 hover:text-forest`}
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      {inquiry.status !== "CLOSED" && (
                        <form action={setInquiryStatus} className="inline-flex">
                          <input type="hidden" name="id" value={inquiry.id} />
                          <input type="hidden" name="status" value="CLOSED" />
                          <button
                            type="submit"
                            title="Close inquiry"
                            className={`${actionButton} hover:border-ink/30 hover:text-ink`}
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}
                      <form action={deleteInquiry} className="inline-flex">
                        <input type="hidden" name="id" value={inquiry.id} />
                        <ConfirmButton
                          message={`Delete the inquiry from ${inquiry.senderName}?`}
                          title="Delete inquiry"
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
        {inquiries.length === 0 && (
          <div className="px-6 py-16 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-ink-soft/30" />
            <p className="mt-3 font-display text-lg font-semibold text-ink">No inquiries found</p>
            <p className="mt-1 text-sm text-ink-soft">
              {q ? `Nothing matches “${q}”.` : "Conversations will appear here."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
