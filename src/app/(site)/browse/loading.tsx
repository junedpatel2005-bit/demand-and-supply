export default function BrowseLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-3 w-32 rounded-full bg-ink/5" />
      <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="h-9 w-64 rounded-2xl bg-ink/5" />
          <div className="mt-3 h-4 w-52 rounded-full bg-ink/5" />
        </div>
        <div className="h-11 w-full max-w-md rounded-full bg-ink/5" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden h-[480px] rounded-3xl border border-ink/5 bg-paper lg:block" />

        <div>
          <div className="mb-6 flex items-center justify-between">
            <div className="h-4 w-28 rounded-full bg-ink/5" />
            <div className="h-9 w-44 rounded-full bg-ink/5" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-card"
              >
                <div className="aspect-[4/3] w-full bg-sage/70" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-24 rounded-full bg-ink/5" />
                  <div className="h-5 w-4/5 rounded-full bg-ink/5" />
                  <div className="h-3 w-1/2 rounded-full bg-ink/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
