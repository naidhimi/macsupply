import type { StatusSummary as StatusSummaryType } from "../types/inventory";
import StatusCard from "./StatusCard";
import "../styles/StatusSummary.css";

interface StatusSummaryProps {
  summary: StatusSummaryType;
}

export default function StatusSummary({ summary }: StatusSummaryProps) {
  return (
    <div className="status-summary">
      <StatusCard
        count={summary.critical}
        label="Critical"
        color="#ef4444"
        bgColor="#fee2e2"
      />
      <StatusCard
        count={summary.lowStock}
        label="Low Stock"
        color="#f59e0b"
        bgColor="#fef3c7"
      />
      <StatusCard
        count={summary.normal}
        label="Normal"
        color="#10b981"
        bgColor="#d1fae5"
      />
    </div>
  );
}
