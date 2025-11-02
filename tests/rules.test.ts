import { describe, it, expect } from "vitest";
import {
  RISK_PCT_LIMIT,
  STOP_SIDE_OK,
  RR_MIN,
  TP_DEFINED,
  PSYCHO_COMBO,
  POS_SIZE_SANITY,
} from "@/domain/rules";
import type { Trade } from "@/domain/types";

const createBaseTrade = (overrides?: Partial<Trade>): Trade => ({
  id: "test-1",
  timestamp: "2025-01-01T12:00:00Z",
  symbol: "EURUSD",
  side: "long",
  accountBalance: 10000,
  riskPerTradePct: 1.0,
  positionSize: 1.0,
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

describe("RISK_PCT_LIMIT Rule", () => {
  it("should pass when risk is <= 1.0%", () => {
    const trade = createBaseTrade({ riskPerTradePct: 1.0 });
    const result = RISK_PCT_LIMIT.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail when risk is > 1.0%", () => {
    const trade = createBaseTrade({ riskPerTradePct: 2.5 });
    const result = RISK_PCT_LIMIT.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("2.5%");
    expect(result.suggestions).toBeDefined();
  });
});

describe("STOP_SIDE_OK Rule", () => {
  it("should pass for long trade with stop below entry", () => {
    const trade = createBaseTrade({ side: "long", entryPrice: 100, stopPrice: 99 });
    const result = STOP_SIDE_OK.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail for long trade with stop above entry", () => {
    const trade = createBaseTrade({ side: "long", entryPrice: 100, stopPrice: 101 });
    const result = STOP_SIDE_OK.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("Long trade");
  });

  it("should pass for short trade with stop above entry", () => {
    const trade = createBaseTrade({ side: "short", entryPrice: 100, stopPrice: 101 });
    const result = STOP_SIDE_OK.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail for short trade with stop below entry", () => {
    const trade = createBaseTrade({ side: "short", entryPrice: 100, stopPrice: 99 });
    const result = STOP_SIDE_OK.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("Short trade");
  });
});

describe("RR_MIN Rule", () => {
  it("should pass when plannedRR is >= 1.5", () => {
    const trade = createBaseTrade({ plannedRR: 2.0 });
    const result = RR_MIN.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail when plannedRR is < 1.5 but >= 1.2", () => {
    const trade = createBaseTrade({ plannedRR: 1.3 });
    const result = RR_MIN.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("1.3");
  });

  it("should fail when plannedRR is < 1.2", () => {
    const trade = createBaseTrade({ plannedRR: 1.0 });
    const result = RR_MIN.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("1");
  });

  it("should pass when plannedRR is not defined", () => {
    const trade = createBaseTrade({ plannedRR: undefined });
    const result = RR_MIN.apply(trade);
    expect(result.violated).toBe(false);
  });
});

describe("TP_DEFINED Rule", () => {
  it("should pass when takeProfitPrice is defined", () => {
    const trade = createBaseTrade({ takeProfitPrice: 105 });
    const result = TP_DEFINED.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail when takeProfitPrice is undefined", () => {
    const trade = createBaseTrade({ takeProfitPrice: undefined });
    const result = TP_DEFINED.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.suggestions).toBeDefined();
  });
});

describe("PSYCHO_COMBO Rule", () => {
  it("should pass with calm emotion and good planning", () => {
    const trade = createBaseTrade({ emotionAtEntry: "calm", plannedRR: 2.0 });
    const result = PSYCHO_COMBO.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail with anxious emotion and low RR", () => {
    const trade = createBaseTrade({ emotionAtEntry: "anxious", plannedRR: 1.0 });
    const result = PSYCHO_COMBO.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("anxious");
  });

  it("should fail with greed emotion and no plannedRR", () => {
    const trade = createBaseTrade({ emotionAtEntry: "greed", plannedRR: undefined });
    const result = PSYCHO_COMBO.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("greed");
  });

  it("should pass with anxious emotion but good RR", () => {
    const trade = createBaseTrade({ emotionAtEntry: "anxious", plannedRR: 2.0 });
    const result = PSYCHO_COMBO.apply(trade);
    expect(result.violated).toBe(false);
  });
});

describe("POS_SIZE_SANITY Rule", () => {
  it("should pass when position size matches risk parameters", () => {
    // Account: 10000, Risk: 1%, Expected risk amount: 100
    // Entry: 100, Stop: 99, Risk per unit: 1
    // Position size: 100 units => 100 * 1 = 100 loss (matches risk)
    const trade = createBaseTrade({
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 99,
    });
    const result = POS_SIZE_SANITY.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail when position size results in excessive loss", () => {
    // Account: 10000, Risk: 1%, Expected risk amount: 100 (max 120 with tolerance)
    // Entry: 100, Stop: 95, Risk per unit: 5
    // Position size: 100 units => 100 * 5 = 500 loss (exceeds 120)
    const trade = createBaseTrade({
      accountBalance: 10000,
      riskPerTradePct: 1.0,
      positionSize: 100,
      entryPrice: 100,
      stopPrice: 95,
    });
    const result = POS_SIZE_SANITY.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("500");
    expect(result.suggestions).toBeDefined();
  });
});
