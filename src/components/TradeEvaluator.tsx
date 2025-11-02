"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import type { Evaluation } from "../domain/types";

export function TradeEvaluator() {
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [formData, setFormData] = useState({
    id: `trade-${Date.now()}`,
    timestamp: new Date().toISOString(),
    symbol: "EURUSD",
    side: "long" as "long" | "short",
    accountBalance: "10000",
    riskPerTradePct: "1.0",
    positionSize: "100",
    entryPrice: "1.1000",
    stopPrice: "1.0950",
    takeProfitPrice: "1.1100",
    strategyName: "Breakout",
    plannedRR: "2.0",
    emotionAtEntry: "calm",
    sleepHours: "8",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setEvaluation(null);

    try {
      const payload = {
        id: formData.id,
        timestamp: formData.timestamp,
        symbol: formData.symbol,
        side: formData.side,
        accountBalance: parseFloat(formData.accountBalance),
        riskPerTradePct: parseFloat(formData.riskPerTradePct),
        positionSize: parseFloat(formData.positionSize),
        entryPrice: parseFloat(formData.entryPrice),
        stopPrice: parseFloat(formData.stopPrice),
        takeProfitPrice: formData.takeProfitPrice
          ? parseFloat(formData.takeProfitPrice)
          : undefined,
        strategyName: formData.strategyName,
        plannedRR: formData.plannedRR ? parseFloat(formData.plannedRR) : undefined,
        emotionAtEntry: formData.emotionAtEntry || undefined,
        sleepHours: formData.sleepHours ? parseFloat(formData.sleepHours) : undefined,
        notes: formData.notes || undefined,
      };

      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Evaluation failed");
      }

      const result = await response.json();
      setEvaluation(result);
    } catch (error) {
      console.error("Error evaluating trade:", error);
      alert(error instanceof Error ? error.message : "Failed to evaluate trade");
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "B":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "C":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "D":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      case "F":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "low":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Form */}
      <Card className="border-zinc-800 bg-zinc-950">
        <CardHeader>
          <CardTitle className="text-2xl">Evaluate Trade</CardTitle>
          <CardDescription className="text-zinc-400">
            Enter your trade details to get an evaluation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="symbol">Symbol</Label>
                <Input
                  id="symbol"
                  value={formData.symbol}
                  onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="side">Side</Label>
                <Select
                  value={formData.side}
                  onValueChange={(value) =>
                    setFormData({ ...formData, side: value as "long" | "short" })
                  }
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="long">Long</SelectItem>
                    <SelectItem value="short">Short</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="accountBalance">Account Balance</Label>
                <Input
                  id="accountBalance"
                  type="number"
                  step="0.01"
                  value={formData.accountBalance}
                  onChange={(e) =>
                    setFormData({ ...formData, accountBalance: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="riskPerTradePct">Risk % Per Trade</Label>
                <Input
                  id="riskPerTradePct"
                  type="number"
                  step="0.1"
                  value={formData.riskPerTradePct}
                  onChange={(e) =>
                    setFormData({ ...formData, riskPerTradePct: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entryPrice">Entry Price</Label>
                <Input
                  id="entryPrice"
                  type="number"
                  step="0.0001"
                  value={formData.entryPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, entryPrice: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stopPrice">Stop Loss</Label>
                <Input
                  id="stopPrice"
                  type="number"
                  step="0.0001"
                  value={formData.stopPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, stopPrice: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="takeProfitPrice">Take Profit</Label>
                <Input
                  id="takeProfitPrice"
                  type="number"
                  step="0.0001"
                  value={formData.takeProfitPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, takeProfitPrice: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="positionSize">Position Size</Label>
                <Input
                  id="positionSize"
                  type="number"
                  step="0.01"
                  value={formData.positionSize}
                  onChange={(e) =>
                    setFormData({ ...formData, positionSize: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="plannedRR">Planned R:R</Label>
                <Input
                  id="plannedRR"
                  type="number"
                  step="0.1"
                  value={formData.plannedRR}
                  onChange={(e) =>
                    setFormData({ ...formData, plannedRR: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="strategyName">Strategy Name</Label>
                <Input
                  id="strategyName"
                  value={formData.strategyName}
                  onChange={(e) =>
                    setFormData({ ...formData, strategyName: e.target.value })
                  }
                  className="bg-zinc-900 border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emotionAtEntry">Emotion</Label>
                <Select
                  value={formData.emotionAtEntry}
                  onValueChange={(value) =>
                    setFormData({ ...formData, emotionAtEntry: value })
                  }
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="calm">Calm</SelectItem>
                    <SelectItem value="anxious">Anxious</SelectItem>
                    <SelectItem value="fear">Fear</SelectItem>
                    <SelectItem value="greed">Greed</SelectItem>
                    <SelectItem value="bored">Bored</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="bg-zinc-900 border-zinc-800"
                placeholder="Any additional notes..."
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Evaluating..." : "Evaluate Trade"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {evaluation && (
        <Card className="border-zinc-800 bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center justify-between">
              Evaluation Results
              <Badge
                className={`text-2xl px-4 py-2 ${getGradeColor(evaluation.grade)}`}
              >
                {evaluation.grade}
              </Badge>
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Score: {evaluation.score}/100
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Metrics */}
            <div>
              <h3 className="text-sm font-semibold mb-3 text-zinc-400">Metrics</h3>
              <div className="grid grid-cols-2 gap-3">
                {evaluation.metrics.riskPct !== undefined && (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
                    <p className="text-xs text-zinc-500">Risk %</p>
                    <p className="text-lg font-semibold">
                      {evaluation.metrics.riskPct}%
                    </p>
                  </div>
                )}
                {evaluation.metrics.riskAmount !== undefined && (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
                    <p className="text-xs text-zinc-500">Risk Amount</p>
                    <p className="text-lg font-semibold">
                      ${evaluation.metrics.riskAmount.toFixed(2)}
                    </p>
                  </div>
                )}
                {evaluation.metrics.rMultiple !== undefined && (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 col-span-2">
                    <p className="text-xs text-zinc-500">R-Multiple</p>
                    <p className="text-lg font-semibold">
                      {evaluation.metrics.rMultiple.toFixed(2)}:1
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Violations */}
            {evaluation.violations.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 text-zinc-400">Violations</h3>
                <div className="space-y-2">
                  {evaluation.violations.map((violation, index) => (
                    <div
                      key={index}
                      className="bg-zinc-900 border border-zinc-800 rounded-lg p-3"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <code className="text-xs font-mono text-zinc-400">
                          {violation.code}
                        </code>
                        <Badge className={getSeverityColor(violation.severity)}>
                          {violation.severity}
                        </Badge>
                      </div>
                      <p className="text-sm">{violation.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {evaluation.suggestions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 text-zinc-400">
                  Suggestions
                </h3>
                <ul className="space-y-2">
                  {evaluation.suggestions.map((suggestion, index) => (
                    <li
                      key={index}
                      className="text-sm text-zinc-300 flex items-start gap-2"
                    >
                      <span className="text-zinc-600 mt-1">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Applied Rules */}
            {evaluation.violations.length === 0 && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <p className="text-green-500 font-semibold mb-2">All checks passed!</p>
                <p className="text-sm text-zinc-400">
                  This trade follows all {evaluation.appliedRules.length} risk
                  management rules.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
