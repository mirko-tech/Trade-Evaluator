import { describe, it, expect } from "vitest";
import {
  calculateRMultiple,
  calculateMetrics,
  calculateGrade,
  calculateScore,
  evaluateTrade,
} from "@/domain/engine";
import type { Trade, Violation } from "@/domain/types";

const createBaseTrade = (overrides?: Partial<Trade>): Trade => ({
  id: "test-1",
  timestamp: "2025-01-01T12:00:00Z",
  symbol: "EURUSD",
  side: "long",
  accountBalance: 10000,
  riskPerTradePct: 1.0,
  positionSize: 100,
  entryPrice: 100,
  stopPrice: 99,
  takeProfitPrice: 102,
  strategyName: "Breakout",
  plannedRR: 2.0,
  emotionAtEntry: "calm",
  sleepHours: 8,
  notes: "Test trade",
  ...overrides,
});

describe("calculateRMultiple", () => {
  it("should calculate R-multiple for long trade", () => {
    const trade = createBaseTrade({
      side: "long",
      entryPrice: 100,
      stopPrice: 99,
      takeProfitPrice: 102,
    });
    const rMultiple = calculateRMultiple(trade);
    expect(rMultiple).toBe(2); // (102-100)/(100-99) = 2/1 = 2
  });

  it("should calculate R-multiple for short trade", () => {
    const trade = createBaseTrade({
      side: "short",
      entryPrice: 100,
      stopPrice: 102,
      takeProfitPrice: 98,
    });
    const rMultiple = calculateRMultiple(trade);
    expect(rMultiple).toBe(1); // (100-98)/(102-100) = 2/2 = 1
  });

  it("should return undefined when TP is not defined", () => {
    const trade = createBaseTrade({ takeProfitPrice: undefined });
    const rMultiple = calculateRMultiple(trade);
    expect(rMultiple).toBeUndefined();
  });
});

describe("calculateMetrics", () => {
  it("should calculate all metrics correctly", () => {
    const trade = createBaseTrade({
      accountBalance: 10000,
      riskPerTradePct: 1.5,
      entryPrice: 100,
      stopPrice: 99,
      takeProfitPrice: 103,
    });
    const metrics = calculateMetrics(trade);
    expect(metrics.riskPct).toBe(1.5);
    expect(metrics.riskAmount).toBe(150); // 10000 * 1.5 / 100
    expect(metrics.rMultiple).toBe(3); // (103-100)/(100-99) = 3
  });
});

describe("calculateGrade", () => {
  it("should return A for score >= 90", () => {
    expect(calculateGrade(100)).toBe("A");
    expect(calculateGrade(90)).toBe("A");
  });

  it("should return B for score >= 80", () => {
    expect(calculateGrade(85)).toBe("B");
    expect(calculateGrade(80)).toBe("B");
  });

  it("should return C for score >= 70", () => {
    expect(calculateGrade(75)).toBe("C");
    expect(calculateGrade(70)).toBe("C");
  });

  it("should return D for score >= 60", () => {
    expect(calculateGrade(65)).toBe("D");
    expect(calculateGrade(60)).toBe("D");
  });

  it("should return F for score < 60", () => {
    expect(calculateGrade(59)).toBe("F");
    expect(calculateGrade(0)).toBe("F");
  });
});

