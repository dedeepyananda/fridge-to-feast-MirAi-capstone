import React, { useState } from "react";
import {
  Utensils,
  ChefHat,
  Clock,
  Users,
  Flame,
  Leaf,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Sliders,
  AlertCircle,
  Eye,
  Download,
  Heart,
  Search,
  Bookmark,
  BookmarkCheck,
  RotateCcw,
  BookHeart,
  Layers,
  CalendarDays,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { RecipeDetailModal } from "./RecipeDetailModal";
import { Ingredient, Recipe, UserPreferences, NavigationPage } from "../types";
import { generateRecipePDF } from "../utils/pdfExport";
import { useLanguage } from "../context/LanguageContext";

interface RecipesViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  favoriteRecipes: Recipe[];
  userPreferences: UserPreferences;
  onUpdatePreferences: (pref: UserPreferences) => void;
  onRecipesGenerated: (recipes: Recipe[]) => void;
  onToggleFavorite: (recipe: Recipe) => void;
  onNavigate: (page: NavigationPage) => void;
  initialTab?: "all" | "favorites";
}

const DIET_OPTIONS = [
  "Any",
  "Vegetarian",
  "Vegan",
  "Non-Vegetarian",
  "High Protein",
];

const CUISINE_OPTIONS = [
  "Any",
  "Indian",
  "South Indian",
  "North Indian",
  "Italian",
  "Chinese",
  "Mexican",
  "Mediterranean",
];

const DIFFICULTY_OPTIONS: Array<{
  value: "Quick & Easy" | "Intermediate" | "Gourmet";
  label: string;
  badge: string;
  icon: string;
  description: string;
}> = [
  {
    value: "Quick & Easy",
    label: "Quick & Easy",
    badge: "15-25 min",
    icon: "⚡",
    description: "Simple techniques, fast prep, minimal cleanup",
  },
  {
    value: "Intermediate",
    label: "Intermediate",
    badge: "Standard",
    icon: "👨‍🍳",
    description: "Balanced flavor layering & classic cooking methods",
  },
  {
    value: "Gourmet",
    label: "Gourmet",
    badge: "Chef Style",
    icon: "✨",
    description: "Elevated presentation, refined seasoning & artisanal flair",
  },
];

