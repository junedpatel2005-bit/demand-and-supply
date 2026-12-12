import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Phone, MapPin, Inbox, Send } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Inquiries | My Palej",
};

export const dynamic = "force-dynamic";

export default async function InquiriesPage() {
  const user = await requireUser();

  const [received, sent] = await Promise.all([
    prisma.inquiry.findMany({
      where: { listing: { userId: user.id } },
      orderBy: { createdAt: "desc" },
      include: { listing: { select: { title: true, slug: true } } },
    }),
    prisma.inquiry.findMany({
      where: { senderId: user.id },
      orderBy: { createdAt: "desc" },
      include: { listing: { select: { title: true, slug: true } } },
    }),
  ]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <h1 className="flex items-center gap-2 text-3xl font-black text-zinc-900">
          <MessageSquare className="h-7 w-7 text-blue-600" /> Inquiries
        </h1>
        <p className="mt-1 text-zinc-500">Messages sent to your ads, and inquiries you have sent.</p>
      </div>

      <section className="mb-12">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-zinc-800">
          <Inbox className="h-5 w-5 text-blue-600" /> Received
          <span className="text-sm font-normal text-zinc-400">({received.length})</span>
        </h2>

        {received.length > 0 ? (
          <div className="flex flex-col gap-4">
            {received.map((inquiry) => (
              <article key={inquiry.id} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-zinc-800">{inquiry.senderName}</p>
                    <p className="text-sm text-zinc-500">+91 {inquiry.senderPhone}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                    {inquiry.status}
                  </span>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-zinc-600">{inquiry.message}</p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                  <Link
                    href={`/listing/${inquiry.listing.slug}`}
                    className="text-sm font-bold text-blue-600 hover:underline"
                  >
                    {inquiry.listing.title}
                  </Link>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:+91${inquiry.senderPhone}`}
                      className="flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-700"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    <a
                      href={`https://wa.me/91${inquiry.senderPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-full bg-green-500 px-4 py-2 text-xs font-bold text-white hover:bg-green-600"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
            <Inbox className="mx-auto mb-3 h-10 w-10 text-zinc-300" />
            <p className="font-bold text-zinc-700">No inquiries yet</p>
            <p className="mt-1 text-sm text-zinc-500">
              When someone contacts you about an ad, it will show up here.
            </p>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-zinc-800">
          <Send className="h-5 w-5 text-indigo-600" /> Sent
          <span className="text-sm font-normal text-zinc-400">({sent.length})</span>
        </h2>

        {sent.length > 0 ? (
          <div className="flex flex-col gap-4">
            {sent.map((inquiry) => (
              <article key={inquiry.id} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/listing/${inquiry.listing.slug}`}
                    className="font-bold text-zinc-800 hover:text-blue-600"
                  >
                    {inquiry.listing.title}
                  </Link>
                  <span className="text-xs text-zinc-400">
                    {inquiry.createdAt.toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-600">{inquiry.message}</p>
                <p className="mt-3 flex items-center gap-1 text-xs text-zinc-400">
                  <MapPin className="h-3 w-3" /> Sent from Palej
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
            <Send className="mx-auto mb-3 h-10 w-10 text-zinc-300" />
            <p className="font-bold text-zinc-700">No sent inquiries</p>
            <p className="mt-1 text-sm text-zinc-500">
              Find something on the{" "}
              <Link href="/browse" className="font-bold text-blue-600 hover:underline">
                marketplace
              </Link>{" "}
              and send the seller a message.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
