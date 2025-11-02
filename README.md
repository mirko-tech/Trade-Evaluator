# AI Trade Evaluator

A minimal, local-only API for evaluating trading decisions using a rule-based engine. Built with Next.js 16, TypeScript, and Zod validation.

## Overview

This project provides REST API endpoints to evaluate trades based on risk management rules, position sizing, emotional state, and other trading best practices. It returns a score, grade, and actionable feedback for each trade.

**Key Features:**

- No database, no UI, no external services
- Pure functions for rule evaluation
- Comprehensive validation with Zod
- Full test coverage with Vitest
- Strict TypeScript, no `any`

## Tech Stack

- **Next.js 16** with App Router
- **TypeScript** (strict mode)
- **pnpm** for package management
- **Zod** for schema validation
- **Vitest** for testing
- **ESLint + Prettier** for code quality

## Installation

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## API Endpoints

### 1. POST /api/evaluate

Evaluates a single trade and returns an evaluation object.

**Request Body:**

```json
{
  "id": "trade-123",
  "timestamp": "2025-01-01T12:00:00Z",
  "symbol": "EURUSD",
  "side": "long",
  "accountBalance": 10000,
  "riskPerTradePct": 1.0,
  "positionSize": 100,
  "entryPrice": 1.1,
  "stopPrice": 1.095,
  "takeProfitPrice": 1.11,
  "strategyName": "Breakout",
  "plannedRR": 2.0,
  "emotionAtEntry": "calm",
  "sleepHours": 8,
  "notes": "Strong support level bounce"
}
```

**Response (200):**

```json
{
  "score": 95,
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

**Response (400 - Validation Error):**

```json
{
  "error": "Validation failed",
  "issues": [
    {
      "path": ["riskPerTradePct"],
      "message": "Risk per trade percentage must be <= 5"
    }
  ]
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "trade-123",
    "timestamp": "2025-01-01T12:00:00Z",
    "symbol": "EURUSD",
    "side": "long",
    "accountBalance": 10000,
    "riskPerTradePct": 1.0,
    "positionSize": 100,
    "entryPrice": 1.1000,
    "stopPrice": 1.0950,
    "takeProfitPrice": 1.1100,
    "strategyName": "Breakout"
  }'
```

### 2. GET /api/rules

Returns a list of all evaluation rules.

**Response (200):**

```json
[
  {
    "code": "RISK_PCT_LIMIT",
    "description": "Risk per trade should not exceed 1.0% to preserve capital",
    "severity": "high",
    "enabled": true
  },
  {
    "code": "STOP_SIDE_OK",
    "description": "Stop loss must be on correct side based on trade direction",
    "severity": "high",
    "enabled": true
  }
]
```

**cURL Example:**

```bash
curl http://localhost:3000/api/rules
```

### 3. POST /api/evaluate/batch

Evaluates multiple trades at once.

**Request Body:**

```json
[
  {
    "id": "trade-1",
    "timestamp": "2025-01-01T12:00:00Z",
    "symbol": "EURUSD",
    "side": "long",
    "accountBalance": 10000,
    "riskPerTradePct": 1.0,
    "positionSize": 100,
    "entryPrice": 1.1,
    "stopPrice": 1.095,
    "strategyName": "Breakout"
  },
  {
    "id": "trade-2",
    "timestamp": "2025-01-01T13:00:00Z",
    "symbol": "GBPUSD",
    "side": "short",
    "accountBalance": 10000,
    "riskPerTradePct": 0.5,
    "positionSize": 50,
    "entryPrice": 1.25,
    "stopPrice": 1.255,
    "strategyName": "Reversal"
  }
]
```

**Response (200):**

```json
[
  {
    "score": 90,
    "grade": "A",
    "violations": [...],
    ...
  },
  {
    "score": 85,
    "grade": "B",
    "violations": [...],
    ...
  }
]
```

## Trade Schema

| Field                         | Type   | Required | Constraints                                 |
| ----------------------------- | ------ | -------- | ------------------------------------------- |
| `id`                          | string | Yes      | -                                           |
| `timestamp`                   | string | Yes      | ISO 8601 format                             |
| `symbol`                      | string | Yes      | Non-empty                                   |
| `side`                        | enum   | Yes      | "long" or "short"                           |
| `accountBalance`              | number | Yes      | > 0                                         |
| `riskPerTradePct`             | number | Yes      | >= 0 and <= 5                               |
| `positionSize`                | number | Yes      | > 0                                         |
| `entryPrice`                  | number | Yes      | > 0                                         |
| `stopPrice`                   | number | Yes      | > 0                                         |
| `takeProfitPrice`             | number | No       | > 0                                         |
| `strategyName`                | string | Yes      | -                                           |
| `plannedRR`                   | number | No       | > 0                                         |
| `maxConsecutiveTradesPlanned` | number | No       | > 0                                         |
| `emotionAtEntry`              | enum   | No       | "calm", "anxious", "fear", "greed", "bored" |
| `sleepHours`                  | number | No       | >= 0                                        |
| `notes`                       | string | No       | -                                           |

## Rules

The evaluation engine applies the following rules:

### RISK_PCT_LIMIT (High Severity)

- **Description:** Risk per trade should not exceed 1.0%
- **Violation:** When `riskPerTradePct > 1.0`
- **Deduction:** -25 points

### STOP_SIDE_OK (High Severity)

- **Description:** Stop loss must be on correct side
- **Violation:**
  - Long: `stopPrice >= entryPrice`
  - Short: `stopPrice <= entryPrice`
- **Deduction:** -25 points

### RR_MIN (Low/Medium Severity)

- **Description:** Planned risk-reward ratio should be at least 1.5:1
- **Violation:**
  - `plannedRR < 1.2` (medium severity)
  - `1.2 <= plannedRR < 1.5` (low severity)
- **Deduction:** -15 points (medium) or -5 points (low)

### TP_DEFINED (Low Severity)

- **Description:** Take profit should be defined
- **Violation:** When `takeProfitPrice` is undefined
- **Deduction:** -5 points

### PSYCHO_COMBO (Medium Severity)

- **Description:** Avoid trading with negative emotions and poor planning
- **Violation:** `emotionAtEntry` is "anxious" or "greed" AND (`plannedRR` missing OR `plannedRR < 1.5`)
- **Deduction:** -15 points

### POS_SIZE_SANITY (High Severity)

- **Description:** Position size should match stated risk percentage
- **Violation:** Calculated loss exceeds expected risk by >20%
- **Deduction:** -25 points

## Grading System

- **A:** Score >= 90
- **B:** Score >= 80
- **C:** Score >= 70
- **D:** Score >= 60
- **F:** Score < 60

Starting score is 100. Violations deduct points based on severity.

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

**Test Coverage:**

- All rules are tested individually
- Engine scoring and grading logic
- API endpoint validation
- Edge cases and error handling

## Code Quality

```bash
# Lint code
pnpm lint

