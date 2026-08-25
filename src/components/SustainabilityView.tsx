import React from "react";
import {
  Leaf,
  Sparkles,
  Droplets,
  Wind,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { Ingredient, Recipe, NavigationPage } from "../types";

interface SustainabilityViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  onNavigate: (page: NavigationPage) => void;
}

export const SustainabilityView: React.FC<SustainabilityViewProps> = ({
  ingredients,
  recipes,
  onNavigate,
}) => {
  const total = ingredients.length;
  const usedSet = new Set<string>();
  recipes.forEach((r) => {
    r.fridgeIngredientsUsed.forEach((i) => usedSet.add(i.toLowerCase().trim()));
  });

  const usedCount = ingredients.filter((item) =>
    usedSet.has(item.name.toLowerCase().trim())
  ).length;
  const unusedCount = Math.max(0, total - usedCount);
  const score = total > 0 ? Math.min(100, Math.round((usedCount / total) * 100)) : 0;

  // Sustainability estimates
  const waterSaved = usedCount * 140; // Approx 140 litres per rescued agricultural produce
  const co2Saved = Number((usedCount * 0.45).toFixed(2)); // Approx 0.45 kg CO2e

  const tips = [
    {
      title: "Fresh Herbs & Leafy Greens",
      text: "Wrap stems in a damp paper towel and store inside an airtight container or upright in a glass with 1 inch of water.",
      icon: "🥬",
    },
    {
      title: "Tomatoes & Ethylene Producers",
      text: "Store whole tomatoes at room temperature until ripe. Keep apples, bananas, and tomatoes away from leafy greens.",
      icon: "🍅",
    },
    {
      title: "Hard & Soft Cheeses",
      text: "Wrap opened blocks in breathable parchment paper rather than cling wrap to prevent condensation mold.",
      icon: "🧀",
    },
    {
      title: "Bread & Bakery Scraps",
      text: "Slice whole loaves and freeze immediately. Toast slices directly from the freezer to keep maximum freshness.",
      icon: "🍞",
    },
    {
      title: "Citrus Fruits",
      text: "Store lemons and limes in the refrigerator crisper drawer inside a sealed container to prevent drying out.",
      icon: "🍋",
    },
    {
      title: "Vegetable Peel Scrap Stock",
      text: "Collect onion skins, carrot ends, and herb stems in a freezer bag. Boil into rich vegetable stock once full.",
      icon: "🍲",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Leaf className="w-6 h-6 text-emerald-400" />
          <span>Sustainability & Food Waste Reduction</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Understand household food waste prevention, calculate your waste score, and explore smart preservation tips.
        </p>
      </div>

      <KPICards ingredients={ingredients} recipes={recipes} />

      {/* Main Score Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Score & Impact */}
        <div className="md:col-span-2 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Domestic Waste Efficiency
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                Food Waste Reduction Score
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {score >= 80 ? "Master Waste Reducer 🌟" : score >= 50 ? "Solid Food Saver 👍" : "Active Kitchen 🌱"}
            </div>
          </div>

          {/* Big Progress */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-white">{score}</span>
                <span className="text-lg text-slate-400 font-semibold">/ 100</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {usedCount} of {total} ingredients utilized
              </span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-3.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 h-3.5 rounded-full transition-all duration-500"
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="text-xs text-slate-300 pt-1">
              {score >= 70
                ? "Excellent! You are transforming leftover perishable ingredients into complete meals."
                : "Generate more recipes to use up remaining items before they reach expiration."}
            </p>
          </div>

          {/* Estimated Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
              <div className="p-3 bg-sky-500/10 rounded-xl text-sky-400">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Embedded Water Saved</div>
                <div className="text-lg font-bold text-sky-400">~{waterSaved} Litres</div>
                <div className="text-[10px] text-slate-500">Virtual supply chain offset</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                <Wind className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">CO₂ Equivalent Averted</div>
                <div className="text-lg font-bold text-emerald-400">~{co2Saved} kg CO₂e</div>
                <div className="text-[10px] text-slate-500">Landfill emissions prevented</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Quick Status */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Current Session Breakdown</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Total Detected Items:</span>
                <span className="text-white font-bold font-mono">{total}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-emerald-400 font-semibold">Rescued in Recipes:</span>
                <span className="text-emerald-400 font-bold font-mono">{usedCount}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Unused in Session:</span>
                <span className="text-slate-300 font-bold font-mono">{unusedCount}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400">
            *Environmental metrics are educational approximations designed to encourage sustainable culinary habits.
          </div>
        </div>
      </div>

      {/* Smart Preservation Tips Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          <span>Smart Food Storage & Preservation Tips</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tips.map((tip, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-emerald-500/30 transition-all space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{tip.icon}</span>
                <h3 className="text-xs font-bold text-white">{tip.title}</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{tip.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
