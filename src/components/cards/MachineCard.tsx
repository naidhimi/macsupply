import React from "react";
import type { Machine } from "../../types/inventory";
import { calculateMachineMetrics } from "../../utils/stockCalculations";
import "./styles/MachineCard.css";

interface MachineCardProps {
  machine: Machine;
  onClick?: () => void;
}

/**
 * MachineCard Component
 * 
 * Displays a machine card with:
 * - Machine code (MCH-XXXX) as primary identifier
 * - Group code (RTB, RTC, etc.) as secondary identifier
 * - Status badge (CRITICAL/LOW STOCK/NORMAL)
 * - Minimum stock percentage (large and prominent)
 * - SKU identifier
 * - Priority badge (PRIORITY/BO/REGULAR)
 * 
 * NOTE: Machine name is NOT displayed
 */
export const MachineCard: React.FC<MachineCardProps> = ({
  machine,
  onClick,
}) => {
  const metrics = calculateMachineMetrics(machine);
  const statusClass = metrics.stockStatus
    .toLowerCase()
    .replace(" ", "-");

  return (
    <div
      className={`machine-card machine-card--${statusClass}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onClick?.();
        }
      }}
    >
      {/* Header: Machine Code + Group Code + Status Badge */}
      <div className="machine-card__header">
        <div className="machine-card__identifier">
          <h3 className="machine-card__code">{machine.code}</h3>
          <span className="machine-card__group-code">{machine.groupCode}</span>
        </div>

        <div className={`machine-card__status-badge badge--${statusClass}`}>
          {metrics.stockStatus}
        </div>
      </div>

      {/* Main Content: Minimum Percentage (large & prominent) */}
      <div className="machine-card__content">
        <div className="machine-card__minimum-section">
          <div className="machine-card__minimum-value">
            {metrics.minimumPercentage}%
          </div>
          <div className="machine-card__minimum-label">Min. Stock</div>
        </div>

        {/* SKU and Min Stock Percentage Section */}
        <div className="machine-card__details">
          <div className="machine-card__sku">
            <span className="detail-label">SKU:</span>
            <span className="detail-value">{machine.sku}</span>
          </div>

          {/* Stock Level Bar */}
          <div className="machine-card__stock-bar-wrapper">
            <div className={`machine-card__stock-bar machine-card__stock-bar--${statusClass}`}>
              <div 
                className="machine-card__stock-bar-fill"
                style={{ width: `${metrics.minimumPercentage}%` }}
              />
              <span className="machine-card__stock-bar-label">
                {metrics.minimumPercentage}%
              </span>
            </div>
          </div>

          <div className={`machine-card__priority badge--priority-${machine.priority.toLowerCase()}`}>
            {machine.priority}
          </div>
        </div>
      </div>

      {/* Footer: Hover indicator */}
      <div className="machine-card__footer">
        <span className="machine-card__click-hint">Click to view details</span>
      </div>
    </div>
  );
};

export default MachineCard;
