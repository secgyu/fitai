import type { Report, ReportReason, ReportStatus, ReportTargetType } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { AlertTriangle, CheckCircle, Eye, XCircle } from "lucide-react";
import Link from "next/link";

const STATUS_CONFIG: Record<ReportStatus, { label: string; color: string }> = {
  pending: { label: "대기중", color: "bg-yellow-500/15 text-yellow-400" },
  reviewed: { label: "검토중", color: "bg-blue-500/15 text-blue-400" },
  resolved: { label: "처리완료", color: "bg-green-500/15 text-green-400" },
  dismissed: { label: "기각", color: "bg-zinc-500/15 text-zinc-400" },
};

const REASON_LABELS: Record<ReportReason, string> = {
  spam: "스팸",
  harassment: "괴롭힘",
  inappropriate: "부적절한 콘텐츠",
  other: "기타",
};

const TARGET_TYPE_LABELS: Record<ReportTargetType, string> = {
  user: "유저",
  post: "게시글",
  comment: "댓글",
};

export { REASON_LABELS, STATUS_CONFIG, TARGET_TYPE_LABELS };

interface ReportDetailPanelProps {
  report: Report;
  onClose: () => void;
  onUpdateStatus: (reportId: string, status: ReportStatus) => void;
}

export default function ReportDetailPanel({ report, onClose, onUpdateStatus }: ReportDetailPanelProps) {
  const statusCfg = STATUS_CONFIG[report.status];
  const isDone = report.status === "resolved" || report.status === "dismissed";

  return (
    <div className="rounded-xl border border-border bg-surface p-5 space-y-5 h-fit lg:sticky lg:top-20">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-text-primary">신고 상세</h3>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
        >
          <XCircle className="h-4 w-4" />
        </button>
      </div>

      <dl className="space-y-3 text-sm">
        <DetailRow label="상태">
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusCfg.color}`}>
            {statusCfg.label}
          </span>
        </DetailRow>
        <DetailRow label="신고자">{report.reporterName}</DetailRow>
        <DetailRow label="대상 유형">{TARGET_TYPE_LABELS[report.targetType]}</DetailRow>
        <DetailRow label="사유">{REASON_LABELS[report.reason]}</DetailRow>
        <DetailRow label="신고일">{formatDate(report.createdAt, "ko-KR")}</DetailRow>
        {report.resolvedBy && <DetailRow label="처리자">{report.resolvedBy}</DetailRow>}
      </dl>

      {report.targetPreview && <PreviewBlock title="대상 미리보기">{report.targetPreview}</PreviewBlock>}

      {report.description && <PreviewBlock title="신고 내용">{report.description}</PreviewBlock>}

      {report.targetType === "user" && (
        <Link
          href={`/users/${report.targetId}`}
          className="block text-center text-sm text-accent hover:text-accent-hover transition-colors"
        >
          유저 상세 보기 →
        </Link>
      )}

      {report.status === "pending" && (
        <div className="grid grid-cols-3 gap-2 pt-2">
          <ActionButton
            onClick={() => onUpdateStatus(report.id, "reviewed")}
            color="blue"
            icon={<Eye className="h-3.5 w-3.5" />}
            label="검토"
          />
          <ActionButton
            onClick={() => onUpdateStatus(report.id, "resolved")}
            color="green"
            icon={<CheckCircle className="h-3.5 w-3.5" />}
            label="처리"
          />
          <ActionButton
            onClick={() => onUpdateStatus(report.id, "dismissed")}
            color="zinc"
            icon={<XCircle className="h-3.5 w-3.5" />}
            label="기각"
          />
        </div>
      )}

      {report.status === "reviewed" && (
        <div className="grid grid-cols-2 gap-2 pt-2">
          <ActionButton
            onClick={() => onUpdateStatus(report.id, "resolved")}
            color="green"
            icon={<CheckCircle className="h-3.5 w-3.5" />}
            label="처리완료"
          />
          <ActionButton
            onClick={() => onUpdateStatus(report.id, "dismissed")}
            color="zinc"
            icon={<XCircle className="h-3.5 w-3.5" />}
            label="기각"
          />
        </div>
      )}

      {isDone && (
        <div className="flex items-center gap-2 rounded-lg bg-surface-hover p-3 text-sm text-text-muted">
          <AlertTriangle className="h-4 w-4 shrink-0" />이 신고는 이미 처리되었습니다.
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="text-text-primary">{children}</span>
    </div>
  );
}

function PreviewBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-text-muted uppercase tracking-wider">{title}</p>
      <div className="rounded-lg bg-surface-hover p-3 text-sm text-text-secondary">{children}</div>
    </div>
  );
}

const ACTION_COLORS = {
  blue: "bg-blue-500/15 text-blue-400 hover:bg-blue-500/25",
  green: "bg-green-500/15 text-green-400 hover:bg-green-500/25",
  zinc: "bg-zinc-500/15 text-zinc-400 hover:bg-zinc-500/25",
} as const;

function ActionButton({
  onClick,
  color,
  icon,
  label,
}: {
  onClick: () => void;
  color: keyof typeof ACTION_COLORS;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${ACTION_COLORS[color]}`}
    >
      {icon}
      {label}
    </button>
  );
}
