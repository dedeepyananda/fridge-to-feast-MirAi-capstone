import React from "react";
import { Carrot, ChefHat, Clock, Sparkles, TrendingUp, ShieldCheck } from "lucide-react";
import { Ingredient, Recipe } from "../types";

interface KPICardsProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
}

export const KPICards: React.FC<KPICardsProps> = ({ ingredients, recipes }) => {
  const numIngredients = ingredients.length;
  const numRecipes = recipes.length;

  const avgCookingTime =
    numRecipes > 0
      ? Math.round(
          recipes.reduce((acc, r) => acc + (r.totalTimeMinutes || 20), 0) / numRecipes
        )
      : 0;

  const totalWasteSavedKg =
    numRecipes > 0
      ? Number(
          (
            recipes.reduce((acc, r) => acc + (r.estimatedWasteSavedKg || 0.35), 0) /
            numRecipes
          ).toFixed(2)
        )
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Metric 1 */}
      <div
        id="kpi-card-ingredients"
        className="glass-card bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/60 dark:border-white/10 hover:border-emerald-500/50 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between group hover:-translate-y-0.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Detected Ingredients
          </span>
          <div className="p-2.5 bg-emerald-500/10 group-hover:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 transition-colors backdrop-blur-sm">
            <Carrot className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{numIngredients}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">items</span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${
              numIngredients > 0
                ? "text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border-emerald-500/30"
                : "text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
            }`}
          >
            {numIngredients > 0 ? "Active in Fridge" : "0 Scanned"}
          </span>
        </div>
      </div>

      {/* Metric 2 */}
      <div
        id="kpi-card-recipes"
        className="glass-card bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/60 dark:border-white/10 hover:border-sky-500/50 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between group hover:-translate-y-0.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Chef Recipes
          </span>
          <div className="p-2.5 bg-sky-500/10 group-hover:bg-sky-500/20 rounded-xl text-sky-600 dark:text-sky-400 border border-sky-500/25 transition-colors backdrop-blur-sm">
            <ChefHat className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{numRecipes}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">recipes</span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${
              numRecipes > 0
                ? "text-sky-700 dark:text-sky-300 bg-sky-500/15 border-sky-500/30"
                : "text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
            }`}
          >
            {numRecipes > 0 ? "Ready to Cook" : "Waiting for Scan"}
          </span>
        </div>
      </div>

      {/* Metric 3 */}
      <div
        id="kpi-card-cooktime"
        className="glass-card bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/60 dark:border-white/10 hover:border-purple-500/50 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between group hover:-translate-y-0.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg Prep & Cook
          </span>
          <div className="p-2.5 bg-purple-500/10 group-hover:bg-purple-500/20 rounded-xl text-purple-600 dark:text-purple-400 border border-purple-500/25 transition-colors backdrop-blur-sm">
            <Clock className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {avgCookingTime > 0 ? `${avgCookingTime}` : "--"}
            </span>
            {avgCookingTime > 0 && <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">min</span>}
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${
              avgCookingTime > 0
                ? "text-purple-700 dark:text-purple-300 bg-purple-500/15 border-purple-500/30"
                : "text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
            }`}
          >
            {avgCookingTime > 0 ? "Fast & Fresh" : "Per Recipe"}
          </span>
        </div>
      </div>

      {/* Metric 4 */}
      <div
        id="kpi-card-waste"
        className="glass-card bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/60 dark:border-white/10 hover:border-amber-500/50 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between group hover:-translate-y-0.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Food Waste Prevented
          </span>
          <div className="p-2.5 bg-amber-500/10 group-hover:bg-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400 border border-amber-500/25 transition-colors backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {totalWasteSavedKg > 0 ? `${totalWasteSavedKg}` : "0.0"}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">kg</span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${
              totalWasteSavedKg > 0
                ? "text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30"
                : "text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
            }`}
          >
            {totalWasteSavedKg > 0 ? "Eco Impact" : "Zero Waste"}
          </span>
        </div>
      </div>
    </div>
  );
};
