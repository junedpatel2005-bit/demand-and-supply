"use client";

import { usePathname, useRouter } from "next/navigation";

const options = [
  { value: "newest", label: "Newest first" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

export default function SortSelect({
  value,
  params,
}: {
  value: string;
  params: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(next: string) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val && key !== "sort") query.set(key, val);
    });
    if (next !== "newest") query.set("sort", next);
    const qs = query.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <label className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper py-1.5 pl-3.5 pr-1.5 text-sm shadow-card">
      <span className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wider text-ink-soft/60">
        Sort
      </span>
      <select
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        className="cursor-pointer rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-ink outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
