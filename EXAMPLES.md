# API Usage Examples

This document provides practical examples of using the AI Trade Evaluator API.

## Starting the Server

```bash
# Development mode
pnpm dev

# Production mode
pnpm build
pnpm start
```

The API will be available at `http://localhost:3000`.

## Example 1: Evaluate a Good Trade

```bash
curl -X POST http://localhost:3000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "trade-001",
    "timestamp": "2025-11-02T14:30:00Z",
    "symbol": "EURUSD",
    "side": "long",
    "accountBalance": 10000,
    "riskPerTradePct": 1.0,
    "positionSize": 100,
    "entryPrice": 1.1000,
    "stopPrice": 1.0950,
    "takeProfitPrice": 1.1100,
    "strategyName": "Support Bounce",
    "plannedRR": 2.0,
    "emotionAtEntry": "calm",
    "sleepHours": 8,
    "notes": "Strong support level with bullish divergence"
  }'
```

**Expected Response:**

```json
{
  "score": 100,
  "grade": "A",
  "violations": [],
  "suggestions": [],
  "metrics": {
    "riskPct": 1.0,
    "riskAmount": 100,
    "rMultiple": 2.0
  },
  "appliedRules": [
    "RISK_PCT_LIMIT",
    "STOP_SIDE_OK",
    "RR_MIN",
    "TP_DEFINED",
    "PSYCHO_COMBO",
    "POS_SIZE_SANITY"
  ]
}
```

## Example 2: Evaluate a Risky Trade

```bash
curl -X POST http://localhost:3000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "trade-002",
    "timestamp": "2025-11-02T15:00:00Z",
    "symbol": "GBPUSD",
    "side": "long",
    "accountBalance": 5000,
    "riskPerTradePct": 2.5,
    "positionSize": 200,
    "entryPrice": 1.2500,
    "stopPrice": 1.2400,
    "strategyName": "Breakout",
    "emotionAtEntry": "greed"
  }'
```

**Expected Response:**

```json
{
  "score": 55,
  "grade": "F",
  "violations": [
    {
      "code": "RISK_PCT_LIMIT",
      "severity": "high",
      "message": "Risk per trade is 2.5%, which exceeds the 1.0% limit"
    },
    {
      "code": "TP_DEFINED",
      "severity": "low",
      "message": "Take profit price is not defined"
    },
    {
      "code": "PSYCHO_COMBO",
      "severity": "medium",
      "message": "Entering trade while feeling greed with no planned R:R"
    }
  ],
  "suggestions": [
    "Reduce position size to bring risk per trade to 1.0% or lower",
    "Consider using a position size calculator",
    "Define a specific take profit target before entering the trade",
    "If using discretionary exits, document your exit criteria in notes",
    "Having a TP helps prevent emotional decision-making during the trade",
    "Step away and journal about what's driving this trade decision",
    "Review your trading plan and ensure this trade meets your criteria",
    "Consider waiting until you're in a calmer emotional state",
    "Anxious or greedy feelings often lead to impulsive, poorly planned trades"
  ],
  "metrics": {
    "riskPct": 2.5,
    "riskAmount": 125
  },
  "appliedRules": [
    "RISK_PCT_LIMIT",
    "STOP_SIDE_OK",
    "RR_MIN",
    "TP_DEFINED",
    "PSYCHO_COMBO",
    "POS_SIZE_SANITY"
  ]
}
```

## Example 3: Wrong Stop Side

```bash
curl -X POST http://localhost:3000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "trade-003",
    "timestamp": "2025-11-02T16:00:00Z",
    "symbol": "USDJPY",
    "side": "long",
    "accountBalance": 10000,
    "riskPerTradePct": 1.0,
    "positionSize": 100,
    "entryPrice": 150.00,
    "stopPrice": 150.50,
    "takeProfitPrice": 151.00,
    "strategyName": "Trend Follow"
  }'
```

**Expected Response:**

```json
{
  "score": 75,
  "grade": "C",
  "violations": [
    {
      "code": "STOP_SIDE_OK",
      "severity": "high",
      "message": "Long trade has stop price (150.5) >= entry price (150)"
    }
  ],
  "suggestions": [
    "Place stop loss below entry price for long positions",
    "Review your trade setup and risk management plan"
  ],
  "metrics": {
    "riskPct": 1.0,
    "riskAmount": 100
  },
  "appliedRules": [
    "RISK_PCT_LIMIT",
    "STOP_SIDE_OK",
    "RR_MIN",
    "TP_DEFINED",
    "PSYCHO_COMBO",
    "POS_SIZE_SANITY"
  ]
}
```

## Example 4: Short Trade

```bash
curl -X POST http://localhost:3000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "trade-004",
    "timestamp": "2025-11-02T17:00:00Z",
    "symbol": "BTCUSD",
    "side": "short",
    "accountBalance": 20000,
    "riskPerTradePct": 0.5,
    "positionSize": 0.1,
    "entryPrice": 50000,
    "stopPrice": 50500,
    "takeProfitPrice": 48000,
    "strategyName": "Resistance Rejection",
    "plannedRR": 4.0,
    "emotionAtEntry": "calm",
    "sleepHours": 7.5
  }'
```

**Expected Response:**

