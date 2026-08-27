import type { Material } from "../../types/machine-material";
import MaterialRow from "./MaterialRow";
import "../styles/MachineMaterialCard.css";

interface BuildingMaterialsProps {
  materials: Material[];
}

export default function BuildingMaterials({
  materials,
}: BuildingMaterialsProps) {
  return (
    <div className="materials-section">
      <div className="materials-header">
        <h4 className="materials-title">IN BUILDING</h4>
        <p className="materials-subtitle">Required for production</p>
      </div>
      <div className="materials-list">
        {materials.map((material) => (
          <MaterialRow
            key={material.id}
            material={material}
            showProgress={true}
          />
        ))}
      </div>
    </div>
  );
}
