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
        className="bg-slate-900/90 border border-slate-800/90 hover:border-emerald-500/50 hover:bg-slate-900 rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between group"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Detected Ingredients
          </span>
          <div className="p-2.5 bg-emerald-500/10 group-hover:bg-emerald-500/20 rounded-xl text-emerald-400 border border-emerald-500/20 transition-colors">
            <Carrot className="w-4 h-4 text-emerald-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{numIngredients}</span>
            <span className="text-xs text-slate-400 font-medium">items</span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              numIngredients > 0
                ? "text-emerald-400 bg-emerald-950/60 border-emerald-800/60"
                : "text-slate-400 bg-slate-950 border-slate-800"
            }`}
          >
            {numIngredients > 0 ? "Active in Fridge" : "0 Scanned"}
          </span>
        </div>
      </div>

      {/* Metric 2 */}
      <div
        id="kpi-card-recipes"
        className="bg-slate-900/90 border border-slate-800/90 hover:border-sky-500/50 hover:bg-slate-900 rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between group"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Chef Recipes
          </span>
          <div className="p-2.5 bg-sky-500/10 group-hover:bg-sky-500/20 rounded-xl text-sky-400 border border-sky-500/20 transition-colors">
            <ChefHat className="w-4 h-4 text-sky-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{numRecipes}</span>
            <span className="text-xs text-slate-400 font-medium">recipes</span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              numRecipes > 0
                ? "text-sky-400 bg-sky-950/60 border-sky-800/60"
                : "text-slate-400 bg-slate-950 border-slate-800"
            }`}
          >
            {numRecipes > 0 ? "Ready to Cook" : "Waiting for Scan"}
          </span>
        </div>
      </div>

      {/* Metric 3 */}
      <div
        id="kpi-card-cooktime"
        className="bg-slate-900/90 border border-slate-800/90 hover:border-purple-500/50 hover:bg-slate-900 rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between group"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Avg Prep & Cook
          </span>
          <div className="p-2.5 bg-purple-500/10 group-hover:bg-purple-500/20 rounded-xl text-purple-400 border border-purple-500/20 transition-colors">
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-white tracking-tight">
              {avgCookingTime > 0 ? `${avgCookingTime}` : "--"}
            </span>
            {avgCookingTime > 0 && <span className="text-xs text-slate-400 font-medium">min</span>}
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              avgCookingTime > 0
                ? "text-purple-400 bg-purple-950/60 border-purple-800/60"
                : "text-slate-400 bg-slate-950 border-slate-800"
            }`}
          >
            {avgCookingTime > 0 ? "Fast & Fresh" : "Per Recipe"}
          </span>
        </div>
      </div>

      {/* Metric 4 */}
      <div
        id="kpi-card-waste"
        className="bg-slate-900/90 border border-slate-800/90 hover:border-amber-500/50 hover:bg-slate-900 rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between group"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Food Waste Prevented
          </span>
          <div className="p-2.5 bg-amber-500/10 group-hover:bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/20 transition-colors">
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-white tracking-tight">
              {totalWasteSavedKg > 0 ? `${totalWasteSavedKg}` : "0.0"}
            </span>
            <span className="text-xs text-slate-400 font-medium">kg</span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              totalWasteSavedKg > 0
                ? "text-amber-400 bg-amber-950/60 border-amber-800/60"
                : "text-slate-400 bg-slate-950 border-slate-800"
            }`}
          >
            {totalWasteSavedKg > 0 ? "Eco Impact" : "Zero Waste"}
          </span>
        </div>
      </div>
    </div>
  );
};
