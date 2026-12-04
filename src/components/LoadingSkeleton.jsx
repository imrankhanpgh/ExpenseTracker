/**
 * Pulse loading skeleton shown briefly while pages read expenses from localStorage.
 */
export default function LoadingSkeleton({ variant = 'dashboard' }) {
  if (variant === 'list') {
    return (
      <div className="flex flex-col gap-md pb-4 animate-pulse" aria-busy="true" aria-label="Loading expenses">
        <div className="flex items-center justify-between gap-sm">
          <div className="space-y-xs">
            <div className="h-3 w-16 rounded-full bg-surface-container-high" />
            <div className="h-7 w-36 rounded-xl bg-surface-container-high" />
          </div>
          <div className="h-8 w-24 rounded-full bg-surface-container-high" />
        </div>

        <div className="h-11 w-full rounded-full bg-surface-container-lowest shadow-sm" />

        <div className="flex gap-sm overflow-hidden">
          <div className="h-9 w-14 shrink-0 rounded-full bg-surface-container-high" />
          <div className="h-9 w-20 shrink-0 rounded-full bg-surface-container-lowest" />
          <div className="h-9 w-24 shrink-0 rounded-full bg-surface-container-lowest" />
          <div className="h-9 w-20 shrink-0 rounded-full bg-surface-container-lowest" />
        </div>

        <div className="space-y-sm pt-xs">
          <div className="flex justify-between px-xs">
            <div className="h-4 w-20 rounded-full bg-surface-container-high" />
            <div className="h-4 w-14 rounded-full bg-surface-container-high" />
          </div>
          <div className="space-y-md rounded-lg bg-surface-container-lowest p-md shadow-sm">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="flex items-center justify-between gap-sm">
                <div className="flex items-center gap-sm">
                  <div className="h-11 w-11 rounded-full bg-surface-container-low" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-36 rounded-full bg-surface-container-low" />
                    <div className="h-3 w-20 rounded-full bg-surface-container-low" />
                  </div>
                </div>
                <div className="h-5 w-14 rounded-full bg-surface-container-low" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'reports') {
    return (
      <div className="flex flex-col gap-lg pb-4 animate-pulse" aria-busy="true" aria-label="Loading reports">
        <div className="space-y-xs">
          <div className="h-7 w-44 rounded-xl bg-surface-container-high" />
          <div className="h-4 w-52 rounded-full bg-surface-container-high" />
        </div>

        <div className="h-10 w-full rounded-full bg-surface-container-lowest shadow-sm" />

        <div className="h-36 w-full rounded-2xl bg-surface-container-lowest shadow-sm" />

        <div className="h-40 w-full rounded-3xl bg-surface-container-low shadow-sm" />

        <div className="h-64 w-full rounded-3xl bg-surface-container-lowest shadow-sm" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-lg animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-xs">
        <div className="flex items-center justify-between">
          <div className="h-8 w-36 rounded-xl bg-surface-container-high" />
          <div className="h-6 w-20 rounded-full bg-surface-container-high" />
        </div>
        <div className="h-4 w-48 rounded-full bg-surface-container-high" />
      </div>

      <div className="h-52 w-full rounded-2xl bg-primary/20 shadow-sm" />

      <div className="flex flex-col items-center gap-md rounded-2xl bg-surface-container-lowest p-gutter shadow-sm">
        <div className="flex w-full justify-between">
          <div className="h-5 w-36 rounded-full bg-surface-container-low" />
          <div className="h-4 w-16 rounded-full bg-surface-container-low" />
        </div>
        <div className="h-36 w-36 rounded-full border-[12px] border-surface-container-low" />
        <div className="grid w-full grid-cols-2 gap-sm">
          <div className="h-16 rounded-xl bg-surface-container-low" />
          <div className="h-16 rounded-xl bg-surface-container-low" />
        </div>
      </div>

      <div className="space-y-sm">
        <div className="flex justify-between px-xs">
          <div className="h-5 w-32 rounded-full bg-surface-container-high" />
          <div className="h-4 w-14 rounded-full bg-surface-container-high" />
        </div>
        <div className="space-y-md rounded-2xl bg-surface-container-lowest p-md shadow-sm">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-sm">
              <div className="flex items-center gap-sm">
                <div className="h-11 w-11 rounded-full bg-surface-container-low" />
                <div className="space-y-1.5">
                  <div className="h-4 w-32 rounded-full bg-surface-container-low" />
                  <div className="h-3 w-24 rounded-full bg-surface-container-low" />
                </div>
              </div>
              <div className="h-5 w-14 rounded-full bg-surface-container-low" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
