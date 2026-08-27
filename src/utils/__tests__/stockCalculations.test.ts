import { describe, it, expect } from "vitest";
import {
  calculateStockPercentage,
  getStockStatus,
  validateMachine,
  calculateMachineMetrics,
  calculateSummary,
} from "../stockCalculations";
import type { Machine } from "../../types/inventory";

describe("calculateStockPercentage", () => {
  it("should calculate percentage correctly", () => {
    expect(calculateStockPercentage(75, 100)).toBe(75);
    expect(calculateStockPercentage(50, 200)).toBe(25);
    expect(calculateStockPercentage(0, 100)).toBe(0);
    expect(calculateStockPercentage(100, 100)).toBe(100);
  });

  it("should handle max of 0", () => {
    expect(calculateStockPercentage(100, 0)).toBe(0);
    expect(calculateStockPercentage(50, 0)).toBe(0);
  });

  it("should handle undefined max", () => {
    expect(calculateStockPercentage(100, undefined)).toBe(0);
    expect(calculateStockPercentage(50, undefined)).toBe(0);
  });

  it("should handle negative current", () => {
    expect(calculateStockPercentage(-10, 100)).toBe(0);
    expect(calculateStockPercentage(-50, 200)).toBe(0);
  });

  it("should round to nearest integer", () => {
    expect(calculateStockPercentage(1, 3)).toBe(33); // 33.333...
    expect(calculateStockPercentage(2, 3)).toBe(67); // 66.666...
  });
});

describe("getStockStatus", () => {
  it("should return CRITICAL for 0-20%", () => {
    expect(getStockStatus(0)).toBe("CRITICAL");
    expect(getStockStatus(10)).toBe("CRITICAL");
    expect(getStockStatus(20)).toBe("CRITICAL");
  });

  it("should return LOW STOCK for 21-50%", () => {
    expect(getStockStatus(21)).toBe("LOW STOCK");
    expect(getStockStatus(35)).toBe("LOW STOCK");
    expect(getStockStatus(50)).toBe("LOW STOCK");
  });

  it("should return NORMAL for 51-100%", () => {
    expect(getStockStatus(51)).toBe("NORMAL");
    expect(getStockStatus(75)).toBe("NORMAL");
    expect(getStockStatus(100)).toBe("NORMAL");
  });
});

describe("validateMachine", () => {
  it("should validate a correct machine", () => {
    const validMachine: Machine = {
      id: "1",
      code: "MCH-0001",
      name: "Test Machine",
      type: "Type",
      status: "running",
      groupCode: "RTB",
      sku: "SKU-001",
      priority: "PRIORITY",
      inBuilding: [],
      inStorage: [],
    };
    expect(validateMachine(validMachine)).toBe(true);
  });

  it("should reject machines with missing fields", () => {
    const invalidMachine = {
      id: "1",
      code: "MCH-0001",
      // Missing other required fields
    };
    expect(validateMachine(invalidMachine)).toBe(false);
  });

  it("should reject non-object values", () => {
    expect(validateMachine(null)).toBe(false);
    expect(validateMachine(undefined)).toBe(false);
    expect(validateMachine("string")).toBe(false);
  });

  it("should reject invalid array types", () => {
    const invalidMachine = {
      id: "1",
      code: "MCH-0001",
      groupCode: "RTB",
      sku: "SKU-001",
      priority: "PRIORITY",
      inBuilding: "not an array",
      inStorage: [],
    };
    expect(validateMachine(invalidMachine)).toBe(false);
  });
});

