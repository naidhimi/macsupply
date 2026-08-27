import type { Material } from "../../types/machine-material";
import MaterialRow from "./MaterialRow";
import "../styles/MachineMaterialCard.css";

interface StorageMaterialsProps {
  materials: Material[];
}

export default function StorageMaterials({
  materials,
}: StorageMaterialsProps) {
  return (
    <div className="materials-section">
      <div className="materials-header">
        <h4 className="materials-title">IN STORAGE</h4>
        <p className="materials-subtitle">Available warehouse stock</p>
      </div>
      <div className="materials-list">
        {materials.map((material) => (
          <MaterialRow
            key={material.id}
            material={material}
            showProgress={false}
          />
        ))}
      </div>
    </div>
  );
}
