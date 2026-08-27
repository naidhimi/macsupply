/**
 * Stock Calculations Utility
 * Provides functions for calculating stock percentages and related metrics
 */

import type {
  Machine,
  StockStatus,
  StockPercentage,
  MachineStockMetrics,
  SummaryStats,
} from "../types/inventory";

/**
 * Calculates the stock percentage based on current and maximum values
 * 
 * @param current - Current stock quantity
 * @param max - Maximum stock capacity
 * @returns Percentage as a whole number (0-100), or 0 if unable to calculate
 * 
 * @example
 * calculateStockPercentage(75, 100) // Returns 75
 * calculateStockPercentage(50, 200) // Returns 25
 * calculateStockPercentage(100, 0) // Returns 0 (max is zero)
 * calculateStockPercentage(-10, 100) // Returns 0 (negative current)
 */
export function calculateStockPercentage(
  current: number,
  max: number | undefined
): number {
  // Handle edge cases
  if (max === undefined || max === 0) {
    return 0;
  }

  if (current < 0) {
    return 0;
  }

  // Calculate percentage and round to nearest integer
  const percentage = (current / max) * 100;
  return Math.round(percentage);
}

/**
 * Determines the stock status based on percentage
 * 
 * @param percentage - Stock percentage (0-100)
 * @returns Stock status: CRITICAL (0-20%), LOW STOCK (21-50%), or NORMAL (51-100%)
 * 
 * @example
 * getStockStatus(15) // Returns "CRITICAL"
 * getStockStatus(35) // Returns "LOW STOCK"
 * getStockStatus(75) // Returns "NORMAL"
 */
export function getStockStatus(percentage: number): StockStatus {
  if (percentage <= 20) {
    return "CRITICAL";
  } else if (percentage <= 50) {
    return "LOW STOCK";
  } else {
    return "NORMAL";
  }
}

/**
 * Validates if an object is a valid Machine
 * 
 * @param machine - Object to validate
 * @returns Type guard boolean
 * 
 * @example
 * if (validateMachine(data)) {
 *   // data is now typed as Machine
 * }
 */
export function validateMachine(machine: any): machine is Machine {
  if (!machine || typeof machine !== "object") {
    return false;
  }

  return (
    typeof machine.id === "string" &&
    typeof machine.code === "string" &&
    typeof machine.groupCode === "string" &&
    typeof machine.sku === "string" &&
    typeof machine.priority === "string" &&
    Array.isArray(machine.inBuilding) &&
    Array.isArray(machine.inStorage)
  );
}

/**
 * Calculates stock metrics for a machine including minimum percentage and status
 * 
 * For each material in machine.inBuilding with a defined max value:
 * - Calculate percentage: (current / max) × 100
 * - Collect all valid percentages
 * - Find minimum percentage using Math.min
 * - Determine status based on minimum
 * 
 * @param machine - Machine object to calculate metrics for
 * @returns MachineStockMetrics with minimumPercentage, stockStatus, and allPercentages
 * 
 * @example
 * const metrics = calculateMachineMetrics(machine)
 * // Returns { machineCode: "MCH-0001", machineGroupCode: "RTB", minimumPercentage: 48, stockStatus: "LOW STOCK", allPercentages: [...] }
 */
export function calculateMachineMetrics(
  machine: Machine
): MachineStockMetrics {
  const percentages: StockPercentage[] = [];

  // Calculate percentages for each material with a defined max
  for (const material of machine.inBuilding) {
    if (material.max !== undefined && material.max > 0) {
      const percentage = calculateStockPercentage(material.current, material.max);
      percentages.push({
        materialName: material.name,
        percentage,
        status: getStockStatus(percentage),
      });
    }
  }

  // Find minimum percentage, default to 0 if no valid materials
  const minimumPercentage =
    percentages.length > 0 ? Math.min(...percentages.map((p) => p.percentage)) : 0;

  // Determine status based on minimum percentage
  const stockStatus = getStockStatus(minimumPercentage);

  return {
    machineCode: machine.code,
    machineGroupCode: machine.groupCode,
    minimumPercentage,
    stockStatus,
    allPercentages: percentages,
  };
}

/**
 * Calculates summary statistics for an array of machines
 * 
 * Counts machines by their minimum stock percentage status:
 * - total: total count of machines
 * - normal: 51-100%
 * - lowStock: 21-50%
 * - critical: 0-20%
 * 
 * @param machines - Array of machines to summarize
 * @returns SummaryStats with counts for each category
 * 
 * @example
 * const stats = calculateSummary(filteredMachines)
 * // Returns { total: 10, normal: 6, lowStock: 2, critical: 2 }
 */
export function calculateSummary(machines: Machine[]): SummaryStats {
  let total = 0;
  let critical = 0;
  let lowStock = 0;
  let normal = 0;

  for (const machine of machines) {
    const metrics = calculateMachineMetrics(machine);
    total++;

    if (metrics.stockStatus === "CRITICAL") {
      critical++;
    } else if (metrics.stockStatus === "LOW STOCK") {
      lowStock++;
    } else {
      normal++;
    }
  }

  return {
    total,
    critical,
    lowStock,
    normal,
  };
}
