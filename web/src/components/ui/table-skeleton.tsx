interface TableSkeletonProps {
  rows?: number;
  rowHeight?: string;
}

export default function TableSkeleton({ rows = 5, rowHeight = "h-16" }: TableSkeletonProps) {
  return (
    <div className="space-y-0">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`${rowHeight} animate-pulse border-b border-border bg-surface-hover/30`} />
      ))}
    </div>
  );
}