# Format code
pnpm format

# Check formatting
pnpm format:check
```

## Project Structure

```
ai-trade-evaluator/
├── app/
│   └── api/
│       ├── evaluate/
│       │   ├── route.ts          # POST /api/evaluate
│       │   └── batch/
│       │       └── route.ts      # POST /api/evaluate/batch
│       └── rules/
│           └── route.ts          # GET /api/rules
├── src/
│   ├── domain/
│   │   ├── types.ts              # Type definitions
│   │   ├── rules.ts              # Rule implementations
│   │   └── engine.ts             # Evaluation engine
│   └── lib/
│       └── zodSchemas.ts         # Zod validation schemas
├── tests/
│   ├── rules.test.ts             # Rule unit tests
│   ├── engine.test.ts            # Engine unit tests
│   └── api.test.ts               # API endpoint tests
└── vitest.config.ts              # Test configuration
```

## Adding a New Rule

Follow these steps to add a new evaluation rule:

### 1. Define the Rule in `src/domain/rules.ts`

```typescript
export const NEW_RULE: Rule = {
  code: "NEW_RULE",
  description: "Description of what the rule checks",
  severity: "medium", // or "low" or "high"
  enabled: true,
  apply: (trade: Trade) => {
    // Your validation logic here
    if (/* condition violated */) {
      return {
        violated: true,
        message: "Explain what went wrong",
        suggestions: ["How to fix it"],
      };
    }
    return { violated: false };
  },
};
```

### 2. Add to `ALL_RULES` Array

```typescript
export const ALL_RULES: Rule[] = [
  RISK_PCT_LIMIT,
  STOP_SIDE_OK,
  // ... existing rules
  NEW_RULE, // Add your new rule
];
```

### 3. Write Tests in `tests/rules.test.ts`

```typescript
describe("NEW_RULE", () => {
  it("should pass when condition is met", () => {
    const trade = createBaseTrade({
      /* setup */
    });
    const result = NEW_RULE.apply(trade);
    expect(result.violated).toBe(false);
  });

  it("should fail when condition is violated", () => {
    const trade = createBaseTrade({
      /* setup */
    });
    const result = NEW_RULE.apply(trade);
    expect(result.violated).toBe(true);
    expect(result.message).toContain("expected text");
  });
});
```

### 4. Run Tests

```bash
pnpm test
```

### 5. Update Documentation

Add your new rule to the "Rules" section of this README.

## Development Notes

- All functions are pure (no side effects)
- No environment variables needed
- No database or external service dependencies
- API runs entirely locally
- TypeScript strict mode enabled
- No `any` types allowed

## License

MIT