```json
{
  "score": 100,
  "grade": "A",
  "violations": [],
  "suggestions": [],
  "metrics": {
    "riskPct": 0.5,
    "riskAmount": 100,
    "rMultiple": 4.0
  },
  "appliedRules": [
    "RISK_PCT_LIMIT",
    "STOP_SIDE_OK",
    "RR_MIN",
    "TP_DEFINED",
    "PSYCHO_COMBO",
    "POS_SIZE_SANITY"
  ]
}
```

## Example 5: Batch Evaluation

```bash
curl -X POST http://localhost:3000/api/evaluate/batch \
  -H "Content-Type: application/json" \
  -d '[
    {
      "id": "trade-005",
      "timestamp": "2025-11-02T18:00:00Z",
      "symbol": "EURUSD",
      "side": "long",
      "accountBalance": 10000,
      "riskPerTradePct": 1.0,
      "positionSize": 100,
      "entryPrice": 1.1000,
      "stopPrice": 1.0950,
      "takeProfitPrice": 1.1100,
      "strategyName": "Breakout"
    },
    {
      "id": "trade-006",
      "timestamp": "2025-11-02T19:00:00Z",
      "symbol": "GBPUSD",
      "side": "short",
      "accountBalance": 10000,
      "riskPerTradePct": 0.8,
      "positionSize": 80,
      "entryPrice": 1.2500,
      "stopPrice": 1.2550,
      "takeProfitPrice": 1.2350,
      "strategyName": "Reversal"
    }
  ]'
```

**Expected Response:**
Array of two evaluation objects, one for each trade.

## Example 6: Get Available Rules

```bash
curl http://localhost:3000/api/rules
```

**Expected Response:**

```json
[
  {
    "code": "RISK_PCT_LIMIT",
    "description": "Risk per trade should not exceed 1.0% to preserve capital and avoid overexposure",
    "severity": "high",
    "enabled": true
  },
  {
    "code": "STOP_SIDE_OK",
    "description": "Stop loss must be below entry for long trades and above entry for short trades",
    "severity": "high",
    "enabled": true
  },
  {
    "code": "RR_MIN",
    "description": "Planned risk-reward ratio should be at least 1.5:1",
    "severity": "medium",
    "enabled": true
  },
  {
    "code": "TP_DEFINED",
    "description": "Take profit should be defined for better trade planning",
    "severity": "low",
    "enabled": true
  },
  {
    "code": "PSYCHO_COMBO",
    "description": "Trading with negative emotions (anxious/greed) combined with poor planning is high-risk",
    "severity": "medium",
    "enabled": true
  },
  {
    "code": "POS_SIZE_SANITY",
    "description": "Position size should result in per-trade loss consistent with stated risk percentage",
    "severity": "high",
    "enabled": true
  }
]
```

## Example 7: Invalid Payload (Error Handling)

```bash
curl -X POST http://localhost:3000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "trade-007",
    "timestamp": "invalid-date",
    "symbol": "",
    "side": "up",
    "accountBalance": -1000,
    "riskPerTradePct": 10,
    "positionSize": -50,
    "entryPrice": 0,
    "stopPrice": -1
  }'
```

**Expected Response (400):**

```json
{
  "error": "Validation failed",
  "issues": [
    {
      "code": "invalid_string",
      "validation": "datetime",
      "path": ["timestamp"],
      "message": "Invalid datetime"
    },
    {
      "code": "too_small",
      "minimum": 1,
      "path": ["symbol"],
      "message": "Symbol must not be empty"
    },
    {
      "code": "invalid_enum_value",
      "options": ["long", "short"],
      "path": ["side"],
      "message": "Invalid enum value. Expected 'long' | 'short', received 'up'"
    }
  ]
}
```

## Using with JavaScript/TypeScript

```typescript
// Example using fetch in Node.js or browser
async function evaluateTrade(trade: Trade) {
  const response = await fetch("http://localhost:3000/api/evaluate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trade),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Validation failed: ${JSON.stringify(error)}`);
  }

  const evaluation = await response.json();
  return evaluation;
}

// Usage
const myTrade = {
  id: "trade-008",
  timestamp: new Date().toISOString(),
  symbol: "AAPL",
  side: "long",
  accountBalance: 50000,
  riskPerTradePct: 1.0,
  positionSize: 10,
  entryPrice: 150.0,
  stopPrice: 148.0,
  takeProfitPrice: 156.0,
  strategyName: "Earnings Play",
};

evaluateTrade(myTrade)
  .then((evaluation) => {
    console.log(`Score: ${evaluation.score}`);
    console.log(`Grade: ${evaluation.grade}`);
    console.log(`Violations: ${evaluation.violations.length}`);
  })
  .catch((error) => {
    console.error("Error:", error);
  });
```

## Tips for Best Results

1. **Always provide complete data** - The more information you provide (especially optional fields like `emotionAtEntry`, `plannedRR`, and `notes`), the better the evaluation.

2. **Use ISO 8601 timestamps** - Always use the format `YYYY-MM-DDTHH:mm:ssZ` for timestamps.

3. **Calculate position size carefully** - Make sure your position size aligns with your stated risk percentage.

4. **Set realistic R:R ratios** - Aim for at least 1.5:1 to get better scores.

5. **Monitor your emotional state** - Being honest about emotions like "anxious" or "greed" helps identify problematic trades.

6. **Define take profit targets** - Even if you plan to exit manually, having a target helps with planning.
