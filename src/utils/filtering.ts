/**
 * Machine Filtering Utilities
 * Provides functions for filtering machines by category, search, and combined criteria
 */

import type { Machine, CategoryConfig } from "../types/inventory";
import { calculateMachineMetrics } from "./stockCalculations";

/**
 * Filters machines by category
 * 
 * If category is null, returns all machines.
 * Otherwise, returns only machines where groupCode is in the category's groupCodes array.
 * 
 * @param machines - Array of machines to filter
 * @param category - Category config to filter by, or null for all machines
 * @returns Filtered array of machines
 * 
 * @example
 * const buildingMachines = filterByCategory(machines, buildingCategory)
 * // Returns only machines with groupCode in ["RTB"]
 */
export function filterByCategory(
  machines: Machine[],
  category: CategoryConfig | null
): Machine[] {
  if (category === null) {
    return machines;
  }

  return machines.filter((machine) =>
    category.groupCodes.includes(machine.groupCode)
  );
}

/**
 * Filters machines by search query
 * 
 * Performs case-insensitive matching against:
 * - Machine code (MCH-XXXX format)
 * - SKU identifier
 * - Stock status (NORMAL, LOW STOCK, CRITICAL)
 * - Priority classification (PRIORITY, BO, REGULAR)
 * 
 * If query is empty, returns all machines.
 * Returns machines matching ANY of these criteria (OR logic).
 * 
 * @param machines - Array of machines to filter
 * @param query - Search query string
 * @returns Filtered array of machines
 * 
 * @example
 * const results = filterBySearch(machines, "MCH-0001")
 * // Returns machines with code containing "MCH-0001"
 * 
 * const results2 = filterBySearch(machines, "CRITICAL")
 * // Returns machines with CRITICAL status
 */
export function filterBySearch(machines: Machine[], query: string): Machine[] {
  if (!query || query.trim() === "") {
    return machines;
  }

  const queryLower = query.toLowerCase();

  return machines.filter((machine) => {
    // Match machine code
    if (machine.code.toLowerCase().includes(queryLower)) {
      return true;
    }

    // Match SKU
    if (machine.sku.toLowerCase().includes(queryLower)) {
      return true;
    }

    // Match priority
    if (machine.priority.toLowerCase().includes(queryLower)) {
      return true;
    }

    // Match status (calculate status and compare)
    const metrics = calculateMachineMetrics(machine);
    if (metrics.stockStatus.toLowerCase().includes(queryLower)) {
      return true;
    }

    return false;
  });
}

/**
 * Filters machines by both category and search criteria
 * 
 * Applies category filter first, then applies search filter to result.
 * This implements AND logic: results must satisfy both category AND search conditions.
 * 
 * @param machines - Array of machines to filter
 * @param category - Category config to filter by, or null for all machines
 * @param query - Search query string
 * @returns Filtered array of machines
 * 
 * @example
 * const results = getFilteredMachines(machines, buildingCategory, "MCH-000")
 * // Returns machines from Building category that also match "MCH-000" search
 */
export function getFilteredMachines(
  machines: Machine[],
  category: CategoryConfig | null,
  query: string
): Machine[] {
  const afterCategory = filterByCategory(machines, category);
  const afterSearch = filterBySearch(afterCategory, query);
  return afterSearch;
}
