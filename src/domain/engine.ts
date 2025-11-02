import type { Trade, Evaluation, Rule, Grade, Violation } from "./types";
import { getEnabledRules, getRRMinWithDynamicSeverity } from "./rules";

/**
 * Calculate R-multiple for a trade
 */
export function calculateRMultiple(trade: Trade): number | undefined {
  const { side, entryPrice, stopPrice, takeProfitPrice } = trade;

  if (!takeProfitPrice) {
    return undefined;
  }

  if (side === "long") {
    const reward = takeProfitPrice - entryPrice;
    const risk = entryPrice - stopPrice;
    return risk > 0 ? reward / risk : undefined;
  } else {
    // short
    const reward = entryPrice - takeProfitPrice;
    const risk = stopPrice - entryPrice;
    return risk > 0 ? reward / risk : undefined;
  }
}

/**
 * Calculate risk metrics for a trade
 */
export function calculateMetrics(trade: Trade) {
  const riskPct = trade.riskPerTradePct;
  const riskAmount = trade.accountBalance * (riskPct / 100);
  const rMultiple = calculateRMultiple(trade);

  return {
    riskPct,
    riskAmount,
    rMultiple,
  };
}

/**
 * Calculate grade based on score
 */
export function calculateGrade(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

/**
 * Calculate score based on violations
 * Start at 100, deduct points per violation:
 * - high: 25 points
 * - medium: 15 points
 * - low: 5 points
 */
export function calculateScore(violations: Violation[]): number {
  const deductions = violations.reduce((total, violation) => {
    switch (violation.severity) {
      case "high":
        return total + 25;
      case "medium":
        return total + 15;
      case "low":
        return total + 5;
      default:
        return total;
    }
  }, 0);

  const score = 100 - deductions;
  return Math.max(0, Math.min(100, score)); // Clamp between 0-100
}

/**
 * Apply all enabled rules to a trade
 */
export function applyRules(
  trade: Trade,
  rules: Rule[] = getEnabledRules()
): Evaluation {
  const violations: Violation[] = [];
  const suggestions: string[] = [];
  const appliedRules: string[] = [];

  // Apply each rule
  for (const rule of rules) {
    // Special handling for RR_MIN to get dynamic severity
    const ruleToApply =
      rule.code === "RR_MIN" ? getRRMinWithDynamicSeverity(trade) : rule;

    appliedRules.push(ruleToApply.code);
    const result = ruleToApply.apply(trade);

    if (result.violated) {
      violations.push({
        code: ruleToApply.code,
        severity: ruleToApply.severity,
        message: result.message || `Rule ${ruleToApply.code} violated`,
      });

      if (result.suggestions) {
        suggestions.push(...result.suggestions);
      }
    }
  }

  const score = calculateScore(violations);
  const grade = calculateGrade(score);
  const metrics = calculateMetrics(trade);

  return {
    score,
    grade,
    violations,
    suggestions,
    metrics,
    appliedRules,
  };
}

/**
 * Evaluate a single trade
 */
export function evaluateTrade(trade: Trade): Evaluation {
  return applyRules(trade);
}

/**
 * Evaluate multiple trades
 */
export function evaluateTrades(trades: Trade[]): Evaluation[] {
  return trades.map(evaluateTrade);
}
