import { getProgressBarPercentage } from "../../utils/inventoryUtils";
import "../styles/MachineMaterialCard.css";

interface ProgressBarProps {
  current: number;
  max: number;
  color?: string;
  bgColor?: string;
}

export default function ProgressBar({
  current,
  max,
  color = "#3b82f6",
  bgColor,
}: ProgressBarProps) {
  const displayPercentage = getProgressBarPercentage(current, max);

  // Determine background color class
  let bgClass = "";
  if (bgColor === "#fee2e2") {
    bgClass = "status-critical";
  } else if (bgColor === "#fef3c7") {
    bgClass = "status-lowstock";
  } else if (bgColor === "#d1fae5") {
    bgClass = "status-available";
  }

  return (
    <div className={`progress-bar-container ${bgClass}`} style={{ backgroundColor: bgColor }}>
      <div
        className="progress-bar-fill"
        style={{
          width: `${Math.max(displayPercentage, 2)}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
}