describe("calculateMachineMetrics", () => {
  it("should calculate metrics for machine with materials", () => {
    const machine: Machine = {
      id: "1",
      code: "MCH-0001",
      name: "Test Machine",
      type: "Type",
      status: "running",
      groupCode: "RTB",
      sku: "SKU-001",
      priority: "PRIORITY",
      inBuilding: [
        { name: "Material A", current: 750, max: 1000, unit: "kg" },
        { name: "Material B", current: 250, max: 500, unit: "kg" },
      ],
      inStorage: [],
    };

    const metrics = calculateMachineMetrics(machine);

    expect(metrics.machineCode).toBe("MCH-0001");
    expect(metrics.machineGroupCode).toBe("RTB");
    expect(metrics.minimumPercentage).toBe(50); // min(75, 50) = 50
    expect(metrics.stockStatus).toBe("LOW STOCK");
    expect(metrics.allPercentages).toHaveLength(2);
  });

  it("should skip materials without max", () => {
    const machine: Machine = {
      id: "1",
      code: "MCH-0001",
      name: "Test Machine",
      type: "Type",
      status: "running",
      groupCode: "RTB",
      sku: "SKU-001",
      priority: "PRIORITY",
      inBuilding: [
        { name: "Material A", current: 100, max: 200, unit: "kg" },
        { name: "Material B", current: 150, unit: "kg" }, // No max
      ],
      inStorage: [],
    };

    const metrics = calculateMachineMetrics(machine);

    expect(metrics.minimumPercentage).toBe(50);
    expect(metrics.allPercentages).toHaveLength(1);
  });

  it("should handle machine with no valid materials", () => {
    const machine: Machine = {
      id: "1",
      code: "MCH-0001",
      name: "Test Machine",
      type: "Type",
      status: "running",
      groupCode: "RTB",
      sku: "SKU-001",
      priority: "PRIORITY",
      inBuilding: [
        { name: "Material A", current: 100, unit: "kg" }, // No max
      ],
      inStorage: [],
    };

    const metrics = calculateMachineMetrics(machine);

    expect(metrics.minimumPercentage).toBe(0);
    expect(metrics.stockStatus).toBe("CRITICAL");
    expect(metrics.allPercentages).toHaveLength(0);
  });

  it("should determine correct status for minimum percentage", () => {
    // Test CRITICAL (0-20)
    let machine: Machine = {
      id: "1",
      code: "MCH-0001",
      name: "Test",
      type: "Type",
      status: "running",
      groupCode: "RTB",
      sku: "SKU-001",
      priority: "PRIORITY",
      inBuilding: [{ name: "Material A", current: 100, max: 1000, unit: "kg" }],
      inStorage: [],
    };
    expect(calculateMachineMetrics(machine).stockStatus).toBe("CRITICAL");

    // Test LOW STOCK (21-50)
    machine.inBuilding = [{ name: "Material A", current: 300, max: 1000, unit: "kg" }];
    expect(calculateMachineMetrics(machine).stockStatus).toBe("LOW STOCK");

    // Test NORMAL (51-100)
    machine.inBuilding = [{ name: "Material A", current: 800, max: 1000, unit: "kg" }];
    expect(calculateMachineMetrics(machine).stockStatus).toBe("NORMAL");
  });
});

describe("calculateSummary", () => {
  it("should calculate correct counts for machines", () => {
    const machines: Machine[] = [
      {
        id: "1",
        code: "MCH-0001",
        name: "Test 1",
        type: "Type",
        status: "running",
        groupCode: "RTB",
        sku: "SKU-001",
        priority: "PRIORITY",
        inBuilding: [{ name: "Material", current: 100, max: 500, unit: "kg" }], // 20% CRITICAL
        inStorage: [],
      },
      {
        id: "2",
        code: "MCH-0002",
        name: "Test 2",
        type: "Type",
        status: "running",
        groupCode: "RTC",
        sku: "SKU-002",
        priority: "PRIORITY",
        inBuilding: [{ name: "Material", current: 250, max: 500, unit: "kg" }], // 50% LOW STOCK
        inStorage: [],
      },
      {
        id: "3",
        code: "MCH-0003",
        name: "Test 3",
        type: "Type",
        status: "running",
        groupCode: "RTE",
        sku: "SKU-003",
        priority: "PRIORITY",
        inBuilding: [{ name: "Material", current: 400, max: 500, unit: "kg" }], // 80% NORMAL
        inStorage: [],
      },
    ];

    const summary = calculateSummary(machines);

    expect(summary.total).toBe(3);
    expect(summary.critical).toBe(1);
    expect(summary.lowStock).toBe(1);
    expect(summary.normal).toBe(1);
    expect(summary.total).toBe(summary.critical + summary.lowStock + summary.normal);
  });

  it("should handle empty machine array", () => {
    const summary = calculateSummary([]);

    expect(summary.total).toBe(0);
    expect(summary.critical).toBe(0);
    expect(summary.lowStock).toBe(0);
    expect(summary.normal).toBe(0);
  });

  it("should verify total equals sum of categories", () => {
    const machines: Machine[] = Array.from({ length: 10 }, (_, i) => ({
      id: `${i}`,
      code: `MCH-000${i}`,
      name: `Test ${i}`,
      type: "Type",
      status: "running",
      groupCode: "RTB",
      sku: `SKU-00${i}`,
      priority: "PRIORITY",
      inBuilding: [
        {
          name: "Material",
          current: Math.floor(Math.random() * 100),
          max: 100,
          unit: "kg",
        },
      ],
      inStorage: [],
    }));

    const summary = calculateSummary(machines);

    expect(summary.total).toBe(10);
    expect(summary.total).toBe(summary.critical + summary.lowStock + summary.normal);
  });
});
