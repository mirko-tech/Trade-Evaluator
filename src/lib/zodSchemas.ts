import { z } from "zod";

export const TradeZ = z.object({
  id: z.string(),
  timestamp: z.string().datetime(),
  symbol: z.string().min(1, "Symbol must not be empty"),
  side: z.enum(["long", "short"]),
  accountBalance: z.number().positive("Account balance must be greater than 0"),
  riskPerTradePct: z
    .number()
    .min(0, "Risk per trade percentage must be >= 0")
    .max(5, "Risk per trade percentage must be <= 5"),
  positionSize: z.number().positive("Position size must be greater than 0"),
  entryPrice: z.number().positive("Entry price must be greater than 0"),
  stopPrice: z.number().positive("Stop price must be greater than 0"),
  takeProfitPrice: z
    .number()
    .positive("Take profit price must be greater than 0")
    .optional(),
  strategyName: z.string(),
  plannedRR: z.number().positive("Planned R:R must be greater than 0").optional(),
  maxConsecutiveTradesPlanned: z
    .number()
    .positive("Max consecutive trades must be greater than 0")
    .optional(),
  emotionAtEntry: z.enum(["calm", "anxious", "fear", "greed", "bored"]).optional(),
  sleepHours: z.number().min(0, "Sleep hours must be >= 0").optional(),
  notes: z.string().optional(),
});

export const ViolationZ = z.object({
  code: z.string(),
  severity: z.enum(["low", "medium", "high"]),
  message: z.string(),
});

export const EvaluationZ = z.object({
  score: z.number().min(0).max(100),
  grade: z.enum(["A", "B", "C", "D", "F"]),
  violations: z.array(ViolationZ),
  suggestions: z.array(z.string()),
  metrics: z.object({
    rMultiple: z.number().optional(),
    riskAmount: z.number().optional(),
    riskPct: z.number().optional(),
  }),
  appliedRules: z.array(z.string()),
});

export type Trade = z.infer<typeof TradeZ>;
export type Violation = z.infer<typeof ViolationZ>;
export type Evaluation = z.infer<typeof EvaluationZ>;
