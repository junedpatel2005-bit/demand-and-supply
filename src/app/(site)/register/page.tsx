import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserPlus } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { register } from "@/lib/auth-actions";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Create account | My Palej",
};

const fieldClass =
  "w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/40 focus:border-forest/40 focus:bg-paper";

const labelClass = "text-[11px] font-bold uppercase tracking-wide text-ink-soft/60";

export default async function RegisterPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sessionUser = await getSessionUser();
  if (sessionUser) redirect("/profile");

  const { error } = await props.searchParams;

  return (
    <AuthShell
      eyebrow="Join the town board"
      title="Create your account"
      subtitle="Free for every neighbour, shop and worker in Palej."
      footer={
        <p className="text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-forest hover:underline">
            Login
          </Link>
        </p>
      }
    >
      {error && (
        <div className="mt-6 rounded-2xl border border-rust/20 bg-rust-soft px-4 py-3 text-sm font-semibold text-rust">
          {error}
        </div>
      )}

      <form action={register} className="mt-6 flex flex-col gap-4">
        <label className="block">
          <span className={labelClass}>Full name</span>
          <input
            name="name"
            required
            minLength={2}
            placeholder="Your name"
            className={`${fieldClass} mt-1.5`}
          />
        </label>

        <label className="block">
          <span className={labelClass}>Phone number</span>
          <div className="mt-1.5 flex">
            <span className="flex items-center rounded-l-xl border border-r-0 border-ink/10 bg-cream px-4 text-sm font-bold text-ink-soft/60">
              +91
            </span>
            <input
              name="phone"
              required
              maxLength={10}
              inputMode="numeric"
              placeholder="98XXXXXXXX"
              className={`${fieldClass} rounded-l-none border-l-0`}
            />
          </div>
        </label>

        <label className="block">
          <span className={labelClass}>Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            className={`${fieldClass} mt-1.5`}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>
              Email <span className="normal-case text-ink-soft/40">(optional)</span>
            </span>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              className={`${fieldClass} mt-1.5`}
            />
          </label>
          <label className="block">
            <span className={labelClass}>
              Locality <span className="normal-case text-ink-soft/40">(optional)</span>
            </span>
            <input
              name="locality"
              placeholder="Station Road, GIDC…"
              className={`${fieldClass} mt-1.5`}
            />
          </label>
        </div>

        <label className="block">
          <span className={labelClass}>
            Business / shop name <span className="normal-case text-ink-soft/40">(optional)</span>
          </span>
          <input
            name="businessName"
            placeholder="e.g. Ahmed Cloth Store"
            className={`${fieldClass} mt-1.5`}
          />
        </label>

        <button
          type="submit"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-black uppercase tracking-wide text-cream transition-all hover:bg-forest-deep active:scale-[0.99]"
        >
          <UserPlus className="h-4 w-4" /> Create account
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] text-ink-soft/50">
        One account lets you post ads, hire locals and message sellers.
      </p>
    </AuthShell>
  );
}
