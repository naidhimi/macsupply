import { formatTime } from "../utils/inventoryUtils";
import "../styles/PageHeader.css";

interface PageHeaderProps {
  lastUpdated: Date;
  autoRefresh: boolean;
  onAutoRefreshToggle: () => void;
  machineCount: number;
  siteCount: number;
}

export default function PageHeader({
  lastUpdated,
  autoRefresh,
  onAutoRefreshToggle,
  machineCount,
  siteCount,
}: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="page-header-top">
        <div className="page-title-section">
          <h1 className="page-title">Machine Stock Monitoring</h1>
          <span className="live-badge">LIVE</span>
        </div>
      </div>

      <p className="page-description">
        {machineCount} machines across {siteCount} production sites
      </p>

      <div className="page-header-actions">
        <div className="last-updated">
          <span className="last-updated-label">LAST UPDATED</span>
          <span className="last-updated-time">{formatTime(lastUpdated)}</span>
        </div>

        <button
          className={`auto-refresh-button ${autoRefresh ? "active" : ""}`}
          onClick={onAutoRefreshToggle}
        >
          <span className="auto-refresh-indicator"></span>
          <span>Auto-Refresh</span>
        </button>
      </div>
    </div>
  );
}
