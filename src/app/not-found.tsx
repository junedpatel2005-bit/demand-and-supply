import Link from "next/link";
import { Compass, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-20 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-[1.75rem] border border-ink/5 bg-paper text-forest shadow-card">
        <SearchX className="h-9 w-9" />
      </span>
      <p className="mt-7 text-[11px] font-black uppercase tracking-[0.28em] text-forest">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
        The page you&apos;re looking for doesn&apos;t exist or may have been removed.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-cream transition-colors hover:bg-forest-deep"
        >
          <Compass className="h-4 w-4" /> Go home
        </Link>
        <Link
          href="/browse"
          className="rounded-full border border-ink/10 bg-paper px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-forest/30 hover:text-forest"
        >
          Browse ads
        </Link>
      </div>
    </div>
  );
}
