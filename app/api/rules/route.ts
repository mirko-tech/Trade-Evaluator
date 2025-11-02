import { NextResponse } from "next/server";
import { getEnabledRules } from "@/domain/rules";

export async function GET() {
  const rules = getEnabledRules();

  const rulesList = rules.map((rule) => ({
    code: rule.code,
    description: rule.description,
    severity: rule.severity,
    enabled: rule.enabled ?? true,
  }));

  return NextResponse.json(rulesList, { status: 200 });
}
