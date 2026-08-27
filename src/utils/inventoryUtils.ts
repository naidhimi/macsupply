import type { Material, MaterialStatus, StatusSummary } from "../types/inventory";
import type { Machine } from "../types/inventory";

/**
 * Calculate percentage of stock (current / max * 100)
 * Always returns actual percentage, not capped at 100
 */
export function calculateStockPercentage(current: number, max: number | undefined): number {
  if (!max || max === 0) return 0;
  if (current < 0) return 0;
  return (current / max) * 100;
}

/**
 * Get visual percentage for progress bar (capped at 100%)
 */
export function getProgressBarPercentage(current: number, max: number | undefined): number {
  const percentage = calculateStockPercentage(current, max);
  return Math.min(percentage, 100);
}

/**
 * Determine stock status based on percentage
 * CRITICAL: 0-30%
 * LOW STOCK: >30-60%
 * AVAILABLE: >60%
 */
export function getStockStatus(current: number, max: number | undefined): {
  label: "CRITICAL" | "LOW STOCK" | "AVAILABLE";
  color: string;
  bgColor: string;
  percentage: number;
} {
  const percentage = calculateStockPercentage(current, max);

  if (percentage <= 30) {
    return {
      label: "CRITICAL",
      color: "#ef4444",
      bgColor: "#fee2e2",
      percentage,
    };
  }

  if (percentage <= 60) {
    return {
      label: "LOW STOCK",
      color: "#f59e0b",
      bgColor: "#fef3c7",
      percentage,
    };
  }

  return {
    label: "AVAILABLE",
    color: "#10b981",
    bgColor: "#d1fae5",
    percentage,
  };
}

/**
 * Get color based on status label
 */
export function getStatusColor(status: "CRITICAL" | "LOW STOCK" | "AVAILABLE"): string {
  const statusMap = {
    CRITICAL: "#ef4444",
    "LOW STOCK": "#f59e0b",
    AVAILABLE: "#10b981",
  };
  return statusMap[status];
}

/**
 * Calculate material status for backward compatibility
 * Used by calculateStatusSummary
 */
export function calculateMaterialStatus(material: Material): MaterialStatus {
  if (!material.max) return "normal";
  
  const percentage = calculateStockPercentage(material.current, material.max);
  
  if (percentage <= 30) return "critical";
  if (percentage <= 60) return "low";
  if (percentage > 110) return "overstock";
  return "normal";
}

export function calculateProgress(current: number, max?: number): number {
  return getProgressBarPercentage(current, max);
}

export function calculateStatusSummary(materials: Material[]): StatusSummary {
  const summary: StatusSummary = {
    critical: 0,
    lowStock: 0,
    normal: 0,
  };

  materials.forEach((material) => {
    const status = calculateMaterialStatus(material);
    if (status === "critical") summary.critical++;
    else if (status === "low") summary.lowStock++;
    else summary.normal++;
  });

  return summary;
}

/**
 * Get machine stock status based on all materials
 * Priority: CRITICAL > LOW STOCK > AVAILABLE
 */
export function getMachineStockStatus(machine: Machine): {
  label: "CRITICAL" | "LOW STOCK" | "AVAILABLE";
  className: string;
  color: string;
  bgColor: string;
  dotColor: string;
} {
  const summary = calculateStatusSummary(machine.inBuilding);

  if (summary.critical > 0) {
    return {
      label: "CRITICAL",
      className: "status-critical",
      color: "#ef4444",
      bgColor: "#fee2e2",
      dotColor: "#ef4444",
    };
  }

  if (summary.lowStock > 0) {
    return {
      label: "LOW STOCK",
      className: "status-lowstock",
      color: "#f59e0b",
      bgColor: "#fef3c7",
      dotColor: "#f59e0b",
    };
  }

  return {
    label: "AVAILABLE",
    className: "status-available",
    color: "#10b981",
    bgColor: "#d1fae5",
    dotColor: "#10b981",
  };
}

export function formatNumber(num: number): string {
  return num.toLocaleString("en-US");
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { 
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}
