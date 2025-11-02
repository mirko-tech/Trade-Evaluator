import { describe, it, expect } from "vitest";
import { TradeZ } from "@/src/lib/zodSchemas";

describe("Trade Schema Validation", () => {
  it("should validate a valid trade", () => {
    const validTrade = {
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
    };

    const result = TradeZ.safeParse(validTrade);
    expect(result.success).toBe(true);
  });

  it("should reject trade with invalid riskPerTradePct", () => {
    const invalidTrade = {
      id: "test-1",
      timestamp: "2025-01-01T12:00:00Z",
      symbol: "EURUSD",
      side: "long",
      accountBalance: 10000,
      riskPerTradePct: 10.0, // > 5, should fail
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
    };

    const result = TradeZ.safeParse(invalidTrade);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((issue) => issue.path.includes("riskPerTradePct"))
      ).toBe(true);
    }
  });

  it("should reject trade with invalid timestamp", () => {
    const invalidTrade = {
      id: "test-1",
      timestamp: "invalid-date",
      symbol: "EURUSD",
      side: "long",
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
    };

    const result = TradeZ.safeParse(invalidTrade);
    expect(result.success).toBe(false);
  });

  it("should reject trade with empty symbol", () => {
    const invalidTrade = {
      id: "test-1",
      timestamp: "2025-01-01T12:00:00Z",
      symbol: "",
      side: "long",
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
    };

    const result = TradeZ.safeParse(invalidTrade);
    expect(result.success).toBe(false);
  });

  it("should reject trade with invalid side", () => {
    const invalidTrade = {
      id: "test-1",
      timestamp: "2025-01-01T12:00:00Z",
      symbol: "EURUSD",
      side: "invalid",
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
    };

    const result = TradeZ.safeParse(invalidTrade);
    expect(result.success).toBe(false);
  });

  it("should accept optional fields", () => {
    const validTrade = {
      id: "test-1",
      timestamp: "2025-01-01T12:00:00Z",
      symbol: "EURUSD",
      side: "long",
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
      takeProfitPrice: 105,
      plannedRR: 2.0,
      emotionAtEntry: "calm",
      sleepHours: 8,
      notes: "Test note",
    };

    const result = TradeZ.safeParse(validTrade);
    expect(result.success).toBe(true);
  });

  it("should reject negative accountBalance", () => {
    const invalidTrade = {
      id: "test-1",
      timestamp: "2025-01-01T12:00:00Z",
      symbol: "EURUSD",
      side: "long",
      accountBalance: -1000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
    };

    const result = TradeZ.safeParse(invalidTrade);
    expect(result.success).toBe(false);
  });

  it("should reject negative positionSize", () => {
    const invalidTrade = {
      id: "test-1",
      timestamp: "2025-01-01T12:00:00Z",
      symbol: "EURUSD",
      side: "long",
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: -100,
      entryPrice: 100,
      stopPrice: 99,
      strategyName: "Test",
    };

    const result = TradeZ.safeParse(invalidTrade);
    expect(result.success).toBe(false);
  });
});
