"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import {
  ArrowRight,
  BadgePercent,
  Check,
  Clock,
  IndianRupee,
  MapPin,
  ShoppingBag,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import { createListing } from "@/lib/actions";

type CategoryNode = {
  id: string;
  name: string;
  children: { id: string; name: string }[];
};

const fieldClass =
  "w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/40 focus:border-forest/40 focus:bg-paper";

const labelClass = "text-[11px] font-bold uppercase tracking-wide text-ink-soft/60";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-4 text-sm font-black uppercase tracking-wide text-cream transition-all hover:bg-forest-deep active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? "Publishing your ad…" : "Publish free ad"}
      {!pending && <ArrowRight className="h-4 w-4" />}
    </button>
  );
}

export default function PostAdForm({
  categories,
  defaults,
}: {
  categories: CategoryNode[];
  defaults: { name: string; locality: string; phone: string };
}) {
  const [side, setSide] = useState<"SUPPLY" | "DEMAND">("SUPPLY");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(
    categories[0]?.children[0]?.id ?? categories[0]?.id ?? "",
  );
  const [condition, setCondition] = useState("NEW");
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState("");
  const [locality, setLocality] = useState(defaults.locality);
  const [isOffer, setIsOffer] = useState(false);

  const allOptions = categories.flatMap((category) => [category, ...category.children]);
  const selectedCategory = allOptions.find((category) => category.id === categoryId);
  const priceLabel =
    price !== "" ? `₹${Number(price).toLocaleString("en-IN")}` : "Ask for a quote";

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
      <form action={createListing} className="space-y-5">
        <section className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-black text-cream">
              1
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">The basics</h2>
              <p className="text-[11px] text-ink-soft/60">
                Posting as <span className="font-bold text-forest">{defaults.name}</span>
              </p>
            </div>
          </div>

          <div className="grid gap-5">
            <div>
              <span className={labelClass}>I am&hellip;</span>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <label
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    side === "SUPPLY"
                      ? "border-forest bg-sage shadow-card"
                      : "border-ink/10 bg-cream hover:border-forest/20"
                  }`}
                >
                  <input
                    type="radio"
                    name="side"
                    value="SUPPLY"
                    checked={side === "SUPPLY"}
                    onChange={() => setSide("SUPPLY")}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2 text-sm font-bold text-ink">
                    <Tag className="h-4 w-4 text-forest" /> Offering / selling
                    {side === "SUPPLY" && <Check className="ml-auto h-4 w-4 text-forest" />}
                  </span>
                  <span className="mt-1 block text-[11px] text-ink-soft/70">
                    I have something to sell, rent or offer
                  </span>
                </label>
                <label
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    side === "DEMAND"
                      ? "border-rust bg-rust-soft shadow-card"
                      : "border-ink/10 bg-cream hover:border-rust/20"
                  }`}
                >
                  <input
                    type="radio"
                    name="side"
                    value="DEMAND"
                    checked={side === "DEMAND"}
                    onChange={() => setSide("DEMAND")}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2 text-sm font-bold text-ink">
                    <ShoppingBag className="h-4 w-4 text-rust" /> Looking for
                    {side === "DEMAND" && <Check className="ml-auto h-4 w-4 text-rust" />}
                  </span>
                  <span className="mt-1 block text-[11px] text-ink-soft/70">
                    I need to buy, hire or find something
                  </span>
                </label>
              </div>
            </div>

            <label className="block">
              <span className={labelClass}>Ad title</span>
              <input
                name="title"
                required
                minLength={3}
                maxLength={80}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Second-hand fridge in good condition"
                className={`${fieldClass} mt-1.5`}
              />
              <span className="mt-1 block text-right text-[10px] font-semibold text-ink-soft/40">
                {title.length}/80
              </span>
            </label>

            <label className="block">
              <span className={labelClass}>Category</span>
              <select
                name="categoryId"
                required
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className={`${fieldClass} mt-1.5 cursor-pointer`}
              >
                {categories.map((root) => (
                  <optgroup key={root.id} label={root.name}>
                    {(root.children.length > 0 ? root.children : [root]).map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-black text-cream">
              2
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Item details</h2>
              <p className="text-[11px] text-ink-soft/60">The more detail, the faster it sells.</p>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Condition</span>
                <select
                  name="condition"
                  value={condition}
                  onChange={(event) => setCondition(event.target.value)}
                  className={`${fieldClass} mt-1.5 cursor-pointer`}
                >
                  <option value="NEW">New</option>
                  <option value="OLD">Old / used</option>
                  <option value="EXCHANGE">Exchange</option>
                  <option value="NA">Not applicable</option>
                </select>
              </label>
              <label className="block">
                <span className={labelClass}>Frequency</span>
                <select
                  name="frequency"
                  defaultValue="ONE_TIME"
                  className={`${fieldClass} mt-1.5 cursor-pointer`}
                >
                  <option value="ONE_TIME">One time</option>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>
                Skill level <span className="normal-case text-ink-soft/40">(services &amp; jobs)</span>
              </span>
              <select
                name="skillLevel"
                defaultValue="NA"
                className={`${fieldClass} mt-1.5 cursor-pointer`}
              >
                <option value="NA">Not applicable</option>
                <option value="SKILLED">Skilled</option>
                <option value="UNSKILLED">Unskilled</option>
              </select>
            </label>

            <label className="block">
              <span className={labelClass}>Description</span>
              <textarea
                name="description"
                required
                minLength={10}
                rows={5}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe what you're offering or looking for — size, age, timing, budget…"
                className={`${fieldClass} mt-1.5`}
              />
              <span className="mt-1 block text-right text-[10px] font-semibold text-ink-soft/40">
                {description.length} characters
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Price (₹)</span>
                <div className="relative mt-1.5">
                  <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/40" />
                  <input
                    name="price"
                    type="number"
                    min={0}
                    step={1}
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="Leave empty for a quote"
                    className={`${fieldClass} pl-9`}
                  />
                </div>
              </label>
              <label className="block">
                <span className={labelClass}>Price unit</span>
                <input
                  name="priceUnit"
                  value={priceUnit}
                  onChange={(event) => setPriceUnit(event.target.value)}
                  placeholder="piece, month, visit…"
                  className={`${fieldClass} mt-1.5`}
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-saffron/30 bg-saffron-soft/60 px-4 py-3">
              <input
                type="checkbox"
                name="isOffer"
                checked={isOffer}
                onChange={(event) => setIsOffer(event.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              <BadgePercent className="h-4 w-4 text-rust" />
              <span className="text-sm font-bold text-ink">
                Mark as a special offer
                <span className="block text-[11px] font-medium text-ink-soft/70">
                  Shows a saffron deal badge across the marketplace
                </span>
              </span>
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-black text-cream">
              3
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Locality &amp; contact</h2>
              <p className="text-[11px] text-ink-soft/60">Neighbours nearby see this first.</p>
            </div>
          </div>

          <div className="grid gap-5">
            <label className="block">
              <span className={labelClass}>Locality in Palej</span>
              <input
                name="locality"
                required
                value={locality}
                onChange={(event) => setLocality(event.target.value)}
                placeholder="e.g. Station Road, GIDC Phase 2"
                className={`${fieldClass} mt-1.5`}
              />
            </label>
            <label className="block">
              <span className={labelClass}>WhatsApp / phone number</span>
              <div className="mt-1.5 flex">
                <span className="flex items-center rounded-l-xl border border-r-0 border-ink/10 bg-cream px-4 text-sm font-bold text-ink-soft/60">
                  +91
                </span>
                <input
                  name="contactPhone"
                  required
                  maxLength={10}
                  inputMode="numeric"
                  defaultValue={defaults.phone}
                  placeholder="98XXXXXXXX"
                  className={`${fieldClass} rounded-l-none border-l-0`}
                />
              </div>
            </label>
          </div>
        </section>

        <div className="rounded-3xl border border-ink/5 bg-paper p-6 shadow-card sm:p-8">
          <SubmitButton />
          <p className="mt-3 text-center text-[11px] text-ink-soft/50">
            Free to post · visible to everyone in Palej · you can pause it anytime
          </p>
        </div>
      </form>

      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft/40">
            <Sparkles className="h-3 w-3 text-saffron" /> Live preview
          </p>
          <div className="overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card">
            <div className="relative aspect-[4/3] overflow-hidden bg-sage">
              <span className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-saffron/20 blur-2xl" />
              <span className="absolute -bottom-10 -right-6 h-36 w-36 rounded-full bg-forest/10 blur-2xl" />

              <div className="absolute inset-0 grid place-items-center">
                <span className="rounded-full border border-forest/10 bg-cream/80 px-4 py-2 font-display text-sm font-semibold text-forest backdrop-blur">
                  {selectedCategory?.name ?? "Your category"}
                </span>
              </div>

              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-cream ${
                    side === "DEMAND" ? "bg-rust" : "bg-forest"
                  }`}
                >
                  {side === "DEMAND" ? "Wanted" : "Offering"}
                </span>
                {isOffer && (
                  <span className="rounded-full bg-saffron px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-ink">
                    Offer
                  </span>
                )}
              </div>

              <span className="absolute bottom-3 left-3 rounded-full bg-cream/95 px-3 py-1.5 text-sm font-black text-ink shadow-card backdrop-blur">
                {priceLabel}
                {price !== "" && priceUnit && (
                  <span className="text-[10px] font-semibold text-ink-soft"> / {priceUnit}</span>
                )}
              </span>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
                {selectedCategory?.name ?? "Category"}
                <span className="h-1 w-1 rounded-full bg-ink/20" />
                <span className="font-semibold text-ink-soft/60">
                  {condition === "NA" ? "Any condition" : condition.toLowerCase()}
                </span>
              </div>
              <h3 className="mt-2 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink">
                {title || "Your ad title appears here"}
              </h3>
              <p className="mt-3 flex items-center gap-1.5 border-t border-ink/5 pt-3 text-xs font-medium text-ink-soft/80">
                <MapPin className="h-3.5 w-3.5 text-rust/70" />
                {locality || "Your locality in Palej"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-ink p-5 text-cream">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold">
            <Clock className="h-4 w-4 text-saffron" /> Sell faster
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-cream/60">
            <li className="flex gap-2">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-saffron" />
              Put the item and key detail in the title.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-saffron" />
              Honest condition and a fair price win trust.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-saffron" />
              Add your exact locality so buyers nearby find you.
            </li>
          </ul>
          <p className="mt-4 flex items-center gap-1.5 border-t border-cream/10 pt-3 text-[10px] font-semibold text-cream/40">
            <Wrench className="h-3 w-3" /> Posting for a service? Mention timings and area.
          </p>
        </div>
      </aside>
    </div>
  );
}
