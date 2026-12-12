import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import { MapPin, Phone, MessageCircle, Tag, Calendar, ShieldCheck, Eye, Send } from "lucide-react";
import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import { createInquiry } from "@/lib/actions";

export const dynamic = "force-dynamic";

const fieldClass =
  "rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

export default async function ListingDetailPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ inquiry?: string; reason?: string }>;
}) {
  const { slug } = await props.params;
  const { inquiry, reason } = await props.searchParams;

  const listing = await prisma.listing.findUnique({
    where: { slug },
    include: {
      images: true,
      category: true,
      user: {
        select: {
          id: true,
          name: true,
          businessName: true,
          isVerified: true,
        },
      },
    },
  });

  if (!listing) {
    notFound();
  }

  const sessionUser = await getSessionUser();

  await prisma.listing.update({
    where: { id: listing.id },
    data: { views: { increment: 1 } },
  });

  const whatsappUrl = `https://wa.me/91${listing.contactPhone}?text=${encodeURIComponent(
    `Hi, I am interested in your listing: ${listing.title} on My Palej.`,
  )}`;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Images & Description */}
        <div className="lg:col-span-2">
          {/* Image Gallery */}
          <div className="mb-8 overflow-hidden rounded-3xl bg-zinc-200">
            {listing.images.length > 0 ? (
              <div className="relative aspect-video w-full">
                <Image
                  src={listing.images[0].url}
                  alt={listing.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            ) : (
              <div className="flex aspect-video w-full items-center justify-center text-zinc-400">
                <Tag className="h-20 w-20" />
              </div>
            )}
          </div>

          {inquiry === "sent" && (
            <p className="mb-6 rounded-2xl bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-700">
              Your inquiry was sent. The seller can now call or message you back.
            </p>
          )}
          {inquiry === "error" && (
            <p className="mb-6 rounded-2xl bg-red-50 px-5 py-4 text-sm font-semibold text-red-600">
              {reason || "Could not send your inquiry. Please try again."}
            </p>
          )}

          {/* Details Section */}
          <div className="rounded-3xl bg-white p-6 shadow-sm md:p-10">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className={`rounded-full px-4 py-1 text-sm font-bold text-white ${listing.side === "DEMAND" ? "bg-orange-500" : "bg-green-500"}`}>
                {listing.side === "DEMAND" ? "WANTED / DEMAND" : "FOR SALE / SUPPLY"}
              </span>
              <span className="rounded-full bg-blue-100 px-4 py-1 text-sm font-bold text-blue-600 uppercase">
                {listing.category.name}
              </span>
              {listing.isOffer && (
                <span className="rounded-full bg-red-500 px-4 py-1 text-sm font-bold text-white uppercase">
                  SPECIAL OFFER
                </span>
              )}
            </div>

            <h1 className="mb-4 text-3xl font-extrabold text-zinc-900 md:text-4xl">{listing.title}</h1>

            <div className="mb-8 flex flex-wrap items-center gap-6 text-zinc-500">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-500" />
                <span className="font-medium">{listing.locality}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Posted on {listing.createdAt.toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{listing.views + 1} views</span>
              </div>
            </div>

            <hr className="mb-8 border-zinc-100" />

            <h2 className="mb-4 text-xl font-bold text-zinc-800">Description</h2>
            <div className="whitespace-pre-wrap text-lg leading-relaxed text-zinc-600">
              {listing.description}
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
               <div className="rounded-2xl bg-zinc-50 p-4">
                  <div className="text-xs font-bold uppercase text-zinc-400">Condition</div>
                  <div className="mt-1 font-bold text-zinc-700">{listing.condition}</div>
               </div>
               <div className="rounded-2xl bg-zinc-50 p-4">
                  <div className="text-xs font-bold uppercase text-zinc-400">Frequency</div>
                  <div className="mt-1 font-bold text-zinc-700">{listing.frequency}</div>
               </div>
               {listing.skillLevel !== "NA" && (
                 <div className="rounded-2xl bg-zinc-50 p-4">
                    <div className="text-xs font-bold uppercase text-zinc-400">Skill Level</div>
                    <div className="mt-1 font-bold text-zinc-700">{listing.skillLevel}</div>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Right Column: Actions & Seller Info */}
        <div className="flex flex-col gap-6">
          {/* Price Card */}
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <div className="mb-2 text-sm font-bold uppercase text-zinc-400">Price / Rate</div>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-4xl font-black text-blue-600">
                {listing.price !== null ? `₹${listing.price.toLocaleString()}` : "Quote Requested"}
              </span>
              {listing.priceUnit && (
                <span className="text-zinc-500 font-medium">/ {listing.priceUnit}</span>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={`tel:+91${listing.contactPhone}`}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-4 text-lg font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
              >
                <Phone className="h-5 w-5" /> Call Seller
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-500 py-4 text-lg font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
              >
                <MessageCircle className="h-5 w-5" /> WhatsApp
              </a>
            </div>
          </div>

          {/* Seller Card */}
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-black text-blue-600">
                {listing.user.name.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-bold text-zinc-400">Listed By</div>
                <div className="text-xl font-bold text-zinc-800">{listing.user.businessName || listing.user.name}</div>
                {listing.user.isVerified && (
                  <div className="mt-1 flex items-center gap-1 text-xs font-bold text-green-600">
                    <ShieldCheck className="h-3 w-3" /> VERIFIED SELLER
                  </div>
                )}
              </div>
            </div>
            <Link
              href={`/profile/${listing.userId}`}
              className="block w-full rounded-2xl border-2 border-zinc-100 py-3 text-center font-bold text-zinc-600 hover:bg-zinc-50"
            >
              View Shop / Profile
            </Link>
          </div>

          {/* Inquiry Card */}
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h3 className="mb-1 flex items-center gap-2 text-lg font-bold text-zinc-800">
              <Send className="h-4 w-4 text-blue-600" /> Send an Inquiry
            </h3>
            <p className="mb-4 text-xs text-zinc-500">
              Don&apos;t want to call? Leave your details and the seller will reach out.
            </p>
            <form action={createInquiry} className="flex flex-col gap-3">
              <input type="hidden" name="listingId" value={listing.id} />
              <input
                name="senderName"
                required
                minLength={2}
                defaultValue={sessionUser?.name ?? ""}
                placeholder="Your name"
                className={fieldClass}
              />
              <div className="flex">
                <span className="flex items-center rounded-l-xl border border-r-0 border-zinc-200 bg-zinc-100 px-3 text-sm font-bold text-zinc-500">
                  +91
                </span>
                <input
                  name="senderPhone"
                  required
                  maxLength={10}
                  inputMode="numeric"
                  defaultValue={sessionUser?.phone ?? ""}
                  placeholder="98XXXXXXXX"
                  className={`w-full rounded-r-xl ${fieldClass}`}
                />
              </div>
              <textarea
                name="message"
                required
                minLength={5}
                rows={3}
                placeholder="Is this still available?"
                className={fieldClass}
              ></textarea>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 py-3 font-bold text-white transition-colors hover:bg-blue-700"
              >
                Send Inquiry
              </button>
            </form>
          </div>

          {/* Safety Tips */}
          <div className="rounded-3xl bg-blue-50 p-8">
             <h3 className="mb-4 font-bold text-blue-900">Palej Safety Tips</h3>
             <ul className="flex flex-col gap-3 text-sm text-blue-800/80">
                <li className="flex gap-2">
                  <div className="mt-1 h-1 w-1 shrink-0 rounded-full bg-blue-400"></div>
                  Meet the seller in a public place in Palej.
                </li>
                <li className="flex gap-2">
                  <div className="mt-1 h-1 w-1 shrink-0 rounded-full bg-blue-400"></div>
                  Check the item or service details before paying.
                </li>
                <li className="flex gap-2">
                  <div className="mt-1 h-1 w-1 shrink-0 rounded-full bg-blue-400"></div>
                  Do not pay in advance via online transfer unless verified.
                </li>
             </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
