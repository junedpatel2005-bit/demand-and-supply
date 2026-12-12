import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-zinc-100">
        <SearchX className="h-10 w-10 text-zinc-400" />
      </div>
      <h1 className="text-3xl font-black text-zinc-900">Page not found</h1>
      <p className="mt-2 text-zinc-500">
        The page you are looking for does not exist or may have been removed.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700"
        >
          Go Home
        </Link>
        <Link
          href="/browse"
          className="rounded-full border border-zinc-200 px-6 py-3 font-bold text-zinc-600 hover:bg-zinc-50"
        >
          Browse Ads
        </Link>
      </div>
    </div>
  );
}
