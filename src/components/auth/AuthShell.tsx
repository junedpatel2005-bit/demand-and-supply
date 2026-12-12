import type { ReactNode } from "react";
import Link from "next/link";
import { Check, MapPin, Store } from "lucide-react";

const features = [
  "Buy and sell with neighbours around Palej",
  "Hire local services and skilled workers",
  "Find jobs, rentals and town information",
];

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid overflow-hidden rounded-[2rem] border border-ink/5 bg-paper shadow-lift lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest-deep p-10 text-cream lg:flex">
          <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-saffron/10 blur-3xl" />
          <span className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-forest/60 blur-3xl" />
          <span className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle_at_1px_1px,var(--color-cream)_1px,transparent_0)] [background-size:22px_22px]" />

          <Link href="/" className="relative flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-saffron text-forest-deep">
              <Store className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold">My Palej</span>
          </Link>

          <div className="relative">
            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-saffron">
              {eyebrow}
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight">
              Everything Palej needs, in one local market.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
              A free demand &amp; supply board for our town — no middlemen, no delivery apps, just
              neighbours.
            </p>
            <ul className="mt-8 space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-cream/75">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-saffron/15 text-saffron">
                    <Check className="h-3 w-3" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex items-center gap-2 rounded-2xl border border-cream/10 bg-cream/5 px-4 py-3 text-xs font-semibold text-cream/60">
            <MapPin className="h-4 w-4 text-saffron" />
            Station Road, Palej, Bharuch — 392220
          </div>
        </aside>

        <div className="p-7 sm:p-10 lg:p-12">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-cream">
              <Store className="h-4 w-4" />
            </span>
            <span className="font-display text-xl font-semibold text-ink">My Palej</span>
          </Link>

          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest">{eyebrow}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{title}</h1>
          <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>

          {children}

          <div className="mt-6">{footer}</div>
        </div>
      </div>
    </div>
  );
}
