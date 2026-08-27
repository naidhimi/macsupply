/**
 * Data Validation Utilities
 * 
 * This module provides validation and type-guard functions for ensuring data integrity
 * across the inventory management system.
 * 
 * Re-exports core validation functions from stockCalculations for convenience.
 */

export { validateMachine, getStockStatus } from "./stockCalculations";

/**
 * Re-export the core validation functions for easy access
 * 
 * validateMachine(machine: any): machine is Machine
 * - Check required fields: id, code, groupCode, inBuilding, inStorage arrays
 * - Ensure arrays are valid Machine structures
 * - Return type guard boolean
 * 
 * getStockStatus(percentage: number): StockStatus
 * - Return CRITICAL for 0-20
 * - Return LOW STOCK for 21-50
 * - Return NORMAL for 51-100
 */
