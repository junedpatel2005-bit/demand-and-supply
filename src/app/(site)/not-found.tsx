import Link from "next/link";
import { Compass, MapPin, SearchX } from "lucide-react";

export default function SiteNotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:py-28">
      <div className="relative">
        <span className="absolute -inset-6 rounded-full bg-sage blur-2xl" />
        <span className="relative grid h-24 w-24 place-items-center rounded-[2rem] border border-ink/5 bg-paper text-forest shadow-card">
          <SearchX className="h-10 w-10" />
        </span>
      </div>

      <p className="mt-8 text-[11px] font-black uppercase tracking-[0.28em] text-forest">
        404 · not in Palej
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
        This shop doesn&apos;t exist
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        The page you&apos;re looking for was moved, removed or never existed. The rest of the
        marketplace is right where you left it.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-cream transition-colors hover:bg-forest-deep"
        >
          <Compass className="h-4 w-4" /> Go home
        </Link>
        <Link
          href="/browse"
          className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-forest/30 hover:text-forest"
        >
          Browse listings
        </Link>
        <Link
          href="/post-ad"
          className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-saffron/50 hover:text-rust"
        >
          Post an ad
        </Link>
      </div>

      <p className="mt-12 flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft/40">
        <MapPin className="h-3.5 w-3.5 text-rust/60" /> Station Road, Palej, Bharuch
      </p>
    </div>
  );
}
