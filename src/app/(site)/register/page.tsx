import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { register } from "@/lib/auth-actions";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Register | My Palej",
};

const inputClass =
  "rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

export default async function RegisterPage(props: {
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
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-black text-zinc-900">Join My Palej</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Free account for the Palej community marketplace.
          </p>
        </div>

        {error && (
          <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <form action={register} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-bold text-zinc-600">
              Full Name
            </label>
            <input id="name" name="name" required placeholder="Your name" className={inputClass} />
          </div>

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
                className={`w-full rounded-r-xl ${inputClass}`}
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
              minLength={6}
              placeholder="At least 6 characters"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-bold text-zinc-600">
              Email <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input id="email" name="email" type="email" placeholder="you@example.com" className={inputClass} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="locality" className="text-sm font-bold text-zinc-600">
              Locality in Palej <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="locality"
              name="locality"
              placeholder="e.g. Station Road, GIDC Phase 2"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="businessName" className="text-sm font-bold text-zinc-600">
              Business / Shop Name <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="businessName"
              name="businessName"
              placeholder="e.g. Ahmed Cloth Store"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="mt-2 rounded-2xl bg-blue-600 py-4 text-lg font-black text-white transition-colors hover:bg-blue-700"
          >
            CREATE ACCOUNT
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
