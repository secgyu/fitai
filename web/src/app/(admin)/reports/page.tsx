"use client";

import Pagination from "@/components/ui/pagination";
import TableSkeleton from "@/components/ui/table-skeleton";
import { useFirestoreCollection } from "@/hooks/use-firestore-collection";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import type { Report, ReportReason, ReportStatus, ReportTargetType } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Eye, Search } from "lucide-react";
import { useMemo, useState } from "react";
import ReportDetailPanel, { REASON_LABELS, STATUS_CONFIG, TARGET_TYPE_LABELS } from "./_components/report-detail-panel";

const PAGE_SIZE = 10;

export default function ReportsPage() {
  const { profile } = useAuth();
  const { data: reports, loading } = useFirestoreCollection<Report>("reports");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [reasonFilter, setReasonFilter] = useState<"all" | ReportReason>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | ReportTargetType>("all");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch =
        !searchQuery ||
        r.reporterName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.targetPreview?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description?.toLowerCase().includes(searchQuery.toLowerCase());

      return (
        matchesSearch &&
        (statusFilter === "all" || r.status === statusFilter) &&
        (reasonFilter === "all" || r.reason === reasonFilter) &&
        (typeFilter === "all" || r.targetType === typeFilter)
      );
    });
  }, [reports, searchQuery, statusFilter, reasonFilter, typeFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pendingCount = reports.filter((r) => r.status === "pending").length;

  const updateStatus = async (reportId: string, newStatus: ReportStatus) => {
    try {
      await updateDoc(doc(db, "reports", reportId), {
        status: newStatus,
        resolvedBy: profile?.displayName ?? "Admin",
        resolvedAt: serverTimestamp(),
      });
      if (selectedReport?.id === reportId) setSelectedReport(null);
    } catch (err) {
      console.error("Update report error:", err);
    }
  };

  const hasActiveFilter = searchQuery || statusFilter !== "all" || reasonFilter !== "all" || typeFilter !== "all";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="mt-1 text-text-secondary">
          {reports.length} total reports.
          {pendingCount > 0 && <span className="ml-1 text-yellow-400">{pendingCount} pending.</span>}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by reporter, target, or description..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <FilterSelect
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v as "all" | ReportStatus);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All Status" },
            ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label })),
          ]}
        />
        <FilterSelect
          value={reasonFilter}
          onChange={(v) => {
            setReasonFilter(v as "all" | ReportReason);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All Reasons" },
            ...Object.entries(REASON_LABELS).map(([k, v]) => ({ value: k, label: v })),
          ]}
        />
        <FilterSelect
          value={typeFilter}
          onChange={(v) => {
            setTypeFilter(v as "all" | ReportTargetType);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All Types" },
            ...Object.entries(TARGET_TYPE_LABELS).map(([k, v]) => ({ value: k, label: v })),
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          {loading ? (
            <TableSkeleton />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Reporter</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-text-muted">
                      {hasActiveFilter ? "검색 결과가 없습니다" : "등록된 신고가 없습니다"}
                    </td>
                  </tr>
                ) : (
                  paged.map((report) => {
                    const statusCfg = STATUS_CONFIG[report.status];
                    return (
                      <tr
                        key={report.id}
                        onClick={() => setSelectedReport(report)}
                        className={`cursor-pointer border-b border-border/50 text-text-secondary transition-colors ${
                          selectedReport?.id === report.id ? "bg-accent/5" : "hover:bg-surface-hover/50"
                        }`}
                      >
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusCfg.color}`}
                          >
                            {statusCfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-text-primary">{report.reporterName ?? "—"}</td>
                        <td className="px-4 py-4">{TARGET_TYPE_LABELS[report.targetType]}</td>
                        <td className="px-4 py-4">{REASON_LABELS[report.reason]}</td>
                        <td className="px-4 py-4">{formatDate(report.createdAt, "ko-KR")}</td>
                        <td className="px-4 py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedReport(report);
                            }}
                            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
                            title="상세보기"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
          {!loading && (
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              label="reports"
              onPageChange={setPage}
            />
          )}
        </div>

        {selectedReport && (
          <ReportDetailPanel
            report={selectedReport}
            onClose={() => setSelectedReport(null)}
            onUpdateStatus={updateStatus}
          />
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
