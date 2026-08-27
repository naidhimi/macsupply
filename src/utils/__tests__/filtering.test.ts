import { describe, it, expect } from "vitest";
import {
  filterByCategory,
  filterBySearch,
  getFilteredMachines,
} from "../filtering";
import type { Machine, CategoryConfig } from "../../types/inventory";

// Helper to create test machines
const createTestMachine = (overrides: Partial<Machine> = {}): Machine => ({
  id: "1",
  code: "MCH-0001",
  name: "Test Machine",
  type: "Type",
  status: "running",
  groupCode: "RTB",
  sku: "SKU-00001",
  priority: "PRIORITY",
  inBuilding: [{ name: "Material A", current: 500, max: 1000, unit: "kg" }],
  inStorage: [],
  ...overrides,
});

describe("filterByCategory", () => {
  it("should return all machines when category is null", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", groupCode: "RTB" }),
      createTestMachine({ code: "MCH-0002", groupCode: "RTC" }),
      createTestMachine({ code: "MCH-0003", groupCode: "RTE" }),
    ];

    const result = filterByCategory(machines, null);

    expect(result).toHaveLength(3);
    expect(result).toEqual(machines);
  });

  it("should filter machines by single group code", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", groupCode: "RTB" }),
      createTestMachine({ code: "MCH-0002", groupCode: "RTC" }),
      createTestMachine({ code: "MCH-0003", groupCode: "RTB" }),
    ];

    const buildingCategory: CategoryConfig = {
      name: "Building",
      groupCodes: ["RTB"],
      id: "building",
    };

    const result = filterByCategory(machines, buildingCategory);

    expect(result).toHaveLength(2);
    expect(result.every((m) => m.groupCode === "RTB")).toBe(true);
  });

  it("should filter machines by multiple group codes", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", groupCode: "RTB" }),
      createTestMachine({ code: "MCH-0002", groupCode: "RTC" }),
      createTestMachine({ code: "MCH-0003", groupCode: "RTE" }),
      createTestMachine({ code: "MCH-0004", groupCode: "RTL" }),
    ];

    const material1Category: CategoryConfig = {
      name: "Material 1",
      groupCodes: ["RTE", "RTL"],
      id: "material1",
    };

    const result = filterByCategory(machines, material1Category);

    expect(result).toHaveLength(2);
    expect(result.every((m) => ["RTE", "RTL"].includes(m.groupCode))).toBe(true);
  });

  it("should return empty array when no machines match category", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", groupCode: "RTB" }),
      createTestMachine({ code: "MCH-0002", groupCode: "RTB" }),
    ];

    const curingCategory: CategoryConfig = {
      name: "Curing",
      groupCodes: ["RTC"],
      id: "curing",
    };

    const result = filterByCategory(machines, curingCategory);

    expect(result).toHaveLength(0);
  });
});

describe("filterBySearch", () => {
  it("should return all machines when query is empty", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001" }),
      createTestMachine({ code: "MCH-0002" }),
    ];

    expect(filterBySearch(machines, "")).toHaveLength(2);
    expect(filterBySearch(machines, "   ")).toHaveLength(2);
  });

  it("should match machine code (case-insensitive)", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001" }),
      createTestMachine({ code: "MCH-0002" }),
      createTestMachine({ code: "MCH-0003" }),
    ];

    expect(filterBySearch(machines, "MCH-0001")).toHaveLength(1);
    expect(filterBySearch(machines, "mch-0001")).toHaveLength(1);
    expect(filterBySearch(machines, "MCH-000")).toHaveLength(3);
  });

  it("should match SKU (case-insensitive)", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", sku: "SKU-00001" }),
      createTestMachine({ code: "MCH-0002", sku: "SKU-00002" }),
      createTestMachine({ code: "MCH-0003", sku: "SKU-SPECIAL" }),
    ];

    expect(filterBySearch(machines, "SKU-00001")).toHaveLength(1);
    expect(filterBySearch(machines, "sku-00001")).toHaveLength(1);
    expect(filterBySearch(machines, "SPECIAL")).toHaveLength(1);
  });

  it("should match priority (case-insensitive)", () => {
    const machines = [
      createTestMachine({ priority: "PRIORITY" }),
      createTestMachine({ priority: "BO" }),
      createTestMachine({ priority: "REGULAR" }),
    ];

    expect(filterBySearch(machines, "PRIORITY")).toHaveLength(1);
    expect(filterBySearch(machines, "priority")).toHaveLength(1);
    expect(filterBySearch(machines, "REGULAR")).toHaveLength(1);
    expect(filterBySearch(machines, "BO")).toHaveLength(1);
  });

  it("should match stock status (case-insensitive)", () => {
    const machines = [
      createTestMachine({
        code: "MCH-0001",
        inBuilding: [{ name: "Mat", current: 100, max: 500, unit: "kg" }], // 20% CRITICAL
      }),
      createTestMachine({
        code: "MCH-0002",
        inBuilding: [{ name: "Mat", current: 300, max: 500, unit: "kg" }], // 60% NORMAL
      }),
    ];

    const critical = filterBySearch(machines, "CRITICAL");
    const normal = filterBySearch(machines, "NORMAL");

    expect(critical).toHaveLength(1);
    expect(critical[0].code).toBe("MCH-0001");

    expect(normal).toHaveLength(1);
    expect(normal[0].code).toBe("MCH-0002");
  });

  it("should use OR logic (match any criteria)", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", sku: "SKU-SPECIAL" }),
      createTestMachine({ code: "MCH-0002", sku: "SKU-00002" }),
    ];

    // Should match first machine by code
    const byCode = filterBySearch(machines, "MCH-0001");
    expect(byCode).toHaveLength(1);

    // Should match first machine by SKU
    const bySku = filterBySearch(machines, "SPECIAL");
    expect(bySku).toHaveLength(1);

    // Should match both if either matches
    const byPrefix = filterBySearch(machines, "MCH-000");
    expect(byPrefix).toHaveLength(2);
  });
});

