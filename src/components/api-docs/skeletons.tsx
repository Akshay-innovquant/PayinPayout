import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div className="animate-in fade-in space-y-8 duration-300">
      <div className="space-y-3 border-b border-border/60 pb-6">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-2xl" />
        <Skeleton className="h-4 w-[80%] max-w-xl" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
        <div className="space-y-3 rounded-xl border border-border p-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="flex flex-col gap-3 border-b border-border bg-muted/40 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <Skeleton className="h-4 w-40 max-w-full sm:w-48" />
          <Skeleton className="h-8 w-full rounded-lg sm:w-28" />
        </div>
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="space-y-3 border-b border-border p-4 lg:border-r lg:border-b-0">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-56 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResponseSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-[92%]" />
        <Skeleton className="h-3 w-[85%]" />
        <Skeleton className="h-3 w-[78%]" />
        <Skeleton className="h-3 w-[88%]" />
        <Skeleton className="h-3 w-[70%]" />
        <Skeleton className="h-3 w-[82%]" />
        <Skeleton className="mt-4 h-3 w-[60%]" />
        <Skeleton className="h-3 w-[75%]" />
        <Skeleton className="h-3 w-[68%]" />
      </div>
    </div>
  );
}

export function CallbackSettingsSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-3 w-56" />
        </div>
      ))}
      <Skeleton className="h-9 w-28 rounded-lg" />
    </div>
  );
}

export function PaymentPageSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-3 py-6 sm:px-4 sm:py-10">
      <div className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[75%]" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </main>
  );
}
