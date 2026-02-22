export default function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden border border-bd-faint shadow-sm bg-card animate-pulse">
      {/* Image area */}
      <div className="aspect-[4/3] bg-skel" />

      {/* Info area */}
      <div className="p-3 flex flex-col gap-3">
        {/* Title */}
        <div className="h-4 bg-skel rounded w-3/4" />
        {/* Price */}
        <div className="h-6 bg-skel rounded w-1/2" />
        {/* Location */}
        <div className="h-3 bg-skel rounded w-2/3" />
        {/* Details */}
        <div className="flex gap-3">
          <div className="h-3 bg-skel rounded w-16" />
          <div className="h-3 bg-skel rounded w-16" />
          <div className="h-3 bg-skel rounded w-16" />
        </div>
        {/* Flags */}
        <div className="flex gap-1">
          <div className="h-5 bg-skel rounded-full w-20" />
          <div className="h-5 bg-skel rounded-full w-16" />
        </div>
        {/* Description */}
        <div className="space-y-1.5">
          <div className="h-3 bg-skel rounded w-full" />
          <div className="h-3 bg-skel rounded w-4/5" />
        </div>
      </div>
    </div>
  );
}
