import type { Material } from "../types/inventory";
import MaterialRow from "./MaterialRow";
import "../styles/InventorySection.css";

interface InventorySectionProps {
  title: string;
  subtitle: string;
  materials: Material[];
  showProgress?: boolean;
}

export default function InventorySection({
  title,
  subtitle,
  materials,
  showProgress = false,
}: InventorySectionProps) {
  return (
    <div className="inventory-section">
      <div className="inventory-header">
        <h3 className="inventory-title">{title}</h3>
        <p className="inventory-subtitle">{subtitle}</p>
      </div>

      <div className="inventory-materials">
        {materials.map((material, index) => (
          <MaterialRow
            key={index}
            material={material}
            showProgress={showProgress}
          />
        ))}
      </div>
    </div>
  );
}
