import type { Material } from "../types/inventory";
import { calculateMaterialStatus, calculateProgress, formatNumber } from "../utils/inventoryUtils";
import ProgressBar from "./ProgressBar";
import "../styles/MaterialRow.css";

interface MaterialRowProps {
  material: Material;
  showProgress?: boolean;
}

export default function MaterialRow({ material, showProgress = false }: MaterialRowProps) {
  const status = calculateMaterialStatus(material);
  const progress = calculateProgress(material.current, material.max);

  const statusColors = {
    critical: "#ef4444",
    low: "#f59e0b",
    normal: "#10b981",
    overstock: "#3b82f6",
  };

  const statusColor = statusColors[status];

  return (
    <div className="material-row">
      <div className="material-row-header">
        <div className="material-info">
          <div
            className="material-indicator"
            style={{ background: statusColor }}
          ></div>
          <span className="material-name">{material.name}</span>
        </div>

        <div className="material-quantity">
          {showProgress && material.max ? (
            <span className="quantity-text">
              <span className="quantity-current">{formatNumber(material.current)}</span>
              {" / "}
              <span className="quantity-max">{formatNumber(material.max)} {material.unit}</span>
            </span>
          ) : (
            <span className="quantity-text">
              <span className="quantity-current">{formatNumber(material.current)} {material.unit}</span>
            </span>
          )}
        </div>
      </div>

      {showProgress && material.max && (
        <ProgressBar progress={progress} color={statusColor} />
      )}
    </div>
  );
}
