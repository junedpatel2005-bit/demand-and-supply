import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { login } from "@/lib/auth-actions";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Login | My Palej",
};

const fieldClass =
  "w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/40 focus:border-forest/40 focus:bg-paper";

export default async function LoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sessionUser = await getSessionUser();
  if (sessionUser) redirect("/profile");

  const { error } = await props.searchParams;

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Login to My Palej"
      subtitle="Manage your ads and reply to neighbours."
      footer={
        <p className="text-center text-sm text-ink-soft">
          New to My Palej?{" "}
          <Link href="/register" className="font-bold text-forest hover:underline">
            Create a free account
          </Link>
        </p>
      }
    >
      {error && (
        <div className="mt-6 rounded-2xl border border-rust/20 bg-rust-soft px-4 py-3 text-sm font-semibold text-rust">
          {error}
        </div>
      )}

      <form action={login} className="mt-6 flex flex-col gap-4">
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-wide text-ink-soft/60">
            Phone number
          </span>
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
          <span className="text-[11px] font-bold uppercase tracking-wide text-ink-soft/60">
            Password
          </span>
          <input
            name="password"
            type="password"
            required
            placeholder="Your password"
            className={`${fieldClass} mt-1.5`}
          />
        </label>

        <button
          type="submit"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-black uppercase tracking-wide text-cream transition-all hover:bg-forest-deep active:scale-[0.99]"
        >
          <LogIn className="h-4 w-4" /> Login
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] text-ink-soft/50">
        Protected by your phone number and password — never shared with anyone.
      </p>
    </AuthShell>
  );
}
