import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowUpRight, Tag, Sparkles } from "lucide-react";

export type ListingCardData = {
  slug: string;
  title: string;
  price: number | null;
  priceUnit: string | null;
  locality: string;
  condition: string;
  side: string;
  isOffer: boolean;
  isNewArrival?: boolean;
  images: { url: string; alt: string | null }[];
  category: { name: string };
};

export default function ListingCard({ listing }: { listing: ListingCardData }) {
  return (
    <Link
      href={`/listing/${listing.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sage">
        {listing.images[0] ? (
          <Image
            src={listing.images[0].url}
            alt={listing.images[0].alt || listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-forest/30">
            <Tag className="h-12 w-12" />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink/50 to-transparent opacity-80" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-cream ${
              listing.side === "DEMAND" ? "bg-rust" : "bg-forest"
            }`}
          >
            {listing.side === "DEMAND" ? "Wanted" : "Offering"}
          </span>
          {listing.isOffer && (
            <span className="rounded-full bg-saffron px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-ink">
              Offer
            </span>
          )}
          {listing.isNewArrival && (
            <span className="flex items-center gap-1 rounded-full bg-cream/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-forest">
              <Sparkles className="h-2.5 w-2.5" /> New
            </span>
          )}
        </div>

        <span className="absolute bottom-3 left-3 rounded-full bg-cream/95 px-3 py-1.5 text-sm font-black text-ink shadow-card backdrop-blur">
          {listing.price !== null ? `₹${listing.price.toLocaleString()}` : "Ask for quote"}
          {listing.price !== null && listing.priceUnit ? (
            <span className="text-[10px] font-semibold text-ink-soft"> / {listing.priceUnit}</span>
          ) : null}
        </span>

        <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-cream/95 text-ink opacity-0 shadow-card transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
            {listing.category.name}
          </span>
          <span className="h-1 w-1 rounded-full bg-ink/20" />
          <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft/60">
            {listing.condition.replaceAll("_", " ")}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-forest">
          {listing.title}
        </h3>

        <div className="mt-auto flex items-center gap-1.5 border-t border-ink/5 pt-3 text-xs font-medium text-ink-soft/80">
          <MapPin className="h-3.5 w-3.5 text-rust/70" />
          <span className="line-clamp-1">{listing.locality}</span>
        </div>
      </div>
    </Link>
  );
}
