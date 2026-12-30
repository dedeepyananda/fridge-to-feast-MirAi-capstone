import React, { useState, useMemo } from "react";
import {
  CalendarDays,
  Utensils,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Heart,
  Clock,
  Flame,
  Leaf,
  Layers,
  Search,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Cloud,
  Check,
  Eye,
  Download,
  AlertCircle,
  GripVertical,
  X,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import {
  Recipe,
  MealSlotType,
  PlannedMeal,
  WeeklyMealPlan,
  NavigationPage,
  Ingredient,
} from "../types";
import { RecipeDetailModal } from "./RecipeDetailModal";
import { useAuth } from "../context/AuthContext";

interface MealPlannerViewProps {
  recipes: Recipe[];
  favoriteRecipes: Recipe[];
  ingredients: Ingredient[];
  mealPlan: WeeklyMealPlan;
  onUpdateMealPlan: (newPlan: WeeklyMealPlan) => void;
  onNavigate: (page: NavigationPage) => void;
  onToggleFavorite: (recipe: Recipe) => void;
}

const DAYS_OF_WEEK = [
  { key: "monday", label: "Monday", short: "Mon" },
  { key: "tuesday", label: "Tuesday", short: "Tue" },
  { key: "wednesday", label: "Wednesday", short: "Wed" },
  { key: "thursday", label: "Thursday", short: "Thu" },
  { key: "friday", label: "Friday", short: "Fri" },
  { key: "saturday", label: "Saturday", short: "Sat" },
  { key: "sunday", label: "Sunday", short: "Sun" },
];

const MEAL_SLOTS: Array<{ key: MealSlotType; label: string; icon: string; time: string }> = [
  { key: "breakfast", label: "Breakfast", icon: "🍳", time: "7:00 - 9:00 AM" },
  { key: "lunch", label: "Lunch", icon: "🥗", time: "12:00 - 2:00 PM" },
  { key: "dinner", label: "Dinner", icon: "🍲", time: "6:30 - 8:30 PM" },
  { key: "snack", label: "Snack / Prep", icon: "🍎", time: "Anytime" },
];

// Quick staple recipes for easy filling
const STAPLE_RECIPES: Recipe[] = [
  {
    id: "staple-avocado-toast",
    title: "Herb Avocado Sourdough Toast",
    description: "Crispy toasted sourdough with crushed avocado, chili flakes, sea salt, and a drizzle of olive oil.",
    cuisine: "Modern",
    difficulty: "Easy",
    prepTimeMinutes: 5,
    cookTimeMinutes: 5,
    totalTimeMinutes: 10,
    servings: 1,
    fridgeIngredientsUsed: ["Avocado", "Lemon"],
    additionalPantryItems: ["Sourdough Bread", "Olive Oil", "Red Pepper Flakes", "Sea Salt"],
    allIngredientsWithAmounts: ["2 slices sourdough", "1 ripe avocado", "1/2 lemon juice", "1 tsp chili flakes", "Olive oil"],
    instructions: ["Toast bread slices.", "Mash avocado with lemon juice and salt.", "Spread over toast and garnish with chili flakes."],
    nutritionPerServing: { calories: 310, proteinGrams: 7, carbsGrams: 32, fatGrams: 18 },
    foodWasteReductionExplanation: "Uses up ripe avocados before they turn brown.",
    estimatedWasteSavedKg: 0.2,
  },
  {
    id: "staple-quinoa-bowl",
    title: "Mediterranean Quinoa Rescue Bowl",
    description: "Fluffy quinoa tossed with crisp diced cucumbers, cherry tomatoes, olives, and crumbly feta cheese.",
    cuisine: "Mediterranean",
    difficulty: "Easy",
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    totalTimeMinutes: 25,
    servings: 2,
    fridgeIngredientsUsed: ["Cucumber", "Tomato", "Feta Cheese"],
    additionalPantryItems: ["Quinoa", "Olive Oil", "Oregano", "Lemon"],
    allIngredientsWithAmounts: ["1 cup cooked quinoa", "1 cup cherry tomatoes", "1/2 cucumber diced", "1/4 cup feta", "2 tbsp olive oil"],
    instructions: ["Cook quinoa and let cool slightly.", "Chop vegetables into bite-sized chunks.", "Toss quinoa with vegetables, olive oil, and feta."],
    nutritionPerServing: { calories: 380, proteinGrams: 12, carbsGrams: 48, fatGrams: 16 },
    foodWasteReductionExplanation: "Ideal for incorporating odds and ends of fresh vegetables and salad greens.",
    estimatedWasteSavedKg: 0.35,
  },
  {
    id: "staple-berry-smoothie",
    title: "Antioxidant Green Power Smoothie",
    description: "Refreshing blend of baby spinach, frozen berries, banana, and almond milk for high energy.",
    cuisine: "Beverage",
    difficulty: "Easy",
    prepTimeMinutes: 5,
    cookTimeMinutes: 0,
    totalTimeMinutes: 5,
    servings: 1,
    fridgeIngredientsUsed: ["Spinach", "Banana", "Milk"],
    additionalPantryItems: ["Frozen Berries", "Chia Seeds", "Honey"],
    allIngredientsWithAmounts: ["1 cup spinach", "1 ripe banana", "1/2 cup berries", "1 cup milk", "1 tbsp chia seeds"],
    instructions: ["Place all ingredients in a high-speed blender.", "Blend on high for 60 seconds until creamy and smooth.", "Pour and enjoy immediately."],
    nutritionPerServing: { calories: 240, proteinGrams: 9, carbsGrams: 45, fatGrams: 4 },
    foodWasteReductionExplanation: "Rescues spotty bananas and soft greens.",
    estimatedWasteSavedKg: 0.25,
  },
];

export const MealPlannerView: React.FC<MealPlannerViewProps> = ({
  recipes,
  favoriteRecipes,
  ingredients,
  mealPlan,
  onUpdateMealPlan,
  onNavigate,
  onToggleFavorite,
}) => {
  const { user, cloudSyncStatus } = useAuth();
  const [recipeDrawerTab, setRecipeDrawerTab] = useState<"generated" | "favorites" | "staples">("generated");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [pickerSlot, setPickerSlot] = useState<{ day: string; slot: MealSlotType } | null>(null);
  const [showGroceryList, setShowGroceryList] = useState<boolean>(false);
  const [checkedGroceryItems, setCheckedGroceryItems] = useState<Record<string, boolean>>({});
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Available recipes in drawer
  const availableRecipes = useMemo(() => {
    let list: Recipe[] = [];
    if (recipeDrawerTab === "generated") {
      list = recipes;
    } else if (recipeDrawerTab === "favorites") {
      list = favoriteRecipes;
    } else {
      list = STAPLE_RECIPES;
    }

    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.allIngredientsWithAmounts?.some((ing) => ing.toLowerCase().includes(q))
    );
  }, [recipeDrawerTab, recipes, favoriteRecipes, searchQuery]);

  // Aggregate all planned meals for statistics
  const allPlannedMeals = useMemo(() => {
    const list: PlannedMeal[] = [];
    Object.keys(mealPlan).forEach((day) => {
      const daySlots = mealPlan[day];
      if (daySlots) {
        Object.keys(daySlots).forEach((slot) => {
          const meal = daySlots[slot as MealSlotType];
          if (meal) {
            list.push(meal);
          }
        });
      }
    });
    return list;
  }, [mealPlan]);

  // Summary Metrics
  const totalWasteSavedKg = useMemo(() => {
    return allPlannedMeals.reduce((acc, m) => acc + (m.recipe?.estimatedWasteSavedKg || 0.3), 0);
  }, [allPlannedMeals]);

  const totalWeeklyCalories = useMemo(() => {
    return allPlannedMeals.reduce(
      (acc, m) => acc + (m.recipe?.nutritionPerServing?.calories || 0),
      0
    );
  }, [allPlannedMeals]);

  const totalWeeklyProtein = useMemo(() => {
    return allPlannedMeals.reduce(
      (acc, m) => acc + (m.recipe?.nutritionPerServing?.proteinGrams || 0),
      0
    );
  }, [allPlannedMeals]);

  // Aggregate missing shopping list items across planned meals
  const aggregateGroceryList = useMemo(() => {
    const itemMap: Record<string, { name: string; count: number; recipes: string[] }> = {};

    allPlannedMeals.forEach((meal) => {
      const r = meal.recipe;
      if (!r) return;
      const additional = r.additionalPantryItems || [];
      additional.forEach((item) => {
        const clean = item.trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        if (!itemMap[key]) {
          itemMap[key] = { name: clean, count: 1, recipes: [r.title] };
        } else {
          itemMap[key].count += 1;
          if (!itemMap[key].recipes.includes(r.title)) {
            itemMap[key].recipes.push(r.title);
          }
        }
      });
    });

    return Object.values(itemMap);
  }, [allPlannedMeals]);

  const triggerSaveNotification = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  };

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, recipe: Recipe) => {
    e.dataTransfer.setData("application/json", JSON.stringify({ recipe, origin: "drawer" }));
    e.dataTransfer.effectAllowed = "copyMove";
  };

  const handleMealDragStart = (e: React.DragEvent, meal: PlannedMeal) => {
    e.dataTransfer.setData(
      "application/json",
      JSON.stringify({ recipe: meal.recipe, origin: "calendar", sourceDay: meal.day, sourceSlot: meal.mealType })
    );
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, dayKey: string, slotKey: MealSlotType) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setDragOverSlot(`${dayKey}-${slotKey}`);
  };

  const handleDragLeave = (e: React.DragEvent, dayKey: string, slotKey: MealSlotType) => {
    e.preventDefault();
    if (dragOverSlot === `${dayKey}-${slotKey}`) {
      setDragOverSlot(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetDay: string, targetSlot: MealSlotType) => {
    e.preventDefault();
    setDragOverSlot(null);

    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (!rawData) return;
      const data = JSON.parse(rawData);
      const droppedRecipe: Recipe = data.recipe;
      if (!droppedRecipe) return;

      const newPlan: WeeklyMealPlan = JSON.parse(JSON.stringify(mealPlan || {}));

      // If moved from another calendar slot, remove from origin
      if (data.origin === "calendar" && data.sourceDay && data.sourceSlot) {
        if (newPlan[data.sourceDay]) {
          newPlan[data.sourceDay][data.sourceSlot as MealSlotType] = null;
        }
      }

      // Assign to new target slot
      if (!newPlan[targetDay]) {
        newPlan[targetDay] = {};
      }

      newPlan[targetDay][targetSlot] = {
        id: `planned-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        recipeId: droppedRecipe.id || `recipe-${Date.now()}`,
        recipeTitle: droppedRecipe.title,
        recipe: droppedRecipe,
        day: targetDay,
        mealType: targetSlot,
        servings: droppedRecipe.servings || 2,
        completed: false,
      };

      onUpdateMealPlan(newPlan);
      triggerSaveNotification(`Scheduled "${droppedRecipe.title}" for ${targetDay.toUpperCase()} ${targetSlot}`);
    } catch (err) {
      console.error("Drop failed:", err);
    }
  };

  // Direct Click-to-Assign Handler (e.g. from picker modal)
  const handleAssignRecipeToSlot = (recipe: Recipe, day: string, slot: MealSlotType) => {
    const newPlan: WeeklyMealPlan = JSON.parse(JSON.stringify(mealPlan || {}));
    if (!newPlan[day]) {
      newPlan[day] = {};
    }

    newPlan[day][slot] = {
      id: `planned-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      recipeId: recipe.id || `recipe-${Date.now()}`,
      recipeTitle: recipe.title,
      recipe: recipe,
      day: day,
      mealType: slot,
      servings: recipe.servings || 2,
      completed: false,
    };

    onUpdateMealPlan(newPlan);
    setPickerSlot(null);
    triggerSaveNotification(`Added "${recipe.title}" to ${day} ${slot}`);
  };

  // Remove meal from slot
  const handleRemoveMeal = (day: string, slot: MealSlotType) => {
    const newPlan: WeeklyMealPlan = JSON.parse(JSON.stringify(mealPlan || {}));
    if (newPlan[day] && newPlan[day][slot]) {
      const removedTitle = newPlan[day][slot]?.recipeTitle;
      newPlan[day][slot] = null;
      onUpdateMealPlan(newPlan);
      triggerSaveNotification(`Removed ${removedTitle || "meal"}`);
    }
  };

  // Toggle meal completion
  const handleToggleComplete = (day: string, slot: MealSlotType) => {
    const newPlan: WeeklyMealPlan = JSON.parse(JSON.stringify(mealPlan || {}));
    if (newPlan[day] && newPlan[day][slot]) {
      const current = newPlan[day][slot];
      if (current) {
        current.completed = !current.completed;
        onUpdateMealPlan(newPlan);
      }
    }
  };

  // Clear entire week
  const handleClearWeek = () => {
    if (confirm("Are you sure you want to clear all planned meals for this week?")) {
      onUpdateMealPlan({});
      triggerSaveNotification("Weekly meal plan reset");
    }
  };

  // Auto-Fill Plan intelligently from available recipes
  const handleAutoFillWeek = () => {
    const pool = [...recipes, ...favoriteRecipes, ...STAPLE_RECIPES];
    if (pool.length === 0) {
      alert("No recipes available to auto-fill. Please generate some recipes or add favorites first!");
      return;
    }

    const newPlan: WeeklyMealPlan = {};
    let poolIndex = 0;

    DAYS_OF_WEEK.forEach((day) => {
      newPlan[day.key] = {};
      (["breakfast", "lunch", "dinner"] as MealSlotType[]).forEach((slot) => {
        const recipe = pool[poolIndex % pool.length];
        poolIndex++;
        newPlan[day.key][slot] = {
          id: `planned-${Date.now()}-${day.key}-${slot}`,
          recipeId: recipe.id || `recipe-${poolIndex}`,
          recipeTitle: recipe.title,
          recipe: recipe,
          day: day.key,
          mealType: slot,
          servings: recipe.servings || 2,
          completed: false,
        };
      });
    });

    onUpdateMealPlan(newPlan);
    triggerSaveNotification("Auto-populated 7-day zero-waste meal plan!");
  };

  const isFavorite = (recipe: Recipe) => {
    return favoriteRecipes.some(
      (f) => f.id === recipe.id || f.title.toLowerCase() === recipe.title.toLowerCase()
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <CalendarDays className="w-6 h-6 text-sky-400" />
            <span>Weekly Zero-Waste Meal Planner</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Drag and drop your AI-generated dishes into weekly calendar slots. Seamlessly persisted to Firebase Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Cloud Sync Status Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <Cloud
              className={`w-3.5 h-3.5 ${
                cloudSyncStatus === "synced"
                  ? "text-emerald-400"
                  : cloudSyncStatus === "syncing"
                  ? "text-amber-400 animate-pulse"
                  : "text-slate-400"
              }`}
            />
            <span className="font-semibold">
              {user
                ? cloudSyncStatus === "synced"
                  ? "Firestore Synced"
                  : cloudSyncStatus === "syncing"
                  ? "Syncing..."
                  : "Saved Locally"
                : "Local & Firestore Ready"}
            </span>
          </div>

          <button
            id="btn-toggle-grocery-list"
            type="button"
            onClick={() => setShowGroceryList(!showGroceryList)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
              showGroceryList
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm"
                : "bg-slate-900 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5 text-emerald-400" />
            <span>Smart Grocery List ({aggregateGroceryList.length})</span>
          </button>

          <button
            id="btn-autofill-week"
            type="button"
            onClick={handleAutoFillWeek}
            className="px-3.5 py-1.5 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-400 hover:to-teal-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-sky-500/10 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Fill Plan</span>
          </button>

          {allPlannedMeals.length > 0 && (
            <button
              id="btn-clear-week"
              type="button"
              onClick={handleClearWeek}
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-xl border border-slate-800 hover:border-red-800/40 transition-all cursor-pointer"
              title="Clear all planned meals"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Weekly Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Utensils className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Meals Scheduled
            </div>
            <div className="text-lg font-bold text-white mt-0.5">
              {allPlannedMeals.length} / 28 slots
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Leaf className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Waste Rescued
            </div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">
              ~{totalWasteSavedKg.toFixed(2)} kg
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Total Calories
            </div>
            <div className="text-lg font-bold text-amber-300 mt-0.5">
              {totalWeeklyCalories.toLocaleString()} kcal
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Total Protein
            </div>
            <div className="text-lg font-bold text-purple-300 mt-0.5">
              {totalWeeklyProtein} g
            </div>
          </div>
        </div>
      </div>

      {/* Optional Grocery Modal / Collapsible Section */}
      {showGroceryList && (
        <div className="bg-slate-900/95 border border-emerald-500/30 rounded-2xl p-5 md:p-6 shadow-xl space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <ShoppingCart className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-sm font-bold text-white">Smart Grocery & Missing Pantry Items</h3>
                <p className="text-xs text-slate-400">
                  Aggregated from your {allPlannedMeals.length} planned recipes for this week.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowGroceryList(false)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {aggregateGroceryList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {aggregateGroceryList.map((item, idx) => {
                const isChecked = !!checkedGroceryItems[item.name.toLowerCase()];
                return (
                  <div
                    key={idx}
                    onClick={() =>
                      setCheckedGroceryItems((prev) => ({
                        ...prev,
                        [item.name.toLowerCase()]: !isChecked,
                      }))
                    }
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                      isChecked
                        ? "bg-slate-950/60 border-slate-800 text-slate-500 line-through opacity-70"
                        : "bg-slate-950 border-slate-800/90 text-slate-200 hover:border-emerald-500/40"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          isChecked
                            ? "bg-emerald-500 border-emerald-500 text-slate-950"
                            : "border-slate-700 bg-slate-900"
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold truncate">{item.name}</span>
                    </div>
                    {item.count > 1 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-400 shrink-0">
                        x{item.count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs">
              No additional ingredients required for your planned meals yet. Add recipes to the calendar above!
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Recipe Side Tray + Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Top: Draggable Recipe Palette Drawer */}
        <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-bold text-white">Recipe Palette</h2>
            </div>
            <span className="text-[11px] text-slate-400">Drag card to calendar</span>
          </div>

          {/* Palette Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRecipeDrawerTab("generated")}
              className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer truncate ${
                recipeDrawerTab === "generated"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Generated ({recipes.length})
            </button>
            <button
              type="button"
              onClick={() => setRecipeDrawerTab("favorites")}
              className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer truncate flex items-center justify-center gap-1 ${
                recipeDrawerTab === "favorites"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  : "text-slate-400 hover:text-rose-400"
              }`}
            >
              <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
              <span>Favs ({favoriteRecipes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setRecipeDrawerTab("staples")}
              className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer truncate ${
                recipeDrawerTab === "staples"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "text-slate-400 hover:text-amber-400"
              }`}
            >
              Staples ({STAPLE_RECIPES.length})
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes to schedule..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none"
            />
          </div>

          {/* Recipe Card List for Dragging */}
          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {availableRecipes.length > 0 ? (
              availableRecipes.map((recipe, idx) => {
                const isFav = isFavorite(recipe);
                return (
                  <div
                    key={recipe.id || `${recipe.title}-${idx}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, recipe)}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-900 cursor-grab active:cursor-grabbing transition-all group shadow-sm flex items-start gap-2.5 relative select-none"
                  >
                    <div className="mt-1 text-slate-500 group-hover:text-sky-400 transition-colors">
                      <GripVertical className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <h4 className="text-xs font-bold text-white truncate group-hover:text-sky-300 transition-colors">
                          {recipe.title}
                        </h4>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(recipe);
                          }}
                          className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          title={isFav ? "Remove Favorite" : "Save Favorite"}
                        >
                          <Heart
                            className={`w-3 h-3 ${
                              isFav ? "fill-rose-500 text-rose-500" : ""
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1.5">
                        <span className="flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5 text-sky-400" />
                          {recipe.totalTimeMinutes}m
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5 text-amber-400" />
                          {recipe.nutritionPerServing?.calories} kcal
                        </span>
                        <span>•</span>
                        <span className="text-emerald-400 font-semibold truncate max-w-[80px]">
                          {recipe.cuisine}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[10px] text-slate-500 truncate">
                          {recipe.fridgeIngredientsUsed?.length || 0} rescued items
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveModalRecipe(recipe)}
                          className="text-[10px] text-sky-400 hover:underline flex items-center gap-0.5 cursor-pointer font-semibold"
                        >
                          <Eye className="w-2.5 h-2.5" />
                          <span>View</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 px-3 bg-slate-950/50 rounded-xl border border-slate-800/80 space-y-2">
                <Utensils className="w-5 h-5 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-400">
                  {recipeDrawerTab === "generated"
                    ? "No AI recipes generated in this session."
                    : recipeDrawerTab === "favorites"
                    ? "No favorite recipes saved yet."
                    : "No matching staples found."}
                </p>
                {recipeDrawerTab === "generated" && (
                  <button
                    onClick={() => onNavigate("recipes")}
                    className="text-xs text-sky-400 font-bold hover:underline cursor-pointer"
                  >
                    Go to Recipe Generator →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right / Center: 7-Day Calendar Grid */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-bold text-white">7-Day Weekly Schedule</h2>
              </div>
              <div className="text-xs text-slate-400">
                Tip: Drag recipes into any slot or tap <span className="text-sky-400 font-bold">+</span> to assign
              </div>
            </div>

            {/* Calendar Days */}
            <div className="space-y-4">
              {DAYS_OF_WEEK.map((day) => {
                const dayPlan = mealPlan[day.key] || {};
                return (
                  <div
                    key={day.key}
                    className="p-3.5 md:p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 shadow-sm space-y-3"
                  >
                    {/* Day Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                          {day.label}
                        </h3>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        {
                          Object.values(dayPlan).filter((m) => m !== null && m !== undefined)
                            .length
                        }{" "}
                        / 4 planned
                      </span>
                    </div>

                    {/* Meal Slots Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                      {MEAL_SLOTS.map((slot) => {
                        const meal = dayPlan[slot.key];
                        const isDragOver = dragOverSlot === `${day.key}-${slot.key}`;

                        return (
                          <div
                            key={slot.key}
                            onDragOver={(e) => handleDragOver(e, day.key, slot.key)}
                            onDragLeave={(e) => handleDragLeave(e, day.key, slot.key)}
                            onDrop={(e) => handleDrop(e, day.key, slot.key)}
                            className={`min-h-[105px] rounded-xl border p-2.5 flex flex-col justify-between transition-all relative ${
                              isDragOver
                                ? "bg-sky-950/50 border-sky-400 ring-2 ring-sky-400/30 scale-[1.02]"
                                : meal
                                ? meal.completed
                                  ? "bg-slate-900/90 border-emerald-800/40 opacity-75"
                                  : "bg-slate-900/90 border-slate-800 hover:border-slate-700"
                                : "bg-slate-950/50 border-dashed border-slate-800 hover:border-slate-700"
                            }`}
                          >
                            {/* Slot Tag */}
                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-1">
                              <span className="flex items-center gap-1">
                                <span>{slot.icon}</span>
                                <span>{slot.label}</span>
                              </span>
                              {meal && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMeal(day.key, slot.key)}
                                  className="text-slate-500 hover:text-red-400 p-0.5 rounded cursor-pointer transition-colors"
                                  title="Remove from slot"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {/* Slot Content */}
                            {meal ? (
                              <div
                                draggable
                                onDragStart={(e) => handleMealDragStart(e, meal)}
                                className="cursor-grab active:cursor-grabbing space-y-1.5 flex-1 flex flex-col justify-between"
                              >
                                <div>
                                  <div
                                    onClick={() => setActiveModalRecipe(meal.recipe)}
                                    className={`text-xs font-bold line-clamp-2 hover:text-sky-300 cursor-pointer transition-colors leading-tight ${
                                      meal.completed ? "line-through text-slate-400" : "text-white"
                                    }`}
                                    title={meal.recipeTitle}
                                  >
                                    {meal.recipeTitle}
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                                    <span>⏱️ {meal.recipe?.totalTimeMinutes || 20}m</span>
                                    <span>🔥 {meal.recipe?.nutritionPerServing?.calories || 300}</span>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 mt-1">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleComplete(day.key, slot.key)}
                                    className={`text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                                      meal.completed
                                        ? "text-emerald-400"
                                        : "text-slate-500 hover:text-emerald-400"
                                    }`}
                                    title="Toggle cooked status"
                                  >
                                    <CheckCircle2
                                      className={`w-3 h-3 ${
                                        meal.completed ? "text-emerald-400" : ""
                                      }`}
                                    />
                                    <span>{meal.completed ? "Cooked" : "Mark Done"}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setActiveModalRecipe(meal.recipe)}
                                    className="text-[10px] text-sky-400 hover:underline font-semibold cursor-pointer"
                                  >
                                    View
                                  </button>
                                </div>
                              </div>
                            ) : (
                              /* Empty Drop Zone */
                              <div
                                onClick={() => setPickerSlot({ day: day.key, slot: slot.key })}
                                className="flex-1 flex flex-col items-center justify-center py-2 text-center cursor-pointer group/empty"
                              >
                                <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 group-hover/empty:text-sky-400 group-hover/empty:border-sky-500/50 transition-all mb-1">
                                  <Plus className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-[10px] text-slate-500 group-hover/empty:text-slate-400 transition-colors">
                                  Drop or Tap
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Accessible Recipe Picker Modal for Tap / Click to Assign */}
      {pickerSlot && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-5 md:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white">
                  Schedule Meal for {pickerSlot.day.toUpperCase()} {pickerSlot.slot.toUpperCase()}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select a recipe to assign to this calendar slot.
                </p>
              </div>
              <button
                onClick={() => setPickerSlot(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
              {[...recipes, ...favoriteRecipes, ...STAPLE_RECIPES].map((r, i) => (
                <div
                  key={r.id || i}
                  onClick={() => handleAssignRecipeToSlot(r, pickerSlot.day, pickerSlot.slot)}
                  className="p-3 bg-slate-950 border border-slate-800 hover:border-sky-500/50 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                      {r.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                      {r.description}
                    </p>
                  </div>
                  <button className="px-3 py-1 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg text-xs font-bold group-hover:bg-sky-500 group-hover:text-slate-950 transition-all shrink-0">
                    Assign
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
