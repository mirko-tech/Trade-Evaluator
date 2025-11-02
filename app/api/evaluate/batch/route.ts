import { NextRequest, NextResponse } from "next/server";
import { TradeZ } from "@/lib/zodSchemas";
import { evaluateTrades } from "@/domain/engine";
import { ZodError, z } from "zod";

const BatchTradesZ = z.array(TradeZ);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate the request body as an array of trades
    const trades = BatchTradesZ.parse(body);

    // Evaluate all trades
    const evaluations = evaluateTrades(trades);

    return NextResponse.json(evaluations, { status: 200 });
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
