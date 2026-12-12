const styles: Record<string, string> = {
  ACTIVE: "border-forest/20 bg-sage text-forest",
  PAUSED: "border-saffron/40 bg-saffron-soft text-rust",
  FULFILLED: "border-ink/10 bg-ink/5 text-ink-soft",
  REJECTED: "border-rust/20 bg-rust-soft text-rust",
  NEW: "border-saffron/40 bg-saffron-soft text-rust",
  CONTACTED: "border-forest/20 bg-sage text-forest",
  CLOSED: "border-ink/10 bg-ink/5 text-ink-soft",
};

export default function StatusBadge({ status }: { status: string }) {
  const label = status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
        styles[status] ?? styles.CLOSED
      }`}
    >
      {label}
    </span>
  );
}
