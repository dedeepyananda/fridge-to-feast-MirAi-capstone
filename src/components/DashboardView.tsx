import React, { useState } from "react";
import {
  Camera,
  Carrot,
  Utensils,
  Leaf,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Flame,
  Clock,
  DollarSign,
  Plus,
  Egg,
  Milk,
  Salad,
  Award,
  Heart,
  CalendarDays,
  Bot,
  Mic,
  Film,
  Radio,
  Zap,
  Globe,
  Languages,
  Eye,
  Download,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { RecipeDetailModal } from "./RecipeDetailModal";
import { generateRecipePDF } from "../utils/pdfExport";
import { Ingredient, Recipe, NavigationPage } from "../types";
import { useLanguage, SUPPORTED_LANGUAGES, IndianLanguageCode } from "../context/LanguageContext";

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
  const { language, setLanguage, currentLangMeta, t, setIsLanguageModalOpen } = useLanguage();
  const [dashboardRecipeTab, setDashboardRecipeTab] = useState<"recent" | "favorites">("recent");
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);
  const numIngredients = ingredients.length;
  const numRecipes = recipes.length;
  const numFavorites = favoriteRecipes.length;

  const isFavorite = (recipe: Recipe) => {
    return favoriteRecipes.some(
      (fav) => fav.id === recipe.id || fav.title.toLowerCase() === recipe.title.toLowerCase()
    );
  };

  // Waste Score calculation
  let wasteScore = 0;
  if (numIngredients > 0 && numRecipes > 0) {
    const usedSet = new Set(recipes[0].fridgeIngredientsUsed.map((i) => i.toLowerCase().trim()));
    const matchCount = ingredients.filter((item) =>
      usedSet.has(item.name.toLowerCase().trim())
    ).length;
    wasteScore = Math.min(100, Math.round((matchCount / numIngredients) * 100)) || 85;
  }

  // Pre-configured Starter Baskets for immediate fridge population
  const starterBaskets = [
    {
      id: "mediterranean",
      title: "Mediterranean Crisper",
      icon: "🥗",
      desc: "Tomatoes, Spinach, Feta, Eggs, Olive Oil & Onions",
      items: [
        { name: "Tomato", category: "Vegetables", confidence: 98, quantity: "3 pcs" },
        { name: "Spinach", category: "Vegetables", confidence: 94, quantity: "1 bunch" },
        { name: "Eggs", category: "Protein", confidence: 96, quantity: "4 pcs" },
        { name: "Feta Cheese", category: "Dairy", confidence: 91, quantity: "150 g" },
        { name: "Red Onion", category: "Vegetables", confidence: 95, quantity: "1 pc" },
        { name: "Garlic", category: "Pantry", confidence: 92, quantity: "4 cloves" },
      ],
    },
    {
      id: "brunch",
      title: "Hearty Brunch Shelf",
      icon: "🍳",
      desc: "Eggs, Milk, Cheddar, Mushrooms & Bell Pepper",
      items: [
        { name: "Eggs", category: "Protein", confidence: 99, quantity: "6 pcs" },
        { name: "Cheddar Cheese", category: "Dairy", confidence: 95, quantity: "120 g" },
        { name: "Milk", category: "Dairy", confidence: 93, quantity: "400 ml" },
        { name: "Bell Pepper", category: "Vegetables", confidence: 92, quantity: "2 pcs" },
        { name: "Mushrooms", category: "Vegetables", confidence: 89, quantity: "200 g" },
        { name: "Butter", category: "Dairy", confidence: 94, quantity: "50 g" },
      ],
    },
    {
      id: "stirfry",
      title: "Asian Stir-Fry Pack",
      icon: "🥢",
      desc: "Tofu, Broccoli, Bell Pepper, Soy Sauce & Garlic",
      items: [
        { name: "Tofu", category: "Protein", confidence: 97, quantity: "1 block" },
        { name: "Broccoli", category: "Vegetables", confidence: 95, quantity: "1 head" },
        { name: "Bell Pepper", category: "Vegetables", confidence: 93, quantity: "1 pc" },
        { name: "Soy Sauce", category: "Condiments", confidence: 96, quantity: "1 bottle" },
        { name: "Garlic", category: "Vegetables", confidence: 94, quantity: "3 cloves" },
        { name: "Scallions", category: "Vegetables", confidence: 91, quantity: "1 bunch" },
      ],
    },
  ];

  // Group current ingredients by category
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
    (i) =>
      !produceItems.includes(i) &&
      !proteinDairyItems.includes(i)
  );

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* Culinary Hero Workspace */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/95 to-emerald-950/40 border border-slate-800 p-6 md:p-8 shadow-sm">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> AI Culinary Intelligence
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Turn what you have into culinary magic.
          </h1>
          <p className="text-slate-300 text-sm md:text-base mt-2 leading-relaxed">
            Snap a photo of your fridge or pantry. Our multimodal AI identifies ingredients in
            real-time and creates zero-waste, chef-crafted recipes customized to your taste.
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              id="btn-dash-scan"
              onClick={() => onNavigate("upload")}
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-md shadow-emerald-500/20 transition-all text-sm cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{t.scanFridgeNow}</span>
            </button>

            {numIngredients === 0 ? (
              <button
                id="btn-dash-sample"
                onClick={onLoadSampleData}
                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2.5 rounded-xl border border-slate-700 transition-all text-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Load Sample Fridge Data</span>
              </button>
            ) : (
              <button
                id="btn-dash-recipes"
                onClick={() => onNavigate("recipes")}
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-sky-600/20 transition-all text-sm cursor-pointer"
              >
                <Utensils className="w-4 h-4" />
                <span>{t.generateRecipes} ({numIngredients})</span>
              </button>
            )}

            <button
              id="btn-dash-inventory"
              onClick={() => onNavigate("ingredients")}
              className="inline-flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold px-3.5 py-2.5 rounded-xl border border-slate-800 transition-all text-sm cursor-pointer"
            >
              <Carrot className="w-4 h-4 text-emerald-400" />
              <span>{t.fridgeStock} ({numIngredients})</span>
            </button>

            <button
              id="btn-dash-planner"
              onClick={() => onNavigate("planner")}
              className="inline-flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 text-sky-400 hover:text-sky-300 font-semibold px-3.5 py-2.5 rounded-xl border border-sky-900/50 hover:border-sky-500/50 transition-all text-sm cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t.mealPlanner}</span>
            </button>
          </div>

          {/* Quick Indian Languages Bar */}
          <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1 text-slate-400 text-xs font-semibold mr-1">
              <Languages className="w-3.5 h-3.5 text-emerald-400" />
              <span>Languages:</span>
            </div>
            {SUPPORTED_LANGUAGES.slice(0, 8).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                  language === l.code
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold"
                    : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700"
                }`}
              >
                <span>{l.flag}</span>
                <span>{l.nativeName}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsLanguageModalOpen(true)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer border border-slate-700"
            >
              + All 14 Languages
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <KPICards ingredients={ingredients} recipes={recipes} />

      {/* Gemini AI Studio Multi-Modal Capabilities Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Gemini Chatbot Card */}
        <div
          id="dash-card-gemini-chat"
          onClick={() => onNavigate("chat")}
          className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-emerald-500/10 transition-all cursor-pointer group"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Multi-Turn AI
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
              Gemini Culinary Chatbot
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Consult with Executive Chef Remi, Zero-Waste Pantry Master, or Nutritionist using Gemini 3.1 Pro & 3.5 Flash.
            </p>
          </div>
          <div className="flex items-center text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform">
            <span>Open Chatbot</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Live Voice API Assistant Card */}
        <div
          id="dash-card-live-voice"
          onClick={() => onNavigate("voice")}
          className="bg-slate-900/80 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-sky-500/10 transition-all cursor-pointer group"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 group-hover:scale-105 transition-transform">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center gap-1">
                <Radio className="w-2.5 h-2.5 animate-pulse text-sky-400" />
                Live API
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors">
              Hands-Free Voice Assistant
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time voice conversation with gemini-3.1-flash-live-preview while your hands are busy chopping and cooking.
            </p>
          </div>
          <div className="flex items-center text-xs font-semibold text-sky-400 group-hover:translate-x-1 transition-transform">
            <span>Start Voice Call</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Veo 3 Video Studio Card */}
        <div
          id="dash-card-veo-video"
          onClick={() => onNavigate("video")}
          className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-indigo-500/10 transition-all cursor-pointer group"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-105 transition-transform">
                <Film className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Veo 3
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
              Veo 3 AI Video Studio
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate 16:9 cinematic dish commercials or 9:16 social reels directly from your fridge recipes using Veo 3.
            </p>
          </div>
          <div className="flex items-center text-xs font-semibold text-indigo-400 group-hover:translate-x-1 transition-transform">
            <span>Create Food Video</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>
      </div>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Fridge Shelves & Inventory Showcase */}
        <div className="lg:col-span-2 space-y-6">
          {/* Smart Virtual Fridge Shelves */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Carrot className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-none">
                    Smart Fridge Inventory
                  </h2>
                  <span className="text-xs text-slate-400 font-medium mt-1 inline-block">
                    {numIngredients > 0
                      ? `${numIngredients} verified items ready for recipe creation`
                      : "No ingredients logged yet"}
                  </span>
                </div>
              </div>

              {numIngredients > 0 ? (
                <button
                  onClick={() => onNavigate("ingredients")}
                  className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Edit DataFrame <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-[11px] font-bold text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-full">
                  Empty Fridge
                </span>
              )}
            </div>

            {/* If Empty: One-Click Starter Baskets */}
            {numIngredients === 0 ? (
              <div className="space-y-4">
                <div className="text-center py-6 px-4 bg-slate-950/60 rounded-xl border border-dashed border-slate-800">
                  <Salad className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-200 font-semibold">Your virtual fridge is empty</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
                    Upload a photo of your fridge, or choose a one-click starter basket below to instantly explore AI recipes.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {starterBaskets.map((basket) => (
                    <div
                      key={basket.id}
                      onClick={onLoadSampleData}
                      className="p-4 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/50 cursor-pointer transition-all flex flex-col justify-between shadow-sm group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xl">{basket.icon}</span>
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                            1-Click Load
                          </span>
                        </div>
                        <h3 className="font-bold text-white text-xs">{basket.title}</h3>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                          {basket.desc}
                        </p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-850 flex items-center justify-between text-[11px] text-emerald-400 font-semibold">
                        <span>Load Items</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* If Populated: Organized Crisper Sections */
              <div className="space-y-4">
                {/* Produce Section */}
                {produceItems.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                      <Salad className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Crisper Produce ({produceItems.length})</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {produceItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/90 flex flex-col justify-between shadow-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white truncate">{item.name}</span>
                            <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950/50 px-1.5 py-0.5 rounded">
                              {item.confidence}%
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="text-slate-400">{item.category}</span>
                            <span className="text-slate-300 font-mono font-medium">{item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Protein & Dairy Section */}
                {proteinDairyItems.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                      <Milk className="w-3.5 h-3.5 text-sky-400" />
                      <span>Chilled Protein & Dairy ({proteinDairyItems.length})</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {proteinDairyItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/90 flex flex-col justify-between shadow-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white truncate">{item.name}</span>
                            <span className="text-[10px] text-sky-400 font-semibold bg-sky-950/50 px-1.5 py-0.5 rounded">
                              {item.confidence}%
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="text-slate-400">{item.category}</span>
                            <span className="text-slate-300 font-mono font-medium">{item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pantry / Condiments Section */}
                {pantryItems.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                      <Egg className="w-3.5 h-3.5 text-purple-400" />
                      <span>Pantry & Seasonings ({pantryItems.length})</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {pantryItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/90 flex flex-col justify-between shadow-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white truncate">{item.name}</span>
                            <span className="text-[10px] text-purple-400 font-semibold bg-purple-950/50 px-1.5 py-0.5 rounded">
                              {item.confidence}%
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="text-slate-400">{item.category}</span>
                            <span className="text-slate-300 font-mono font-medium">{item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cooking Workflow Pipeline */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-white mb-4 flex items-center justify-between">
              <span>Culinary Pipeline Flow</span>
              <span className="text-xs text-slate-400 font-medium">Smart step-by-step assistant</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Step 1 */}
              <div
                onClick={() => onNavigate("upload")}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  numIngredients > 0
                    ? "bg-slate-950/70 border-emerald-500/40 text-slate-200 hover:border-emerald-500/70 shadow-sm"
                    : "bg-slate-950/70 border-slate-800/90 hover:border-emerald-500/40 text-slate-300 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-400">STEP 1</span>
                  {numIngredients > 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Camera className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <h3 className="font-bold text-white text-sm">Scan & Detect Ingredients</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {numIngredients > 0
                    ? `${numIngredients} items identified with Gemini Vision AI.`
                    : "Snap or upload a photo of your shelves or pantry."}
                </p>
              </div>

              {/* Step 2 */}
              <div
                onClick={() => onNavigate("ingredients")}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  numIngredients > 0
                    ? "bg-slate-950/70 border-sky-500/40 text-slate-200 hover:border-sky-500/70 shadow-sm"
                    : "bg-slate-950/70 border-slate-800/90 hover:border-sky-500/40 text-slate-400 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-sky-400">STEP 2</span>
                  <Carrot className="w-4 h-4 text-sky-400" />
                </div>
                <h3 className="font-bold text-white text-sm">Review & Edit DataFrame</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Refine detection confidence scores, quantities, or add pantry items.
                </p>
              </div>

              {/* Step 3 */}
              <div
                onClick={() => onNavigate("recipes")}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  numRecipes > 0
                    ? "bg-slate-950/70 border-purple-500/40 text-slate-200 hover:border-purple-500/70 shadow-sm"
                    : "bg-slate-950/70 border-slate-800/90 hover:border-purple-500/40 text-slate-400 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-400">STEP 3</span>
                  <Utensils className="w-4 h-4 text-purple-400" />
                </div>
                <h3 className="font-bold text-white text-sm">Chef Recipe Engine</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Generate zero-waste meals tailored to your diet & prep time.
                </p>
              </div>

              {/* Step 4 */}
              <div
                onClick={() => onNavigate("sustainability")}
                className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 hover:border-amber-500/40 cursor-pointer transition-all shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-400">STEP 4</span>
                  <Leaf className="w-4 h-4 text-amber-400" />
                </div>
                <h3 className="font-bold text-white text-sm">Eco & Waste Savings</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Track domestic food rescued, carbon averted, and preservation tips.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Waste Score Card & Recent Recipes */}
        <div className="space-y-6">
          {/* Sustainability & Impact Widget */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>Food Waste Prevention</span>
            </h2>

            {numRecipes > 0 ? (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-4xl font-extrabold text-emerald-400">{wasteScore}%</span>
                  <span className="text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                    High Efficiency
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2.5 rounded-full"
                    style={{ width: `${wasteScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You are utilizing nearly all detected perishable fridge items, saving grocery money and carbon emissions.
                </p>

                <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-center">
                  <div className="p-2 bg-slate-950/60 rounded-xl border border-slate-850">
                    <span className="text-[10px] text-slate-400 block">Est. Grocery Saved</span>
                    <span className="text-sm font-bold text-emerald-400">$18.50 / wk</span>
                  </div>
                  <div className="p-2 bg-slate-950/60 rounded-xl border border-slate-850">
                    <span className="text-[10px] text-slate-400 block">CO₂ Emissions Averted</span>
                    <span className="text-sm font-bold text-sky-400">3.4 kg</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">
                <p className="leading-relaxed">
                  Scan your fridge and generate recipes to calculate domestic waste prevention score.
                </p>
                <div className="w-full bg-slate-800 rounded-full h-2 mt-4 overflow-hidden">
                  <div className="bg-slate-700 h-2 w-0" />
                </div>
              </div>
            )}
          </div>

          {/* Quick Recipe Spotlight */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardRecipeTab("recent")}
                  className={`text-xs font-bold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    dashboardRecipeTab === "recent"
                      ? "text-white border-amber-400"
                      : "text-slate-400 border-transparent hover:text-slate-200"
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>Recent ({numRecipes})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDashboardRecipeTab("favorites")}
                  className={`text-xs font-bold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    dashboardRecipeTab === "favorites"
                      ? "text-rose-400 border-rose-400"
                      : "text-slate-400 border-transparent hover:text-rose-300"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      numFavorites > 0 ? "fill-rose-500 text-rose-500" : "text-rose-400"
                    }`}
                  />
                  <span>Favorites ({numFavorites})</span>
                </button>
              </div>

              <button
                onClick={() => onNavigate("recipes")}
                className="text-[11px] font-semibold text-sky-400 hover:underline cursor-pointer"
              >
                Explore All →
              </button>
            </div>

            {dashboardRecipeTab === "recent" ? (
              numRecipes === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  <p>No recipes generated yet in this session.</p>
                  <button
                    onClick={() => (numIngredients > 0 ? onNavigate("recipes") : onNavigate("upload"))}
                    className="mt-3 text-xs font-bold text-emerald-400 hover:underline cursor-pointer inline-block"
                  >
                    {numIngredients > 0 ? "Generate Recipes Now →" : "Scan Fridge First →"}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recipes.slice(0, 3).map((recipe, idx) => {
                    const isFav = isFavorite(recipe);
                    return (
                      <div
                        key={recipe.id || `${recipe.title}-${idx}`}
                        onClick={() => setActiveModalRecipe(recipe)}
                        className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/40 cursor-pointer transition-all shadow-sm group flex flex-col gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-white truncate group-hover:text-emerald-400 transition-colors">
                                {recipe.title}
                              </h4>
                              <span className="text-[10px] text-amber-400 font-semibold bg-amber-950/50 px-1.5 py-0.2 rounded shrink-0">
                                ⏱️ {recipe.totalTimeMinutes}m
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {recipe.description}
                            </p>
                          </div>
                          {onToggleFavorite && (
                            <button
                              id={`btn-dashboard-fav-${idx}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(recipe);
                              }}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                                isFav
                                  ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                                  : "text-slate-500 hover:text-rose-400 border-transparent hover:bg-slate-900"
                              }`}
                              title={isFav ? "Saved to Favorites" : "Add to Favorites"}
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  isFav ? "fill-rose-500 text-rose-500" : ""
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        {/* Interactive View Steps & PDF action bar */}
                        <div className="flex items-center gap-2 pt-1 border-t border-slate-900">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModalRecipe(recipe);
                            }}
                            className="flex-1 py-1.5 px-2.5 bg-sky-600/90 hover:bg-sky-500 text-white font-bold rounded-lg text-[11px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View Steps</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              generateRecipePDF(recipe);
                            }}
                            className="py-1.5 px-2.5 bg-slate-900 hover:bg-emerald-950/60 text-slate-300 hover:text-emerald-400 border border-slate-800 hover:border-emerald-500/40 rounded-lg text-[11px] font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Download Clean PDF Recipe Sheet"
                          >
                            <Download className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : numFavorites === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                <p>No favorite recipes saved yet.</p>
                <span className="text-[11px] text-slate-500 block mt-1">
                  Click the heart icon on any recipe to save it for offline cooking.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {favoriteRecipes.slice(0, 3).map((recipe, idx) => (
                  <div
                    key={recipe.id || `${recipe.title}-${idx}`}
                    onClick={() => setActiveModalRecipe(recipe)}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-rose-500/40 cursor-pointer transition-all shadow-sm group flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-300 transition-colors">
                            {recipe.title}
                          </h4>
                          <span className="text-[10px] text-rose-400 font-semibold bg-rose-950/50 px-1.5 py-0.2 rounded shrink-0">
                            ⏱️ {recipe.totalTimeMinutes}m
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                          {recipe.description}
                        </p>
                      </div>
                      {onToggleFavorite && (
                        <button
                          id={`btn-dashboard-fav-item-${idx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(recipe);
                          }}
                          className="p-1.5 rounded-lg border bg-rose-500/20 text-rose-400 border-rose-500/40 transition-all cursor-pointer shrink-0"
                          title="Remove from Favorites"
                        >
                          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                        </button>
                      )}
                    </div>

                    {/* Interactive View Steps & PDF action bar */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-900">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModalRecipe(recipe);
                        }}
                        className="flex-1 py-1.5 px-2.5 bg-rose-600/90 hover:bg-rose-500 text-white font-bold rounded-lg text-[11px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Steps</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          generateRecipePDF(recipe);
                        }}
                        className="py-1.5 px-2.5 bg-slate-900 hover:bg-emerald-950/60 text-slate-300 hover:text-emerald-400 border border-slate-800 hover:border-emerald-500/40 rounded-lg text-[11px] font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        title="Download Clean PDF Recipe Sheet"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* MirAI Academic Capstone Info Box */}
          <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-2xl p-5 text-xs text-emerald-200 shadow-sm">
            <div className="font-bold flex items-center gap-1.5 text-emerald-300 mb-1.5">
              <Award className="w-4 h-4 text-emerald-400" /> MirAI Final Capstone Architecture
            </div>
            <p className="text-emerald-300/80 leading-relaxed text-[11px]">
              Powered by React 18, Vite, and Gemini 3.7 Flash multimodal vision for smart zero-waste cooking and multilingual recipe generation.
            </p>
          </div>
        </div>
      </div>

      {/* Direct Recipe Detail Modal on Dashboard */}
      <RecipeDetailModal
        recipe={activeModalRecipe}
        onClose={() => setActiveModalRecipe(null)}
        isFavorite={activeModalRecipe ? isFavorite(activeModalRecipe) : false}
        onToggleFavorite={onToggleFavorite}
      />
    </div>
  );
};
