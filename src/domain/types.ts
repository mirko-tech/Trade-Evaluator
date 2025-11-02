import type { Trade, Violation, Evaluation } from "../lib/zodSchemas";

export type { Trade, Violation, Evaluation };

export type Severity = "low" | "medium" | "high";

export type RuleResult = {
  violated: boolean;
  message?: string;
  suggestions?: string[];
};

export type Rule = {
  code: string;
  description: string;
  severity: Severity;
  apply: (trade: Trade) => RuleResult;
  enabled?: boolean;
};

export type Grade = "A" | "B" | "C" | "D" | "F";
