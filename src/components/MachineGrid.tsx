import React from "react";
import type { Machine } from "../types/inventory";
import { MachineCard } from "./cards/MachineCard";
import "./styles/MachineGrid.css";

interface MachineGridProps {
  machines: Machine[];
  onMachineClick?: (machine: Machine) => void;
  isEmpty?: boolean;
}

/**
 * MachineGrid Component
 * 
 * Renders a responsive grid layout of machine cards.
 * - Desktop: 3-4 columns
 * - Tablet: 2 columns
 * - Mobile: 1 column
 */
export const MachineGrid: React.FC<MachineGridProps> = ({
  machines,
  onMachineClick,
  isEmpty = false,
}) => {
  if (isEmpty || machines.length === 0) {
    return null;
  }

  return (
    <div className="machine-grid">
      {machines.map((machine) => (
        <MachineCard
          key={machine.id}
          machine={machine}
          onClick={() => onMachineClick?.(machine)}
        />
      ))}
    </div>
  );
};

export default MachineGrid;
