import type { Machine } from "../../types/inventory";
import { getMachineStockStatus } from "../../utils/inventoryUtils";
import "../../styles/MachineMonitoringCard.css";

interface MachineMonitoringCardProps {
  machine: Machine;
  onClick: () => void;
  isNewCritical?: boolean;
}

// Map priority to display name
const getPriorityLabel = (priority: string): string => {
  const priorityMap: { [key: string]: string } = {
    PRIORITY: "Priority",
    REGULAR: "Regular",
    BO: "BO",
  };
  return priorityMap[priority] || priority;
};

// Calculate minimum stock percentage from machine materials
const getMinimumStockPercentage = (machine: Machine): number => {
  const percentages: number[] = [];
  
  for (const material of machine.inBuilding) {
    if (material.max !== undefined && material.max > 0) {
      const percentage = Math.round((material.current / material.max) * 100);
      percentages.push(percentage);
    }
  }
  
  return percentages.length > 0 ? Math.min(...percentages) : 0;
};

export default function MachineMonitoringCard({
  machine,
  onClick,
  isNewCritical = false,
}: MachineMonitoringCardProps) {
  const status = getMachineStockStatus(machine);
  const priorityLabel = getPriorityLabel(machine.priority);
  const minStockPercentage = getMinimumStockPercentage(machine);
  
  // Use machine code directly from database (e.g., RTB01, RTC02, etc.)
  const machineCodeFormatted = machine.code;

  return (
    <div
      className={`machine-card ${status.className} ${isNewCritical && status.className === "status-critical" ? "is-new-critical" : ""}`}
      onClick={onClick}
    >
      {isNewCritical && status.className === "status-critical" && (
        <div className="new-critical-badge">NEW</div>
      )}
      
      <div className="machine-card-content">
        {/* Machine Group Code (RTB-01, RTC-02, etc.) */}
        <div className="machine-card-code">{machineCodeFormatted}</div>

        {/* Machine SKU */}
        <div className="machine-card-name">{machine.sku}</div>

        {/* Stock Percentage Bar */}
        <div className="machine-card-stock-bar-container">
          <div className={`machine-card-stock-bar machine-card-stock-bar--${status.className.split('-')[1]}`}>
            <div 
              className="machine-card-stock-bar-fill"
              style={{ width: `${minStockPercentage}%` }}
            />
            <span className="machine-card-stock-percentage">{minStockPercentage}%</span>
          </div>
        </div>

        {/* Stock Status */}
        <div className="machine-card-status">
          <span className="status-dot">●</span>
          {status.label}
        </div>

        {/* Priority Badge - No Label */}
        <div className="machine-card-priority-badge">{priorityLabel}</div>
      </div>
    </div>
  );
}
