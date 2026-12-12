"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  Package,
  Users,
  type LucideIcon,
} from "lucide-react";

type Counts = {
  listings: number;
  inquiries: number;
  users: number;
  categories: number;
};

type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
};

export default function AdminNav({
  counts,
  variant = "desktop",
}: {
  counts: Counts;
  variant?: "desktop" | "mobile";
}) {
  const pathname = usePathname();

  const items: Item[] = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/listings", label: "Listings", icon: Package, count: counts.listings },
    { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare, count: counts.inquiries },
    { href: "/admin/users", label: "Users", icon: Users, count: counts.users },
    { href: "/admin/categories", label: "Categories", icon: FolderTree, count: counts.categories },
  ];

  function isActive(href: string) {
    return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  }

  if (variant === "mobile") {
    return (
      <nav className="no-scrollbar flex gap-1.5 overflow-x-auto" aria-label="Admin sections">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? "border-forest bg-forest text-cream"
                  : "border-ink/10 bg-paper text-ink-soft"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
              {item.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 text-[10px] font-black ${
                    active ? "bg-cream/20 text-cream" : "bg-cream text-ink-soft/70"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-1" aria-label="Admin sections">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-cream/10 text-saffron"
                : "text-cream/60 hover:bg-cream/5 hover:text-cream"
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? "text-saffron" : "text-cream/40"}`} />
            <span className="flex-1">{item.label}</span>
            {item.count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                  active ? "bg-saffron text-forest-deep" : "bg-cream/10 text-cream/60"
                }`}
              >
                {item.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
