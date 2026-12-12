import Link from "next/link";
import { MapPin, Store, ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-24 rounded-t-[2.5rem] bg-ink text-cream/70">
      <div className="mx-auto max-w-7xl px-6 pb-28 pt-14 md:pb-14 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2 lg:max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cream text-ink">
                <Store className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-semibold text-cream">My Palej</span>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-cream/60">
              The demand &amp; supply marketplace built only for Palej. Buy and sell goods, hire
              local services, find jobs and stay in the loop — free, for everyone.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-cream/15 px-4 py-2 text-xs font-semibold text-cream/70">
              <MapPin className="h-3.5 w-3.5 text-saffron" />
              Station Road, Palej, Bharuch — 392220
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-cream/40">
              Marketplace
            </h4>
            <ul className="mt-5 flex flex-col gap-3 text-sm font-medium">
              {[
                { href: "/browse", label: "All listings" },
                { href: "/browse?side=DEMAND", label: "Demand board" },
                { href: "/browse?side=SUPPLY", label: "Sell & offer" },
                { href: "/browse?condition=EXCHANGE", label: "Exchange market" },
                { href: "/post-ad", label: "Post a free ad" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-saffron">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-cream/40">
              Community
            </h4>
            <ul className="mt-5 flex flex-col gap-3 text-sm font-medium">
              {[
                { href: "/profile", label: "My account" },
                { href: "/inquiries", label: "My inquiries" },
                { href: "/login", label: "Login" },
                { href: "/register", label: "Create account" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-saffron">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-saffron"
                >
                  Support on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/40 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} My Palej. Built for the Palej community.</p>
          <p className="flex items-center gap-1.5">
            Goods <span className="text-saffron">·</span> Services
            <span className="text-saffron">·</span> Jobs
            <span className="text-saffron">·</span> Info
          </p>
        </div>
      </div>
    </footer>
  );
}