export const RecipesView: React.FC<RecipesViewProps> = ({
  ingredients,
  recipes,
  favoriteRecipes,
  userPreferences,
  onUpdatePreferences,
  onRecipesGenerated,
  onToggleFavorite,
  onNavigate,
  initialTab = "all",
}) => {
  const { language, currentLangMeta, setIsLanguageModalOpen, t } = useLanguage();
  const [formData, setFormData] = useState<UserPreferences>(userPreferences);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);
  const [activeViewTab, setActiveViewTab] = useState<"all" | "favorites">(
    initialTab === "favorites" || (recipes.length === 0 && favoriteRecipes.length > 0)
      ? "favorites"
      : "all"
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [onlyShowFavorites, setOnlyShowFavorites] = useState<boolean>(false);

  const isFavorite = (recipe: Recipe) => {
    return favoriteRecipes.some(
      (fav) => fav.id === recipe.id || fav.title.toLowerCase() === recipe.title.toLowerCase()
    );
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ingredients.length === 0) {
      setErrorMsg(
        "No ingredients detected in session. Please scan a fridge image or add items in the Ingredients tab first."
      );
      return;
    }

    setIsGenerating(true);
    setErrorMsg(null);
    onUpdatePreferences(formData);

    try {
      const response = await fetch("/api/generate-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients,
          diet: formData.diet,
          cuisine: formData.cuisine,
          difficulty: formData.difficulty,
          maxCookingTime: formData.maxCookingTime,
          servings: formData.servings,
          avoidIngredients: formData.avoidIngredients,
          language,
        }),
      });

      const data = await response.json();
      if (data.recipes && data.recipes.length > 0) {
        onRecipesGenerated(data.recipes);
        setActiveViewTab("all");
      } else {
        setErrorMsg("Failed to generate recipes from model. Please try again.");
      }
    } catch (err: any) {
      console.error("Recipe generation error:", err);
      setErrorMsg("Network error connecting to Gemini Chef. Please retry.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Determine list of recipes based on active tab and filters
  const displayedSource = activeViewTab === "favorites" ? favoriteRecipes : recipes;

  const filteredRecipes = displayedSource.filter((recipe) => {
    // If onlyShowFavorites is checked on the 'all' tab
    if (activeViewTab === "all" && onlyShowFavorites && !isFavorite(recipe)) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const matchesTitle = recipe.title.toLowerCase().includes(query);
    const matchesCuisine = recipe.cuisine.toLowerCase().includes(query);
    const matchesDesc = recipe.description.toLowerCase().includes(query);
    const matchesIngredients = recipe.allIngredientsWithAmounts?.some((ing) =>
      ing.toLowerCase().includes(query)
    );
    return matchesTitle || matchesCuisine || matchesDesc || matchesIngredients;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Utensils className="w-6 h-6 text-sky-400" />
            <span>AI Recipe Recommendations</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Customize dietary preferences, bookmark favorites, and explore zero-waste chef creations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick tab switcher pill */}
          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              id="btn-tab-all-recipes"
              type="button"
              onClick={() => setActiveViewTab("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeViewTab === "all"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All ({recipes.length})</span>
            </button>
            <button
              id="btn-tab-saved-favorites"
              type="button"
              onClick={() => setActiveViewTab("favorites")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeViewTab === "favorites"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm"
                  : "text-slate-400 hover:text-rose-400"
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  favoriteRecipes.length > 0 ? "fill-rose-500 text-rose-500" : ""
                }`}
              />
              <span>Favorites ({favoriteRecipes.length})</span>
            </button>
          </div>

          {ingredients.length === 0 && (
            <button
              onClick={() => onNavigate("upload")}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold rounded-lg border border-slate-700 cursor-pointer"
            >
              ← Scan Fridge
            </button>
          )}
        </div>
      </div>

      <KPICards ingredients={ingredients} recipes={recipes} />

      {/* Preferences Form (Only shown when not in dedicated favorites view) */}
      {activeViewTab === "all" && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 md:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Chef Recipe Generation Controls
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsLanguageModalOpen(true)}
              className="self-start sm:self-auto px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 hover:text-white flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-all hover:bg-emerald-900/70"
            >
              <span>{currentLangMeta.flag}</span>
              <span>Output Language: <strong>{currentLangMeta.nativeName}</strong></span>
              <span className="text-[10px] text-emerald-400/80 ml-1 underline">Change</span>
            </button>
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Diet */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Dietary Category
                </label>
                <select
                  value={formData.diet}
                  onChange={(e) => setFormData({ ...formData, diet: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                >
                  {DIET_OPTIONS.map((diet) => (
                    <option key={diet} value={diet}>
                      {diet}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cuisine */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Cuisine Flavor
                </label>
                <select
                  value={formData.cuisine}
                  onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                >
                  {CUISINE_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cooking Time Slider */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">Max Cook Time</label>
                  <span className="text-xs font-bold text-sky-400">
                    ⏱️ {formData.maxCookingTime} min
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={60}
                  step={5}
                  value={formData.maxCookingTime}
                  onChange={(e) =>
                    setFormData({ ...formData, maxCookingTime: Number(e.target.value) })
                  }
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              {/* Servings */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">Servings</label>
                  <span className="text-xs font-bold text-purple-400">
                    👥 {formData.servings} people
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={formData.servings}
                  onChange={(e) =>
                    setFormData({ ...formData, servings: Number(e.target.value) })
                  }
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
              </div>
            </div>

            {/* Difficulty / Cooking Experience Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Cooking Experience & Difficulty Level
                </label>
                <span className="text-[11px] text-sky-400 font-medium">
                  Selected: <span className="font-bold text-white">{formData.difficulty}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const isSelected = formData.difficulty === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      id={`btn-difficulty-${opt.value.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                      onClick={() => setFormData({ ...formData, difficulty: opt.value })}
                      className={`relative p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "bg-slate-800/90 border-sky-500 shadow-md shadow-sky-500/10 ring-1 ring-sky-500/40"
                          : "bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{opt.icon}</span>
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? "text-white" : "text-slate-200"
                            }`}
                          >
                            {opt.label}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            isSelected
                              ? "bg-sky-950 text-sky-300 border-sky-800"
                              : "bg-slate-900 text-slate-400 border-slate-800"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-snug">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Avoid Ingredients */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Ingredients to Avoid (Allergies or Dislikes)
              </label>
              <input
                type="text"
                placeholder="e.g. peanuts, extra garlic, cilantro, dairy"
                value={formData.avoidIngredients}
                onChange={(e) =>
                  setFormData({ ...formData, avoidIngredients: e.target.value })
                }
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3.5 py-2 text-white text-xs outline-none"
              />
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/30 border border-red-800/40 rounded-lg text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-1">
              <button
                id="btn-generate-recipes"
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl shadow-lg shadow-sky-500/20 transition-all text-sm cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gemini Chef Generating 3 Recipes...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate 3 Smart Recipes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recipe Showcase & Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl border ${
                activeViewTab === "favorites"
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              }`}
            >
              {activeViewTab === "favorites" ? (
                <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
              ) : (
                <ChefHat className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>
                  {activeViewTab === "favorites"
                    ? "Saved Favorite Recipes"
                    : "Tailored Recipe Recommendations"}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {filteredRecipes.length} shown
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeViewTab === "favorites"
                  ? "Your bookmarked zero-waste recipes preserved across sessions."
                  : "Click the heart icon on any card to save it to your permanent favorites."}
              </p>
            </div>
          </div>

          {/* Search and Quick Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-recipe-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recipes, ingredients..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            {/* Quick Favorites-Only Filter Toggle when in 'All' tab */}
            {activeViewTab === "all" && (
              <button
                id="btn-filter-only-favs"
                type="button"
                onClick={() => setOnlyShowFavorites(!onlyShowFavorites)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  onlyShowFavorites
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm"
                    : "bg-slate-950 text-slate-400 hover:text-rose-300 border-slate-800 hover:border-rose-500/30"
                }`}
                title="Filter to only show favorited recipes"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    onlyShowFavorites ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
                <span>Only Favorites</span>
              </button>
            )}
          </div>
        </div>

        {/* Recipes Grid */}
        {filteredRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredRecipes.map((recipe, idx) => {
              const isFav = isFavorite(recipe);
              return (
                <div
                  key={recipe.id || `${recipe.title}-${idx}`}
                  onClick={() => setActiveModalRecipe(recipe)}
                  className="bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-900 rounded-2xl p-5 flex flex-col justify-between shadow-sm transition-all group relative cursor-pointer"
                >
                  <div>
                    {/* Top tags & Favorite Heart Button */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-900/40 px-2.5 py-0.5 rounded-full">
                          Recipe {idx + 1}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {recipe.difficulty}
                        </span>
                      </div>

                      {/* Interactive Heart Favorite Toggle */}
                      <button
                        id={`btn-fav-card-${idx}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(recipe);
                        }}
                        className={`p-2 rounded-xl transition-all cursor-pointer border ${
                          isFav
                            ? "bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-sm ring-1 ring-rose-500/30"
                            : "bg-slate-950 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border-slate-800 hover:border-rose-500/30"
                        }`}
                        title={isFav ? "Remove from Favorites" : "Save to Favorites"}
                        aria-label={isFav ? "Remove from Favorites" : "Save to Favorites"}
                      >
                        <Heart
                          className={`w-4 h-4 transition-transform group-hover:scale-110 active:scale-125 ${
                            isFav ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {/* Title & Description */}
                    <h3 className="font-bold text-white text-base group-hover:text-sky-300 transition-colors leading-snug">
                      {recipe.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {recipe.description}
                    </p>

                    {/* Quick Meta */}
                    <div className="grid grid-cols-3 gap-2 my-4 py-2 border-y border-slate-800/80 text-center">
                      <div>
                        <div className="text-[10px] text-slate-500">Total Time</div>
                        <div className="text-xs font-bold text-white mt-0.5">
                          ⏱️ {recipe.totalTimeMinutes ?? ((recipe.prepTimeMinutes || 10) + (recipe.cookTimeMinutes || 15))}m
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">Servings</div>
                        <div className="text-xs font-bold text-white mt-0.5">
                          👥 {recipe.servings ?? 2}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">Calories</div>
                        <div className="text-xs font-bold text-white mt-0.5">
                          🔥 {recipe.nutritionPerServing?.calories ?? 280}
                        </div>
                      </div>
                    </div>

                    {/* Ingredients from fridge */}
                    <div className="space-y-1.5 mb-4">
                      <div className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                        <Leaf className="w-3 h-3" /> Rescued from fridge:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {(recipe.fridgeIngredientsUsed || []).map((ing, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Action */}
                  <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-800/80">
                    <button
                      id={`btn-view-recipe-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveModalRecipe(recipe);
                      }}
                      className="flex-1 py-2.5 px-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-sky-600/20 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Steps</span>
                    </button>

                    <button
                      id={`btn-plan-recipe-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate("planner");
                      }}
                      className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                      title="Add to Weekly Meal Planner"
                    >
                      <CalendarDays className="w-3.5 h-3.5 text-sky-400" />
                      <span className="hidden sm:inline">Plan</span>
                    </button>

                    <button
                      id={`btn-download-card-pdf-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        generateRecipePDF(recipe);
                      }}
                      className="p-2.5 bg-slate-950 hover:bg-emerald-950/60 text-slate-300 hover:text-emerald-400 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs transition-all flex items-center justify-center cursor-pointer shadow-sm"
                      title="Download Clean Print-Ready PDF"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty state */
          <div className="text-center py-12 px-4 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center mx-auto border border-slate-800 text-slate-400">
              {activeViewTab === "favorites" ? (
                <Heart className="w-6 h-6 text-rose-400" />
              ) : (
                <Utensils className="w-6 h-6 text-slate-400" />
              )}
            </div>
            <h3 className="text-base font-bold text-white">
              {activeViewTab === "favorites"
                ? "No saved favorite recipes yet"
                : searchQuery
                ? "No recipes match your search"
                : "No recipes generated yet"}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {activeViewTab === "favorites"
                ? "Click the heart icon on any recipe card to save it here for offline cooking and instant access."
                : searchQuery
                ? "Try adjusting your search keywords or clear the filter."
                : "Generate custom zero-waste chef recipes using the controls above or scan a fridge photo."}
            </p>

            <div className="pt-2 flex justify-center gap-3">
              {activeViewTab === "favorites" && recipes.length > 0 && (
                <button
                  onClick={() => setActiveViewTab("all")}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                >
                  View All Generated Recipes ({recipes.length})
                </button>
              )}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                >
                  Clear Search Filter
                </button>
              )}
            </div>
          </div>
        )}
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
