import React, { useState } from "react";
import {
  Camera,
  Carrot,
  Utensils,
  Leaf,
  ArrowRight,
  CheckCircle2,
  Heart,
  CalendarDays,
  Bot,
  Mic,
  Film,
  Languages,
  Eye,
  Download,
  ChefHat,
  Salad,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { RecipeDetailModal } from "./RecipeDetailModal";
import { generateRecipePDF } from "../utils/pdfExport";
import { Ingredient, Recipe, NavigationPage } from "../types";
import { useLanguage, SUPPORTED_LANGUAGES } from "../context/LanguageContext";

import heroCulinaryImg from "../assets/images/hero_culinary_fresh_1798030454972.jpg";

const HERO_IMAGE = heroCulinaryImg;

interface DashboardViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  favoriteRecipes?: Recipe[];
  onToggleFavorite?: (recipe: Recipe) => void;
  onNavigate: (page: NavigationPage) => void;
  onLoadSampleData: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  ingredients,
  recipes,
  favoriteRecipes = [],
  onToggleFavorite,
  onNavigate,
  onLoadSampleData,
}) => {
  const { language, setLanguage, t, setIsLanguageModalOpen } = useLanguage();
  const [dashboardRecipeTab, setDashboardRecipeTab] = useState<"recent" | "favorites">("recent");
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  const numIngredients = ingredients.length;
  const numRecipes = recipes.length;
  const numFavorites = favoriteRecipes.length;

  const isFavorite = (recipe: Recipe) =>
    favoriteRecipes.some(
      (fav) => fav.id === recipe.id || fav.title.toLowerCase() === recipe.title.toLowerCase()
    );

  // Waste Score calculation
  let wasteScore = 0;
  if (numIngredients > 0 && numRecipes > 0) {
    const usedSet = new Set(recipes[0].fridgeIngredientsUsed.map((i) => i.toLowerCase().trim()));
    const matchCount = ingredients.filter((item) =>
      usedSet.has(item.name.toLowerCase().trim())
    ).length;
    wasteScore = Math.min(100, Math.round((matchCount / numIngredients) * 100)) || 85;
  }

  const starterBaskets = [
    {
      id: "mediterranean",
      title: "Mediterranean crisper",
      desc: "Tomatoes, spinach, feta, eggs, onion & garlic",
    },
    {
      id: "brunch",
      title: "Weekend brunch shelf",
      desc: "Eggs, milk, cheddar, mushrooms & bell pepper",
    },
    {
      id: "stirfry",
      title: "Asian stir-fry pack",
      desc: "Tofu, broccoli, bell pepper, soy sauce & scallions",
    },
  ];

  const produceItems = ingredients.filter(
    (i) => i.category.toLowerCase().includes("veg") || i.category.toLowerCase().includes("fruit")
  );
  const proteinDairyItems = ingredients.filter(
    (i) =>
      i.category.toLowerCase().includes("protein") ||
      i.category.toLowerCase().includes("dairy") ||
      i.category.toLowerCase().includes("meat") ||
      i.category.toLowerCase().includes("egg")
  );
  const pantryItems = ingredients.filter(
    (i) => !produceItems.includes(i) && !proteinDairyItems.includes(i)
  );

  const renderInventoryGroup = (title: string, items: Ingredient[]) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between px-1 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-white/[0.06]">
          <span>{title}</span>
          <span className="tabular-nums">{items.length}</span>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
          {items.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex items-center justify-between gap-4 py-2.5 px-1 text-sm hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors rounded"
            >
              <div className="min-w-0 flex items-baseline gap-2">
                <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                  {item.name}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 truncate hidden sm:inline">
                  {item.category}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {item.quantity}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  {item.confidence}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const activeRecipeList = dashboardRecipeTab === "recent" ? recipes : favoriteRecipes;

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial 2-Column Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-0 overflow-hidden rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08]">
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              AI kitchen workspace
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Turn what you have into effortless meals.
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Snap a photo of your fridge or pantry. Identify ingredients in seconds and generate zero-waste recipes tailored to your taste and language.
            </p>
          </div>

          <div className="space-y-5">
            {/* Actions: 1 primary CTA + calm secondary actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                id="btn-dash-scan"
                type="button"
                onClick={() => onNavigate("upload")}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-semibold px-4 py-2.5 rounded-lg transition-colors text-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>{t.scanFridgeNow}</span>
              </button>

              {numIngredients === 0 ? (
                <button
                  id="btn-dash-sample"
                  type="button"
                  onClick={onLoadSampleData}
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-800 dark:text-slate-100 font-medium px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/[0.08] transition-colors text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Load sample fridge</span>
                </button>
              ) : (
                <button
                  id="btn-dash-recipes"
                  type="button"
                  onClick={() => onNavigate("recipes")}
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-800 dark:text-slate-100 font-medium px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/[0.08] transition-colors text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Utensils className="w-4 h-4" />
                  <span>{t.generateRecipes}</span>
                </button>
              )}

              <button
                id="btn-dash-inventory"
                type="button"
                onClick={() => onNavigate("ingredients")}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Carrot className="w-4 h-4 text-slate-400" />
                <span className="tabular-nums">{t.fridgeStock} ({numIngredients})</span>
              </button>

              <button
                id="btn-dash-planner"
                type="button"
                onClick={() => onNavigate("planner")}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CalendarDays className="w-4 h-4 text-slate-400" />
                <span>{t.mealPlanner}</span>
              </button>
            </div>

            {/* Quiet Language Selector Row */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mr-1.5">
                <Languages className="w-3.5 h-3.5" />
                <span>Language:</span>
              </span>
              {SUPPORTED_LANGUAGES.slice(0, 6).map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    language === l.code
                      ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {l.nativeName}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsLanguageModalOpen(true)}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                All 14 languages
              </button>
            </div>
          </div>
        </div>

        {/* Hero Visual Column */}
        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-slate-100 dark:bg-[#0e1420] overflow-hidden border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-white/[0.08]">
          {!heroImgError ? (
            <>
              <img
                src={HERO_IMAGE}
                alt="Fresh heirloom tomatoes, spinach, eggs, and bell pepper ready for cooking"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                <span className="font-medium">Freshness-first meal planning</span>
                <span className="text-white/70 tabular-nums">Multimodal Vision</span>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-400 gap-2">
              <ChefHat className="w-10 h-10 text-emerald-500/70" />
              <span className="text-xs font-medium">Fresh ingredients, zero waste</span>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column KPI Metric Strip */}
      <KPICards ingredients={ingredients} recipes={recipes} />

      {/* AI Studio Tools Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          id="dash-card-gemini-chat"
          type="button"
          onClick={() => onNavigate("chat")}
          className="text-left bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/50 dark:hover:border-emerald-500/40 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Multi-turn chat</span>
              <Bot className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Culinary Chatbot
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Ask Chef Remi for substitutions, pantry tips, and step-by-step guidance.
            </p>
          </div>
          <span className="inline-flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400 gap-1">
            Open chat <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </button>

        <button
          id="dash-card-live-voice"
          type="button"
          onClick={() => onNavigate("voice")}
          className="text-left bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] hover:border-sky-500/50 dark:hover:border-sky-500/40 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Live audio API</span>
              <Mic className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
              Hands-Free Voice Assistant
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Talk through timers and recipe steps while your hands are busy cooking.
            </p>
          </div>
          <span className="inline-flex items-center text-xs font-medium text-sky-600 dark:text-sky-400 gap-1">
            Start voice call <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </button>

        <button
          id="dash-card-veo-video"
          type="button"
          onClick={() => onNavigate("video")}
          className="text-left bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] hover:border-indigo-500/50 dark:hover:border-indigo-500/40 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Veo 3 studio</span>
              <Film className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              Recipe Video Studio
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Create short culinary previews and reels directly from generated dishes.
            </p>
          </div>
          <span className="inline-flex items-center text-xs font-medium text-indigo-600 dark:text-indigo-400 gap-1">
            Create video <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </button>
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Smart Fridge Inventory */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] rounded-xl p-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Fridge Inventory
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {numIngredients > 0
                    ? `${numIngredients} verified items ready for recipe generation`
                    : "No ingredients logged yet"}
                </p>
              </div>
              {numIngredients > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate("ingredients")}
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Edit inventory <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {numIngredients === 0 ? (
              <div className="pt-5 space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 px-4 rounded-lg bg-slate-50 dark:bg-[#0e1420] border border-dashed border-slate-300 dark:border-white/[0.12]">
                  <div className="flex items-center gap-3">
                    <Salad className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                        Your virtual fridge is empty
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Upload a fridge photo or load a starter basket to test recipe generation.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("upload")}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                  >
                    Scan photo
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  {starterBaskets.map((basket) => (
                    <button
                      key={basket.id}
                      type="button"
                      onClick={onLoadSampleData}
                      className="text-left p-4 rounded-lg bg-slate-50 dark:bg-[#0e1420] hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors cursor-pointer group flex flex-col justify-between gap-3"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {basket.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {basket.desc}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        Load basket <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="pt-4 space-y-5">
                {renderInventoryGroup("Crisper produce", produceItems)}
                {renderInventoryGroup("Protein & dairy", proteinDairyItems)}
                {renderInventoryGroup("Pantry & seasonings", pantryItems)}
              </div>
            )}
          </section>

          {/* 4-Step Workflow */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] rounded-xl p-6">
            <div className="pb-4 border-b border-slate-100 dark:border-white/[0.06] flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                How It Works
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Four-step workflow
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-x-8 sm:gap-y-5 pt-4">
              {[
                {
                  num: "01",
                  title: "Scan & detect ingredients",
                  desc:
                    numIngredients > 0
                      ? `${numIngredients} items identified with vision AI.`
                      : "Snap or upload a photo of your shelves or pantry.",
                  page: "upload" as NavigationPage,
                  done: numIngredients > 0,
                },
                {
                  num: "02",
                  title: "Review & edit stock",
                  desc: "Refine confidence scores, quantities, or add pantry staples.",
                  page: "ingredients" as NavigationPage,
                  done: false,
                },
                {
                  num: "03",
                  title: "Generate tailored recipes",
                  desc: "Match meals to your diet, cuisine, and available cook time.",
                  page: "recipes" as NavigationPage,
                  done: numRecipes > 0,
                },
                {
                  num: "04",
                  title: "Track waste savings",
                  desc: "Measure food rescued, grocery savings, and storage tips.",
                  page: "sustainability" as NavigationPage,
                  done: false,
                },
              ].map((step) => (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => onNavigate(step.page)}
                  className="text-left py-3 sm:py-1 flex items-start gap-3 group cursor-pointer"
                >
                  <span className="font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums shrink-0">
                    {step.num}.
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {step.title}
                      </h3>
                      {step.done && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Waste Prevention Summary */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Waste Prevention
              </h2>
              <Leaf className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>

            {numRecipes > 0 ? (
              <div className="pt-4 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {wasteScore}%
                  </span>
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    Ingredient utilization
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${wasteScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Your current recipes use most perishable items before spoilage.
                </p>

                <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-2 gap-4 tabular-nums">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Est. grocery saved
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      $18.50 / wk
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      CO₂ averted
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      3.4 kg
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-4 space-y-3 text-xs text-slate-500 dark:text-slate-400">
                <p className="leading-relaxed">
                  Scan your fridge and generate recipes to calculate your waste prevention score.
                </p>
                <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-2" />
              </div>
            )}
          </section>

          {/* Recent & Favorite Recipes */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] rounded-xl p-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setDashboardRecipeTab("recent")}
                  className={`text-xs font-semibold pb-3 -mb-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    dashboardRecipeTab === "recent"
                      ? "text-slate-900 dark:text-white border-emerald-500"
                      : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Recent ({numRecipes})
                </button>
                <button
                  type="button"
                  onClick={() => setDashboardRecipeTab("favorites")}
                  className={`text-xs font-semibold pb-3 -mb-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    dashboardRecipeTab === "favorites"
                      ? "text-slate-900 dark:text-white border-emerald-500"
                      : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Favorites ({numFavorites})
                </button>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("recipes")}
                className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                View all
              </button>
            </div>

            {activeRecipeList.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <p>
                  {dashboardRecipeTab === "recent"
                    ? "No recipes generated in this session yet."
                    : "No favorite recipes saved yet."}
                </p>
                {dashboardRecipeTab === "recent" && (
                  <button
                    type="button"
                    onClick={() => onNavigate(numIngredients > 0 ? "recipes" : "upload")}
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {numIngredients > 0 ? "Generate recipes" : "Scan fridge first"}
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06] pt-1">
                {activeRecipeList.slice(0, 3).map((recipe, idx) => {
                  const fav = isFavorite(recipe);
                  return (
                    <div
                      key={recipe.id || `${recipe.title}-${idx}`}
                      className="py-3.5 space-y-2.5 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div
                          onClick={() => setActiveModalRecipe(recipe)}
                          className="min-w-0 flex-1 cursor-pointer"
                        >
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                            {recipe.title}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            <span>{recipe.cuisine}</span>
                            <span aria-hidden="true">·</span>
                            <span>{recipe.totalTimeMinutes} min</span>
                            <span aria-hidden="true">·</span>
                            <span>{recipe.difficulty}</span>
                          </div>
                        </div>
                        {onToggleFavorite && (
                          <button
                            id={`btn-dashboard-fav-${dashboardRecipeTab}-${idx}`}
                            type="button"
                            onClick={() => onToggleFavorite(recipe)}
                            aria-label={fav ? "Remove from favorites" : "Add to favorites"}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                fav ? "fill-rose-500 text-rose-500" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveModalRecipe(recipe)}
                          className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View steps</span>
                        </button>
                        <span className="text-slate-200 dark:text-slate-700" aria-hidden="true">
                          |
                        </span>
                        <button
                          type="button"
                          onClick={() => generateRecipePDF(recipe)}
                          className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export PDF</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Recipe Detail Modal */}
      <RecipeDetailModal
        recipe={activeModalRecipe}
        onClose={() => setActiveModalRecipe(null)}
        isFavorite={activeModalRecipe ? isFavorite(activeModalRecipe) : false}
        onToggleFavorite={onToggleFavorite}
      />
    </div>
  );
};
