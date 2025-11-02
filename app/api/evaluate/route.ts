import { NextRequest, NextResponse } from "next/server";
import { TradeZ } from "@/lib/zodSchemas";
import { evaluateTrade } from "@/domain/engine";
import { ZodError } from "zod";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate the request body against the Trade schema
    const trade = TradeZ.parse(body);

    // Evaluate the trade
    const evaluation = evaluateTrade(trade);

    return NextResponse.json(evaluation, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Validation failed",
          issues: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
