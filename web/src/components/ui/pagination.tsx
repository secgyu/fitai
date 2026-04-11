interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  label?: string;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  label = "items",
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex items-center justify-between border-t border-border px-4 py-3">
      <p className="text-sm text-text-muted">
        Showing{" "}
        <span className="text-text-primary">
          {start}–{end}
        </span>{" "}
        of <span className="text-text-primary">{totalItems}</span> {label}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
        >
          ‹
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              p === page ? "bg-accent text-background" : "text-text-secondary hover:bg-surface-hover"
            }`}
          >
            {p}
          </button>
        ))}
        {totalPages > 5 && <span className="px-1 text-text-muted">…</span>}
        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
        >
          ›
        </button>
      </div>
    </div>
  );
}
