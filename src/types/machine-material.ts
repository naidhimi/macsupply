export type MachineStatus = "running" | "stopped" | "warning";
export type MaterialStatus = "normal" | "low" | "critical";

export interface Material {
  id: string;
  name: string;
  buildingCurrent: number;
  buildingMax: number;
  storageQuantity: number;
  status: MaterialStatus;
}

export interface MachineMaterialCardProps {
  machineCode: string;
  machineName: string;
  department: string;
  location: string;
  status: MachineStatus;
  materials: Material[];
  criticalCount: number;
  lowStockCount: number;
  normalCount: number;
}

export interface StockStatProps {
  value: number;
  label: string;
  type: "critical" | "low" | "normal";
}

export interface MaterialRowProps {
  material: Material;
  showProgress: boolean;
}
