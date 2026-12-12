import type { Metadata } from "next";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { login } from "@/lib/auth-actions";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Login | My Palej",
};

export default async function LoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sessionUser = await getSessionUser();
  if (sessionUser) redirect("/profile");

  const { error } = await props.searchParams;

  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl bg-white p-8 shadow-sm md:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <LogIn className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-black text-zinc-900">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-500">Login to post ads and manage inquiries.</p>
        </div>

        {error && (
          <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <form action={login} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="text-sm font-bold text-zinc-600">
              Phone Number
            </label>
            <div className="flex">
              <span className="flex items-center rounded-l-xl border border-r-0 border-zinc-200 bg-zinc-100 px-4 font-bold text-zinc-500">
                +91
              </span>
              <input
                id="phone"
                name="phone"
                required
                maxLength={10}
                inputMode="numeric"
                placeholder="98XXXXXXXX"
                className="w-full rounded-r-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-bold text-zinc-600">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            className="mt-2 rounded-2xl bg-blue-600 py-4 text-lg font-black text-white transition-colors hover:bg-blue-700"
          >
            LOGIN
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          New to My Palej?{" "}
          <Link href="/register" className="font-bold text-blue-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
