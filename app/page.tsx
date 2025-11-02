import { TradeEvaluator } from "@/components/TradeEvaluator";

export default function Home() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-white">AI Trade Evaluator</h1>
          <p className="text-zinc-400">
            Evaluate your trading decisions with rule-based risk management
          </p>
        </div>
        <TradeEvaluator />
      </main>
    </div>
  );
}
