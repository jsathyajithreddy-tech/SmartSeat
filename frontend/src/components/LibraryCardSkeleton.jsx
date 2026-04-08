export default function LibraryCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
      <div className="skeleton h-56 w-full" />
      <div className="p-6">
        <div className="flex gap-2">
          <div className="skeleton h-8 w-20 rounded-full" />
          <div className="skeleton h-8 w-28 rounded-full" />
        </div>
        <div className="mt-4 skeleton h-8 w-2/3 rounded-2xl" />
        <div className="mt-3 skeleton h-4 w-full rounded-xl" />
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="skeleton h-16 rounded-2xl" />
          <div className="skeleton h-16 rounded-2xl" />
          <div className="skeleton h-16 rounded-2xl" />
          <div className="skeleton h-16 rounded-2xl" />
        </div>
        <div className="mt-6 flex gap-2">
          <div className="skeleton h-8 w-24 rounded-full" />
          <div className="skeleton h-8 w-24 rounded-full" />
        </div>
        <div className="mt-6 skeleton h-11 w-36 rounded-full" />
      </div>
    </div>
  );
}
