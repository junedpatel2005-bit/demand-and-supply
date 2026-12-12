"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Plus, MessageSquare, User } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/browse", label: "Browse", icon: Search },
  { href: "/inquiries", label: "Chats", icon: MessageSquare },
  { href: "/profile", label: "Account", icon: User },
];

export default function MobileNavbar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav className="fixed inset-x-3 bottom-3 z-50 md:hidden">
      <div className="grid grid-cols-5 items-end rounded-3xl border border-ink/10 bg-paper/95 px-2 pb-2 pt-1 shadow-lift backdrop-blur-xl">
        {items.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-2xl py-2 transition-colors ${
                active ? "text-forest" : "text-ink-soft/70"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </Link>
          );
        })}

        <Link href="/post-ad" className="flex flex-col items-center gap-1 pb-1">
          <span
            className={`grid h-12 w-12 -translate-y-3 place-items-center rounded-2xl text-cream shadow-lift transition-transform active:scale-95 ${
              isActive("/post-ad")
                ? "bg-forest ring-4 ring-forest/20"
                : "bg-ink hover:bg-forest"
            }`}
          >
            <Plus className="h-6 w-6" />
          </span>
          <span className="-mt-1 text-[10px] font-bold text-forest">Post</span>
        </Link>

        {items.slice(2).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-2xl py-2 transition-colors ${
                active ? "text-forest" : "text-ink-soft/70"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
