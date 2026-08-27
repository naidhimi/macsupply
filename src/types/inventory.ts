export type MaterialStatus = "critical" | "low" | "normal" | "overstock";
export type MachineStatus = "running" | "stopped" | "maintenance";
export type PriorityClassification = "PRIORITY" | "BO" | "REGULAR";
export type StockStatus = "NORMAL" | "LOW STOCK" | "CRITICAL";

export interface Material {
  name: string;
  current: number;
  max?: number;
  unit: string;
  status?: MaterialStatus;
}

export interface Machine {
  id: string;
  code: string;
  name: string;
  type: string;
  status: MachineStatus;
  groupCode: string;
  sku: string;
  priority: PriorityClassification;
  inBuilding: Material[];
  inStorage: Material[];
}

export interface StatusSummary {
  critical: number;
  lowStock: number;
  normal: number;
}

// Utility types for stock calculations
export interface StockPercentage {
  materialName: string;
  percentage: number;
  status: StockStatus;
}

export interface MachineStockMetrics {
  machineCode: string;
  machineGroupCode: string;
  minimumPercentage: number;
  stockStatus: StockStatus;
  allPercentages: StockPercentage[];
}

export interface SummaryStats {
  total: number;
  normal: number;
  lowStock: number;
  critical: number;
}

export interface CategoryConfig {
  name: string;
  groupCodes: string[];
  id: "building" | "curing" | "material1" | "material2";
}
