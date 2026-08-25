import React from "react";
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Carrot,
  Leaf,
  Clock,
  Flame,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { Ingredient, Recipe, NavigationPage } from "../types";

interface AnalyticsViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  onNavigate: (page: NavigationPage) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  ingredients,
  recipes,
  onNavigate,
}) => {
  // Category counts
  const categoryMap: Record<string, number> = {};
  ingredients.forEach((item) => {
    categoryMap[item.category] = (categoryMap[item.category] || 0) + 1;
  });

  const categoryEntries = Object.entries(categoryMap);
  const totalIngredients = ingredients.length;

  // Used vs Unused
  const usedSet = new Set<string>();
  recipes.forEach((r) => {
    r.fridgeIngredientsUsed.forEach((item) => usedSet.add(item.toLowerCase().trim()));
  });

  const usedCount = ingredients.filter((item) =>
    usedSet.has(item.name.toLowerCase().trim())
  ).length;
  const unusedCount = Math.max(0, totalIngredients - usedCount);
  const usagePercentage =
    totalIngredients > 0 ? Math.round((usedCount / totalIngredients) * 100) : 0;

  const categoryColors: Record<string, string> = {
    Vegetables: "bg-emerald-500",
    Fruits: "bg-amber-500",
    Dairy: "bg-sky-500",
    Protein: "bg-red-500",
    "Grains & Bakery": "bg-yellow-600",
    "Condiments & Spices": "bg-purple-500",
    Beverages: "bg-blue-400",
    Other: "bg-slate-500",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-purple-400" />
          <span>Analytics & Ingredient Intelligence</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Visual breakdowns of pantry inventory, ingredient category distributions, and utilization rates.
        </p>
      </div>

      <KPICards ingredients={ingredients} recipes={recipes} />

      {totalIngredients === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-2xl">
          <Carrot className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No Inventory Data Yet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Scan a refrigerator photo or load sample items to generate visual charts and analytics.
          </p>
          <button
            onClick={() => onNavigate("upload")}
            className="mt-4 px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl"
          >
            Go to Upload / Capture
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Charts Grid 1: Category Breakdown & Usage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chart 1: Category Distribution */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-bold text-white flex items-center justify-between mb-4">
                <span className="flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  <span>Ingredients by Category</span>
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {totalIngredients} Total Items
                </span>
              </h2>

              <div className="space-y-3.5">
                {categoryEntries.map(([category, count]) => {
                  const pct = Math.round((count / totalIngredients) * 100);
                  const colorClass = categoryColors[category] || "bg-emerald-500";
                  return (
                    <div key={category} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-300 flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
                          {category}
                        </span>
                        <span className="text-slate-400 font-mono">
                          {count} item{count > 1 ? "s" : ""} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${colorClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 2: Used vs Unused Ratio */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center justify-between mb-4">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-sky-400" />
                    <span>Ingredient Utilization Rate</span>
                  </span>
                  <span className="text-xs text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded">
                    {usagePercentage}% Active
                  </span>
                </h2>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="p-4 bg-slate-950 border border-emerald-900/40 rounded-xl text-center">
                    <div className="text-xs text-slate-400 font-medium">Rescued in Recipes</div>
                    <div className="text-3xl font-extrabold text-emerald-400 mt-1">
                      {usedCount}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">items utilized</div>
                  </div>
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center">
                    <div className="text-xs text-slate-400 font-medium">Remaining in Fridge</div>
                    <div className="text-3xl font-extrabold text-slate-300 mt-1">
                      {unusedCount}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">available for later</div>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Usage Efficiency</span>
                    <span>{usagePercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-3"
                      style={{ width: `${usagePercentage}%` }}
                      title="Used in recipes"
                    />
                    <div
                      className="bg-slate-800 h-3"
                      style={{ width: `${100 - usagePercentage}%` }}
                      title="Unused items"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                💡 High utilization reduces spoiled groceries and saves household expenditure.
              </div>
            </div>
          </div>

          {/* Recipes Macro Comparison Table */}
          {recipes.length > 0 && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>Recipe Nutritional & Time Comparison</span>
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Recipe Title</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Total Time</th>
                      <th className="py-3 px-4">Calories</th>
                      <th className="py-3 px-4">Protein</th>
                      <th className="py-3 px-4">Carbs</th>
                      <th className="py-3 px-4">Fat</th>
                      <th className="py-3 px-4">Waste Saved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {recipes.map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30">
                        <td className="py-3 px-4 font-sans font-bold text-white">
                          {r.title}
                        </td>
                        <td className="py-3 px-4 font-sans text-slate-300">
                          {r.difficulty}
                        </td>
                        <td className="py-3 px-4 text-sky-400 font-bold">
                          {r.totalTimeMinutes} mins
                        </td>
                        <td className="py-3 px-4 text-amber-400">
                          {r.nutritionPerServing.calories} kcal
                        </td>
                        <td className="py-3 px-4 text-emerald-400">
                          {r.nutritionPerServing.proteinGrams}g
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {r.nutritionPerServing.carbsGrams}g
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {r.nutritionPerServing.fatGrams}g
                        </td>
                        <td className="py-3 px-4 text-emerald-400 font-bold">
                          ~{r.estimatedWasteSavedKg} kg
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