describe("calculateScore", () => {
  it("should start at 100 with no violations", () => {
    const score = calculateScore([]);
    expect(score).toBe(100);
  });

  it("should deduct 25 points for high severity", () => {
    const violations: Violation[] = [
      { code: "TEST", severity: "high", message: "Test" },
    ];
    const score = calculateScore(violations);
    expect(score).toBe(75);
  });

  it("should deduct 15 points for medium severity", () => {
    const violations: Violation[] = [
      { code: "TEST", severity: "medium", message: "Test" },
    ];
    const score = calculateScore(violations);
    expect(score).toBe(85);
  });

  it("should deduct 5 points for low severity", () => {
    const violations: Violation[] = [
      { code: "TEST", severity: "low", message: "Test" },
    ];
    const score = calculateScore(violations);
    expect(score).toBe(95);
  });

  it("should sum deductions for multiple violations", () => {
    const violations: Violation[] = [
      { code: "TEST1", severity: "high", message: "Test" },
      { code: "TEST2", severity: "medium", message: "Test" },
      { code: "TEST3", severity: "low", message: "Test" },
    ];
    const score = calculateScore(violations);
    expect(score).toBe(55); // 100 - 25 - 15 - 5 = 55
  });

  it("should clamp score to 0 minimum", () => {
    const violations: Violation[] = [
      { code: "TEST1", severity: "high", message: "Test" },
      { code: "TEST2", severity: "high", message: "Test" },
      { code: "TEST3", severity: "high", message: "Test" },
      { code: "TEST4", severity: "high", message: "Test" },
      { code: "TEST5", severity: "high", message: "Test" },
    ];
    const score = calculateScore(violations);
    expect(score).toBe(0); // Would be -25, clamped to 0
  });
});

describe("evaluateTrade", () => {
  it("should return high score for valid trade with 1 low violation", () => {
    const trade = createBaseTrade({
      riskPerTradePct: 0.5,
      entryPrice: 100,
      stopPrice: 99,
      takeProfitPrice: undefined, // Only TP_DEFINED violation (low)
      plannedRR: 2.0,
      emotionAtEntry: "calm",
      positionSize: 50,
    });
    const evaluation = evaluateTrade(trade);
    expect(evaluation.score).toBeGreaterThanOrEqual(85);
    expect(evaluation.score).toBeLessThanOrEqual(100);
    expect(evaluation.violations.length).toBe(1);
    expect(evaluation.violations[0].severity).toBe("low");
    expect(evaluation.grade).toMatch(/^[AB]$/);
  });

  it("should return low score for trade with high risk violation", () => {
    const trade = createBaseTrade({
      riskPerTradePct: 2.5, // RISK_PCT_LIMIT violation (high)
      positionSize: 100,
    });
    const evaluation = evaluateTrade(trade);
    expect(evaluation.score).toBeLessThanOrEqual(75);
    expect(evaluation.violations.some((v) => v.code === "RISK_PCT_LIMIT")).toBe(true);
  });

  it("should detect wrong stop side for long trade", () => {
    const trade = createBaseTrade({
      side: "long",
      entryPrice: 100,
      stopPrice: 101, // STOP_SIDE_OK violation (high)
      positionSize: 100,
    });
    const evaluation = evaluateTrade(trade);
    expect(evaluation.violations.some((v) => v.code === "STOP_SIDE_OK")).toBe(true);
    expect(evaluation.score).toBeLessThanOrEqual(75);
  });

  it("should detect missing TP with suggestion", () => {
    const trade = createBaseTrade({
      takeProfitPrice: undefined, // TP_DEFINED violation (low)
      positionSize: 100,
    });
    const evaluation = evaluateTrade(trade);
    expect(evaluation.violations.some((v) => v.code === "TP_DEFINED")).toBe(true);
    expect(evaluation.suggestions.length).toBeGreaterThan(0);
  });

  it("should detect emotion + low RR combo", () => {
    const trade = createBaseTrade({
      emotionAtEntry: "anxious",
      plannedRR: 1.0, // PSYCHO_COMBO violation (medium)
      positionSize: 100,
    });
    const evaluation = evaluateTrade(trade);
    expect(evaluation.violations.some((v) => v.code === "PSYCHO_COMBO")).toBe(true);
  });

  it("should include all applied rules", () => {
    const trade = createBaseTrade({ positionSize: 100 });
    const evaluation = evaluateTrade(trade);
    expect(evaluation.appliedRules.length).toBeGreaterThan(0);
    expect(evaluation.appliedRules).toContain("RISK_PCT_LIMIT");
    expect(evaluation.appliedRules).toContain("STOP_SIDE_OK");
  });
});
