import type { MachineMaterialCardProps } from "../../types/machine-material";
import MachineHeader from "./MachineHeader";
import StockSummary from "./StockSummary";
import BuildingMaterials from "./BuildingMaterials";
import StorageMaterials from "./StorageMaterials";
import "../styles/MachineMaterialCard.css";

export default function MachineMaterialCard({
  machineCode,
  machineName,
  department,
  location,
  status,
  materials,
  criticalCount,
  lowStockCount,
  normalCount,
}: MachineMaterialCardProps) {
  // Split materials into building and storage
  const buildingMaterials = materials.filter(
    (m) => m.buildingMax > 0
  );
  const storageMaterials = materials.filter(
    (m) => m.storageQuantity > 0
  );

  return (
    <div className="machine-material-card">
      <MachineHeader
        machineCode={machineCode}
        machineName={machineName}
        department={department}
        location={location}
        machineStatus={status}
      />

      <StockSummary
        criticalCount={criticalCount}
        lowStockCount={lowStockCount}
        normalCount={normalCount}
      />

      <div className="materials-container">
        <BuildingMaterials materials={buildingMaterials} />
        <StorageMaterials materials={storageMaterials} />
      </div>
    </div>
  );
}
