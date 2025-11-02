import type { Rule, Trade } from "./types";

/**
 * RISK_PCT_LIMIT - High severity
 * Validates that risk percentage doesn't exceed 1.0%
 */
export const RISK_PCT_LIMIT: Rule = {
  code: "RISK_PCT_LIMIT",
  description:
    "Risk per trade should not exceed 1.0% to preserve capital and avoid overexposure",
  severity: "high",
  enabled: true,
  apply: (trade: Trade) => {
    const riskPct = trade.riskPerTradePct;
    if (riskPct > 1.0) {
      return {
        violated: true,
        message: `Risk per trade is ${riskPct}%, which exceeds the 1.0% limit`,
        suggestions: [
          "Reduce position size to bring risk per trade to 1.0% or lower",
          "Consider using a position size calculator",
        ],
      };
    }
    return { violated: false };
  },
};

/**
 * STOP_SIDE_OK - High severity
 * Validates that stop loss is on the correct side based on trade direction
 */
export const STOP_SIDE_OK: Rule = {
  code: "STOP_SIDE_OK",
  description:
    "Stop loss must be below entry for long trades and above entry for short trades",
  severity: "high",
  enabled: true,
  apply: (trade: Trade) => {
    const { side, entryPrice, stopPrice } = trade;

    if (side === "long" && stopPrice >= entryPrice) {
      return {
        violated: true,
        message: `Long trade has stop price (${stopPrice}) >= entry price (${entryPrice})`,
        suggestions: [
          "Place stop loss below entry price for long positions",
          "Review your trade setup and risk management plan",
        ],
      };
    }

    if (side === "short" && stopPrice <= entryPrice) {
      return {
        violated: true,
        message: `Short trade has stop price (${stopPrice}) <= entry price (${entryPrice})`,
        suggestions: [
          "Place stop loss above entry price for short positions",
          "Review your trade setup and risk management plan",
        ],
      };
    }

    return { violated: false };
  },
};

/**
 * RR_MIN - Low or Medium severity
 * Validates minimum risk-reward ratio
 */
export const RR_MIN: Rule = {
  code: "RR_MIN",
  description: "Planned risk-reward ratio should be at least 1.5:1",
  severity: "medium",
  enabled: true,
  apply: (trade: Trade) => {
    const { plannedRR } = trade;

    if (plannedRR === undefined) {
      return { violated: false };
    }

    if (plannedRR < 1.2) {
      return {
        violated: true,
        message: `Planned R:R of ${plannedRR} is below 1.2 (critical threshold)`,
        suggestions: [
          "Aim for at least 1.5:1 risk-reward ratio",
          "Consider adjusting take profit target or stop loss",
          "Low R:R trades require very high win rate to be profitable",
        ],
      };
    }

    if (plannedRR < 1.5) {
      return {
        violated: true,
        message: `Planned R:R of ${plannedRR} is below recommended 1.5`,
        suggestions: [
          "Consider improving R:R to 1.5:1 or higher",
          "Better R:R allows for lower win rate while remaining profitable",
        ],
      };
    }

    return { violated: false };
  },
};

// Update severity dynamically based on RR value
export const getRRMinWithDynamicSeverity = (trade: Trade): Rule => {
  const baseSeverity = trade.plannedRR && trade.plannedRR < 1.2 ? "medium" : "low";
  return {
    ...RR_MIN,
    severity: baseSeverity,
  };
};

/**
 * TP_DEFINED - Low severity
 * Validates that take profit is defined
 */
export const TP_DEFINED: Rule = {
  code: "TP_DEFINED",
  description: "Take profit should be defined for better trade planning",
  severity: "low",
  enabled: true,
  apply: (trade: Trade) => {
    if (trade.takeProfitPrice === undefined) {
      return {
        violated: true,
        message: "Take profit price is not defined",
        suggestions: [
          "Define a specific take profit target before entering the trade",
          "If using discretionary exits, document your exit criteria in notes",
          "Having a TP helps prevent emotional decision-making during the trade",
        ],
      };
    }
    return { violated: false };
  },
};

/**
 * PSYCHO_COMBO - Medium severity
 * Checks for problematic emotional state combined with poor planning
 */
export const PSYCHO_COMBO: Rule = {
  code: "PSYCHO_COMBO",
  description:
    "Trading with negative emotions (anxious/greed) combined with poor planning is high-risk",
  severity: "medium",
  enabled: true,
  apply: (trade: Trade) => {
    const { emotionAtEntry, plannedRR } = trade;

    const negativeEmotions = ["anxious", "greed"];
    const hasNegativeEmotion =
      emotionAtEntry && negativeEmotions.includes(emotionAtEntry);

    const poorPlanning = !plannedRR || plannedRR < 1.5;

    if (hasNegativeEmotion && poorPlanning) {
      return {
        violated: true,
        message: `Entering trade while feeling ${emotionAtEntry} with ${!plannedRR ? "no planned R:R" : `low R:R (${plannedRR})`}`,
        suggestions: [
          "Step away and journal about what's driving this trade decision",
          "Review your trading plan and ensure this trade meets your criteria",
          "Consider waiting until you're in a calmer emotional state",
          "Anxious or greedy feelings often lead to impulsive, poorly planned trades",
        ],
      };
    }

    return { violated: false };
  },
};

/**
 * POS_SIZE_SANITY - High severity
 * Validates position sizing against account balance and risk percentage
 */
export const POS_SIZE_SANITY: Rule = {
  code: "POS_SIZE_SANITY",
  description:
    "Position size should result in per-trade loss consistent with stated risk percentage",
  severity: "high",
  enabled: true,
  apply: (trade: Trade) => {
    const { positionSize, entryPrice, stopPrice, accountBalance, riskPerTradePct } =
      trade;

    const perTradeLoss = positionSize * Math.abs(entryPrice - stopPrice);
    const expectedRiskAmount = accountBalance * (riskPerTradePct / 100);
    const maxAcceptableLoss = expectedRiskAmount * 1.2; // 20% tolerance

    if (perTradeLoss > maxAcceptableLoss) {
      return {
        violated: true,
        message: `Position size results in ${perTradeLoss.toFixed(2)} potential loss, but risk tolerance is ${expectedRiskAmount.toFixed(2)} (max ${maxAcceptableLoss.toFixed(2)})`,
        suggestions: [
          `Reduce position size to match your ${riskPerTradePct}% risk per trade`,
          `Current position risks ${((perTradeLoss / accountBalance) * 100).toFixed(2)}% of account`,
          "Use a position size calculator: Position Size = (Account × Risk%) / (Entry - Stop)",
        ],
      };
    }

    return { violated: false };
  },
};

/**
 * All rules in the system
 */
export const ALL_RULES: Rule[] = [
  RISK_PCT_LIMIT,
  STOP_SIDE_OK,
  RR_MIN,
  TP_DEFINED,
  PSYCHO_COMBO,
  POS_SIZE_SANITY,
];

/**
 * Get all enabled rules
 */
export function getEnabledRules(): Rule[] {
  return ALL_RULES.filter((rule) => rule.enabled !== false);
}
