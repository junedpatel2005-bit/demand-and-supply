import {
  Search,
  Plus,
  MapPin,
  Store,
  LogIn,
  Wrench,
  Briefcase,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { getSessionUser } from "@/lib/session";

const navLinks = [
  { href: "/browse", label: "Browse" },
  { href: "/browse?pillar=SERVICE", label: "Services" },
  { href: "/browse?pillar=JOB", label: "Jobs" },
  { href: "/browse?pillar=INFO", label: "Info" },
];

export default async function Header() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-cream/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-5 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-cream shadow-card transition-transform group-hover:-rotate-6">
            <Store className="h-4.5 w-4.5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink">
              My Palej
            </span>
            <span className="mt-0.5 hidden text-[10px] font-bold uppercase tracking-[0.22em] text-forest sm:block">
              Local Market
            </span>
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-sage hover:text-forest"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form action="/browse" method="GET" className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/60" />
          <input
            type="text"
            name="q"
            placeholder="Search goods, services, jobs in Palej…"
            className="h-10 w-full rounded-full border border-ink/10 bg-paper pl-11 pr-16 text-sm text-ink shadow-card outline-none transition-all placeholder:text-ink-soft/50 focus:border-forest/40 focus:ring-4 focus:ring-forest/10"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-ink/10 bg-cream px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-soft/60 lg:block">
            Enter
          </kbd>
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft xl:flex">
            <MapPin className="h-3.5 w-3.5 text-rust" />
            Palej, Bharuch
          </div>

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              title="Admin console"
              className="hidden h-9 w-9 place-items-center rounded-full border border-saffron/40 bg-saffron-soft text-rust transition-colors hover:bg-saffron/40 sm:grid"
            >
              <ShieldCheck className="h-4 w-4" />
            </Link>
          )}

          <Link
            href="/post-ad"
            className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-cream transition-all hover:bg-forest hover:shadow-card active:scale-95 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Post Ad
          </Link>

          <Link
            href={user ? "/profile" : "/login"}
            className="group flex items-center gap-2"
            title={user ? user.name : "Login"}
          >
            {user ? (
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-deep text-sm font-black text-cream ring-2 ring-paper transition-transform group-hover:scale-105">
                {user.name.charAt(0).toUpperCase()}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-3 py-2 text-sm font-semibold text-ink-soft transition-colors hover:border-forest/30 hover:text-forest">
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Login</span>
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="border-t border-ink/5 bg-paper/60 lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-2 no-scrollbar">
          {[
            { href: "/browse", label: "All ads", icon: Sparkles },
            { href: "/browse?pillar=GOODS", label: "Goods", icon: Store },
            { href: "/browse?pillar=SERVICE", label: "Services", icon: Wrench },
            { href: "/browse?pillar=JOB", label: "Jobs", icon: Briefcase },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-forest"
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
