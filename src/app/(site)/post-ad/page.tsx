import { prisma } from "@/lib/prisma";
import { createListing } from "@/lib/actions";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PostAdPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser();
  const { error } = await props.searchParams;

  const categories = await prisma.category.findMany({
    include: { children: true },
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black text-zinc-900">Post Free Ad</h1>
        <p className="mt-2 text-zinc-500">
          Reach the local Palej community in minutes. Posting as{" "}
          <span className="font-bold text-zinc-700">{user.name}</span>.
        </p>
      </div>

      {error && (
        <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      <form action={createListing} className="flex flex-col gap-8 rounded-3xl bg-white p-8 shadow-sm md:p-12">
        {/* Section 1: Basic Info */}
        <div>
          <h2 className="mb-6 text-xl font-bold text-zinc-800">1. Basic Information</h2>
          <div className="grid gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-zinc-600">I am...</label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-zinc-100 p-4 font-bold text-zinc-600 transition-colors has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-600">
                  <input type="radio" name="side" value="SUPPLY" defaultChecked className="sr-only" />
                  Offering / Selling
                </label>
                <label className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-zinc-100 p-4 font-bold text-zinc-600 transition-colors has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-600">
                  <input type="radio" name="side" value="DEMAND" className="sr-only" />
                  Looking for / Demand
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="title" className="text-sm font-bold text-zinc-600">Ad Title</label>
              <input
                id="title"
                name="title"
                required
                minLength={3}
                placeholder="e.g. Second hand Fridge for Sale"
                className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="categoryId" className="text-sm font-bold text-zinc-600">Category</label>
              <select
                id="categoryId"
                name="categoryId"
                required
                className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400"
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
            </div>
          </div>
        </div>

        <hr className="border-zinc-100" />

        {/* Section 2: Details */}
        <div>
          <h2 className="mb-6 text-xl font-bold text-zinc-800">2. Item Details</h2>
          <div className="grid gap-6">
             <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="condition" className="text-sm font-bold text-zinc-600">Condition</label>
                  <select id="condition" name="condition" className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none">
                    <option value="NEW">New</option>
                    <option value="OLD">Old / Used</option>
                    <option value="EXCHANGE">Exchange</option>
                    <option value="NA">Not Applicable</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="frequency" className="text-sm font-bold text-zinc-600">Frequency</label>
                  <select id="frequency" name="frequency" className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none">
                    <option value="ONE_TIME">One Time</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="YEARLY">Yearly</option>
                  </select>
                </div>
             </div>

             <div className="flex flex-col gap-2">
              <label htmlFor="skillLevel" className="text-sm font-bold text-zinc-600">
                Skill Level <span className="font-normal text-zinc-400">(for services &amp; jobs)</span>
              </label>
              <select id="skillLevel" name="skillLevel" className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none">
                <option value="NA">Not Applicable</option>
                <option value="SKILLED">Skilled</option>
                <option value="UNSKILLED">Unskilled</option>
              </select>
            </div>

             <div className="flex flex-col gap-2">
              <label htmlFor="description" className="text-sm font-bold text-zinc-600">Description</label>
              <textarea
                id="description"
                name="description"
                required
                minLength={10}
                rows={4}
                placeholder="Describe your item or requirement in detail..."
                className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="flex flex-col gap-2">
                  <label htmlFor="price" className="text-sm font-bold text-zinc-600">Price (₹)</label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="Leave empty for quote"
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none"
                  />
               </div>
               <div className="flex flex-col gap-2">
                  <label htmlFor="priceUnit" className="text-sm font-bold text-zinc-600">Price Unit</label>
                  <input
                    id="priceUnit"
                    name="priceUnit"
                    placeholder="e.g. piece, month"
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none"
                  />
               </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
               <input type="checkbox" name="isOffer" className="h-5 w-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
               <span className="text-sm font-bold text-zinc-700">Mark as Special Offer</span>
            </label>
          </div>
        </div>

        <hr className="border-zinc-100" />

        {/* Section 3: Contact */}
        <div>
          <h2 className="mb-6 text-xl font-bold text-zinc-800">3. Locality &amp; Contact</h2>
          <div className="grid gap-6">
             <div className="flex flex-col gap-2">
                <label htmlFor="locality" className="text-sm font-bold text-zinc-600">Locality in Palej</label>
                <input
                  id="locality"
                  name="locality"
                  required
                  defaultValue={user.locality ?? ""}
                  placeholder="e.g. Station Road, GIDC Phase 2"
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 outline-none"
                />
             </div>
             <div className="flex flex-col gap-2">
                <label htmlFor="contactPhone" className="text-sm font-bold text-zinc-600">WhatsApp / Phone Number</label>
                <div className="flex">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-zinc-200 bg-zinc-100 px-4 text-zinc-500 font-bold">+91</span>
                  <input
                    id="contactPhone"
                    name="contactPhone"
                    required
                    maxLength={10}
                    inputMode="numeric"
                    defaultValue={user.phone}
                    placeholder="98XXXXXXXX"
                    className="w-full rounded-r-xl border border-zinc-200 bg-zinc-50 p-4 outline-none focus:border-blue-400"
                  />
                </div>
             </div>
          </div>
        </div>

        <button
          type="submit"
          className="mt-4 rounded-2xl bg-blue-600 py-5 text-xl font-black text-white shadow-lg shadow-blue-200 transition-transform hover:scale-[1.02] active:scale-95"
        >
          SUBMIT AD
        </button>
      </form>
    </div>
  );
}
