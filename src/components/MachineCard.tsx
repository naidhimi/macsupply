import type { Machine } from "../types/inventory";
import { calculateStatusSummary } from "../utils/inventoryUtils";
import "../styles/MachineCard.css";

interface MachineCardProps {
  machine: Machine;
}

export default function MachineCard({ machine }: MachineCardProps) {
  const statusColor = {
    running: "#10b981",
    stopped: "#ef4444",
    maintenance: "#f59e0b",
  };

  // Calculate stock status from materials
  const stockSummary = calculateStatusSummary(machine.inBuilding);
  
  // Determine badge color based on stock status
  const getBadgeColor = () => {
    if (stockSummary.critical > 0) {
      return "#ef4444"; // Red for critical
    }
    if (stockSummary.lowStock > 0) {
      return "#f59e0b"; // Orange/Yellow for low stock
    }
    return "#10b981"; // Green for normal
  };

  const badgeColor = getBadgeColor();

  return (
    <div className="machine-card">
      <div className="machine-card-left">
        <div
          className="machine-code-badge"
          style={{ background: `${badgeColor}20` }}
        >
          <span style={{ color: badgeColor }}>
            {machine.code}
          </span>
        </div>
        <div className="machine-info">
          <h3 className="machine-name">{machine.name}</h3>
          <p className="machine-type">{machine.type}</p>
        </div>
      </div>

      <div className="machine-status">
        <span
          className="status-badge"
          style={{
            background: `${statusColor[machine.status]}20`,
            color: statusColor[machine.status],
          }}
        >
          {machine.status.charAt(0).toUpperCase() + machine.status.slice(1)}
        </span>
      </div>
    </div>
  );
}
