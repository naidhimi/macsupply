import api from "./api";
import type { Machine } from "../types/inventory";

export interface MachineFromAPI {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  groupCode: string;
  sku: string;
  priority: string;
  inBuilding: Array<{
    name: string;
    current: number;
    max?: number;
    unit: string;
  }>;
  inStorage: Array<{
    name: string;
    current: number;
    unit: string;
  }>;
}

export async function getMachines(): Promise<Machine[]> {
  try {
    const response = await api.get("/api/machines");
    const data = response.data.data || [];
    
    // Transform API response ke Machine type
    return data.map((machine: MachineFromAPI): Machine => ({
      id: machine.id,
      code: machine.code,
      name: machine.name,
      type: machine.type,
      status: (machine.status as "running" | "stopped" | "maintenance") || "running",
      groupCode: machine.groupCode,
      sku: machine.sku,
      priority: (machine.priority as "PRIORITY" | "BO" | "REGULAR") || "REGULAR",
      inBuilding: machine.inBuilding || [],
      inStorage: machine.inStorage || [],
    }));
  } catch (error) {
    console.error("Error fetching machines:", error);
    throw error;
  }
}