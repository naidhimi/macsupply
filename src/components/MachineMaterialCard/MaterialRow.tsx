import type { Material } from "../../types/machine-material";
import ProgressBar from "./ProgressBar";
import { getStockStatus } from "../../utils/inventoryUtils";
import "../styles/MachineMaterialCard.css";

interface MaterialRowProps {
  material: Material;
  showProgress: boolean;
}

export default function MaterialRow({
  material,
  showProgress,
}: MaterialRowProps) {
  // Get stock status using the centralized helper
  const stockStatus = getStockStatus(material.buildingCurrent, material.buildingMax);

  return (
    <div className="material-row">
      <div className="material-row-left">
        <span className="material-dot" style={{ color: stockStatus.color }}>
          ●
        </span>
        <span className="material-name">{material.name}</span>
      </div>

      {showProgress ? (
        <div className="material-row-right">
          <span className="material-quantity" style={{ color: stockStatus.color }}>
            {material.buildingCurrent} / {material.buildingMax} kg
          </span>
          <ProgressBar
            current={material.buildingCurrent}
            max={material.buildingMax}
            color={stockStatus.color}
            bgColor={stockStatus.bgColor}
          />
        </div>
      ) : (
        <div className="material-row-right">
          <span className="material-quantity">{material.storageQuantity} kg</span>
        </div>
      )}
    </div>
  );
}