describe("getFilteredMachines", () => {
  it("should apply category and search filters with AND logic", () => {
    const machines = [
      createTestMachine({
        code: "MCH-0001",
        groupCode: "RTB",
        sku: "SKU-00001",
      }),
      createTestMachine({
        code: "MCH-0002",
        groupCode: "RTC",
        sku: "SKU-00002",
      }),
      createTestMachine({
        code: "MCH-0003",
        groupCode: "RTB",
        sku: "SKU-00003",
      }),
    ];

    const buildingCategory: CategoryConfig = {
      name: "Building",
      groupCodes: ["RTB"],
      id: "building",
    };

    // Only building machines
    const categoryOnly = getFilteredMachines(machines, buildingCategory, "");
    expect(categoryOnly).toHaveLength(2);

    // Building machines matching search
    const combined = getFilteredMachines(machines, buildingCategory, "MCH-0001");
    expect(combined).toHaveLength(1);
    expect(combined[0].code).toBe("MCH-0001");
  });

  it("should apply search filter only when category is null", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", groupCode: "RTB" }),
      createTestMachine({ code: "MCH-0002", groupCode: "RTC" }),
      createTestMachine({ code: "MCH-0003", groupCode: "RTB" }),
    ];

    const bySearch = getFilteredMachines(machines, null, "MCH-0001");
    expect(bySearch).toHaveLength(1);
    expect(bySearch[0].code).toBe("MCH-0001");
  });

  it("should return empty array when no machines match both filters", () => {
    const machines = [
      createTestMachine({ code: "MCH-0001", groupCode: "RTB" }),
      createTestMachine({ code: "MCH-0002", groupCode: "RTC" }),
    ];

    const buildingCategory: CategoryConfig = {
      name: "Building",
      groupCodes: ["RTB"],
      id: "building",
    };

    // Building machines don't contain "MCH-0002"
    const result = getFilteredMachines(machines, buildingCategory, "MCH-0002");
    expect(result).toHaveLength(0);
  });

  it("should handle complex filter combinations", () => {
    const machines = [
      createTestMachine({
        code: "MCH-0001",
        groupCode: "RTB",
        priority: "PRIORITY",
        sku: "SKU-CRITICAL",
      }),
      createTestMachine({
        code: "MCH-0002",
        groupCode: "RTC",
        priority: "REGULAR",
        sku: "SKU-NORMAL",
      }),
      createTestMachine({
        code: "MCH-0003",
        groupCode: "RTB",
        priority: "BO",
        sku: "SKU-OTHER",
      }),
    ];

    const buildingCategory: CategoryConfig = {
      name: "Building",
      groupCodes: ["RTB"],
      id: "building",
    };

    // Building + priority search
    const priorityBuilding = getFilteredMachines(machines, buildingCategory, "PRIORITY");
    expect(priorityBuilding).toHaveLength(1);
    expect(priorityBuilding[0].code).toBe("MCH-0001");

    // Building + SKU search
    const skuBuilding = getFilteredMachines(machines, buildingCategory, "SKU-OTHER");
    expect(skuBuilding).toHaveLength(1);
    expect(skuBuilding[0].code).toBe("MCH-0003");
  });
});
