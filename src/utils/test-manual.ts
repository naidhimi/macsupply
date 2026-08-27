// Manual test of utility functions
import { machines } from "../data/mockData";
import {
  calculateStockPercentage,
  getStockStatus,
  calculateMachineMetrics,
  calculateSummary,
  validateMachine,
} from "./stockCalculations";
import {
  filterByCategory,
  filterBySearch,
  getFilteredMachines,
} from "./filtering";
import type { CategoryConfig } from "../types/inventory";

console.log("=== Testing calculateStockPercentage ===");
console.log("75/100 =", calculateStockPercentage(75, 100), "(expect 75)");
console.log("50/200 =", calculateStockPercentage(50, 200), "(expect 25)");
console.log("100/0 =", calculateStockPercentage(100, 0), "(expect 0)");
console.log("-10/100 =", calculateStockPercentage(-10, 100), "(expect 0)");

console.log("\n=== Testing getStockStatus ===");
console.log("15% =", getStockStatus(15), "(expect CRITICAL)");
console.log("35% =", getStockStatus(35), "(expect LOW STOCK)");
console.log("75% =", getStockStatus(75), "(expect NORMAL)");

console.log("\n=== Testing validateMachine ===");
console.log("Machine 1 valid:", validateMachine(machines[0]), "(expect true)");
console.log("Invalid object:", validateMachine({}), "(expect false)");

console.log("\n=== Testing calculateMachineMetrics ===");
const machine1 = machines[0];
const metrics1 = calculateMachineMetrics(machine1);
console.log("Machine:", machine1.code);
console.log("  Group Code:", metrics1.machineGroupCode);
console.log("  Minimum %:", metrics1.minimumPercentage);
console.log("  Status:", metrics1.stockStatus);
console.log("  All percentages:", metrics1.allPercentages.length, "materials");

console.log("\n=== Testing calculateSummary ===");
const summary = calculateSummary(machines);
console.log("Total machines:", summary.total);
console.log("Normal:", summary.normal);
console.log("Low Stock:", summary.lowStock);
console.log("Critical:", summary.critical);
console.log("Total = Normal + Low + Critical:", summary.total === (summary.normal + summary.lowStock + summary.critical));

console.log("\n=== Testing filterByCategory ===");
const buildingCategory: CategoryConfig = {
  name: "Building",
  groupCodes: ["RTB"],
  id: "building",
};
const buildingMachines = filterByCategory(machines, buildingCategory);
console.log("Building machines count:", buildingMachines.length);
console.log("All are RTB:", buildingMachines.every((m) => m.groupCode === "RTB"));

console.log("\n=== Testing filterBySearch ===");
const search1 = filterBySearch(machines, "MCH-0001");
console.log("Search 'MCH-0001':", search1.length, "results");
const search2 = filterBySearch(machines, "CRITICAL");
console.log("Search 'CRITICAL':", search2.length, "results");

console.log("\n=== Testing getFilteredMachines ===");
const combined = getFilteredMachines(machines, buildingCategory, "");
console.log("Building + empty search:", combined.length, "machines");
const combined2 = getFilteredMachines(machines, buildingCategory, "MCH");
console.log("Building + 'MCH' search:", combined2.length, "machines");

console.log("\n✓ All manual tests completed");
