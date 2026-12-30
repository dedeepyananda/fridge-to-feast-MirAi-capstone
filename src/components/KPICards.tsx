import React from "react";
import { Carrot, ChefHat, Clock, Leaf } from "lucide-react";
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

  const metrics = [
    {
      id: "kpi-card-ingredients",
      label: "Detected ingredients",
      value: String(numIngredients),
      unit: numIngredients === 1 ? "item" : "items",
      meta: numIngredients > 0 ? "Active in fridge" : "Waiting for scan",
      icon: Carrot,
      accent: "text-emerald-600 dark:text-emerald-400",
    },
    {
      id: "kpi-card-recipes",
      label: "Chef recipes",
      value: String(numRecipes),
      unit: numRecipes === 1 ? "recipe" : "recipes",
      meta: numRecipes > 0 ? "Ready to cook" : "Generate anytime",
      icon: ChefHat,
      accent: "text-sky-600 dark:text-sky-400",
    },
    {
      id: "kpi-card-cooktime",
      label: "Avg prep & cook",
      value: avgCookingTime > 0 ? `${avgCookingTime}` : "—",
      unit: avgCookingTime > 0 ? "min" : "",
      meta: avgCookingTime > 0 ? "Per recipe" : "No recipes yet",
      icon: Clock,
      accent: "text-amber-600 dark:text-amber-400",
    },
    {
      id: "kpi-card-waste",
      label: "Food waste saved",
      value: totalWasteSavedKg > 0 ? `${totalWasteSavedKg}` : "0.0",
      unit: "kg",
      meta: totalWasteSavedKg > 0 ? "Estimated per meal" : "Zero-waste goal",
      icon: Leaf,
      accent: "text-teal-600 dark:text-teal-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m) => {
        const Icon = m.icon;
        return (
          <div
            key={m.id}
            id={m.id}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] rounded-xl p-5 flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {m.label}
              </span>
              <Icon className={`w-4 h-4 shrink-0 ${m.accent}`} />
            </div>

            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {m.value}
              </span>
              {m.unit && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {m.unit}
                </span>
              )}
            </div>

            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {m.meta}
            </div>
          </div>
        );
      })}
    </div>
  );
};
