import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { DashboardView } from "./components/DashboardView";
import { UploadCaptureView } from "./components/UploadCaptureView";
import { IngredientsEditorView } from "./components/IngredientsEditorView";
import { RecipesView } from "./components/RecipesView";
import { MealPlannerView } from "./components/MealPlannerView";
import { AnalyticsView } from "./components/AnalyticsView";
import { SustainabilityView } from "./components/SustainabilityView";
import { SettingsView } from "./components/SettingsView";
import { AboutView } from "./components/AboutView";
import { StreamlitHubView } from "./components/StreamlitHubView";
import { GeminiChatbot } from "./components/GeminiChatbot";
import { LiveVoiceCookAssistant } from "./components/LiveVoiceCookAssistant";
import { VeoVideoStudio } from "./components/VeoVideoStudio";
import { LoginPage } from "./components/LoginPage";
import { InteractiveTourModal } from "./components/InteractiveTourModal";
import { UnauthorizedDomainModal } from "./components/UnauthorizedDomainModal";
import { LanguageSelectorModal } from "./components/LanguageSelectorModal";
import { Ingredient, Recipe, UserPreferences, NavigationPage, WeeklyMealPlan } from "./types";
import { Menu, Sparkles, Sun, Moon, Play, HelpCircle, Globe, Languages, ChefHat } from "lucide-react";
import { useTheme } from "./context/ThemeContext";
import { useAuth } from "./context/AuthContext";
import { useLanguage } from "./context/LanguageContext";
import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export default function App() {
  const [currentPage, setCurrentPage] = useState<NavigationPage>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);

  const { effectiveTheme, toggleTheme } = useTheme();
  const { user, loading, saveUserDataToCloud, signOut } = useAuth();
  const { currentLangMeta, setIsLanguageModalOpen, t } = useLanguage();

  // Session State
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem("fridge_to_feast_favorites");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Error reading saved favorites:", e);
    }
    // Default starter favorite recipe for immediate experience
    return [
      {
        id: "fav-mediterranean-frittata",
        title: "Sun-Dried Tomato & Spinach Herb Frittata",
        description: "A fluffy, golden skillet frittata packed with sautéed spinach, ripe tomatoes, melted cheddar, and farm-fresh eggs.",
        cuisine: "Mediterranean",
        difficulty: "Easy",
        prepTimeMinutes: 10,
        cookTimeMinutes: 15,
        totalTimeMinutes: 25,
        servings: 3,
        fridgeIngredientsUsed: ["Tomato", "Eggs", "Spinach", "Cheddar Cheese"],
        additionalPantryItems: ["Olive Oil", "Black Pepper", "Oregano", "Salt"],
        allIngredientsWithAmounts: [
          "6 large eggs",
          "2 ripe tomatoes, diced",
          "1 cup fresh spinach leaves",
          "1/2 cup shredded cheddar cheese",
          "1 tbsp olive oil",
          "Salt and black pepper to taste"
        ],
        instructions: [
          "Whisk 6 large eggs in a bowl with a pinch of salt and cracked black pepper until frothy.",
          "Heat olive oil in an 8-inch skillet over medium heat. Add diced tomatoes and spinach; sauté for 2 minutes until spinach is wilted.",
          "Pour the whisked eggs evenly over the vegetables in the pan.",
          "Sprinkle shredded cheddar cheese evenly over top.",
          "Cover and cook on low heat for 8-10 minutes until eggs are set and cheese is melted.",
          "Slice into warm wedges and serve immediately with a fresh herb garnish."
        ],
        nutritionPerServing: {
          calories: 285,
          proteinGrams: 19,
          carbsGrams: 6,
          fatGrams: 21
        },
        foodWasteReductionExplanation: "Rescues bruised tomatoes and wilted spinach before spoilage while using leftover cheese chunks.",
        estimatedWasteSavedKg: 0.45,
        isFavorite: true
      }
    ];
  });

  const [mealPlan, setMealPlan] = useState<WeeklyMealPlan>(() => {
    try {
      const saved = localStorage.getItem("fridge_to_feast_mealplan");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Error reading saved meal plan:", e);
    }
    return {};
  });

  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    diet: "Any",
    cuisine: "Any",
    difficulty: "Quick & Easy",
    maxCookingTime: 30,
    servings: 2,
    avoidIngredients: "",
  });

  // Update meal plan and persist to LocalStorage + Firestore
  const handleUpdateMealPlan = (newPlan: WeeklyMealPlan) => {
    setMealPlan(newPlan);
    try {
      localStorage.setItem("fridge_to_feast_mealplan", JSON.stringify(newPlan));
    } catch (e) {
      console.error("Error saving meal plan to localStorage:", e);
    }

    if (user) {
      saveUserDataToCloud({ mealPlan: newPlan });
    }
  };

  // Sync state with Firestore on user login
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    const fetchUserData = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists() && isMounted) {
          const data = userDoc.data();
          if (data.ingredients && Array.isArray(data.ingredients) && data.ingredients.length > 0) {
            setIngredients(data.ingredients);
          }
          if (data.favoriteRecipes && Array.isArray(data.favoriteRecipes)) {
            setFavoriteRecipes(data.favoriteRecipes);
          }
          if (data.mealPlan && typeof data.mealPlan === "object") {
            setMealPlan(data.mealPlan);
          }
          if (data.userPreferences) {
            setUserPreferences((prev) => ({ ...prev, ...data.userPreferences }));
          }
        } else if (!userDoc.exists()) {
          // Initialize user's cloud document with initial state
          await saveUserDataToCloud({
            ingredients,
            favoriteRecipes,
            mealPlan,
            userPreferences,
          });
        }
      } catch (err) {
        console.error("Firestore user sync error:", err);
      }
    };

    fetchUserData();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Toggle recipe favorite handler
  const handleToggleFavorite = (recipe: Recipe) => {
    const isCurrentlyFav = favoriteRecipes.some(
      (r) => r.id === recipe.id || r.title.toLowerCase() === recipe.title.toLowerCase()
    );

    let updatedFavorites: Recipe[];
    if (isCurrentlyFav) {
      updatedFavorites = favoriteRecipes.filter(
        (r) => r.id !== recipe.id && r.title.toLowerCase() !== recipe.title.toLowerCase()
      );
    } else {
      const newFav: Recipe = {
        ...recipe,
        id: recipe.id || `fav-${Date.now()}`,
        isFavorite: true,
      };
      updatedFavorites = [newFav, ...favoriteRecipes];
    }

    setFavoriteRecipes(updatedFavorites);
    try {
      localStorage.setItem("fridge_to_feast_favorites", JSON.stringify(updatedFavorites));
    } catch (e) {
      console.error("Error saving favorites to localStorage:", e);
    }

    if (user) {
      saveUserDataToCloud({ favoriteRecipes: updatedFavorites });
    }

    // Sync isFavorite flag in active session recipes
    setRecipes((prev) =>
      prev.map((r) => {
        if (r.id === recipe.id || r.title.toLowerCase() === recipe.title.toLowerCase()) {
          return { ...r, isFavorite: !isCurrentlyFav };
        }
        return r;
      })
    );
  };

  // Sample data loader for instant testing
  const handleLoadSampleData = () => {
    const sampleItems: Ingredient[] = [
      { name: "Tomato", category: "Vegetables", confidence: 97, quantity: "3 pcs" },
      { name: "Eggs", category: "Protein", confidence: 95, quantity: "6 pcs" },
      { name: "Milk", category: "Dairy", confidence: 92, quantity: "500 ml" },
      { name: "Capsicum", category: "Vegetables", confidence: 89, quantity: "2 pcs" },
      { name: "Cheddar Cheese", category: "Dairy", confidence: 91, quantity: "150 g" },
      { name: "Onion", category: "Vegetables", confidence: 94, quantity: "2 pcs" },
      { name: "Spinach", category: "Vegetables", confidence: 88, quantity: "1 bunch" },
    ];
    setIngredients(sampleItems);
  };

  // Reset session
  const handleResetSession = () => {
    setIngredients([]);
    setRecipes([]);
    setUserPreferences({
      diet: "Any",
      cuisine: "Any",
      difficulty: "Quick & Easy",
      maxCookingTime: 30,
      servings: 2,
      avoidIngredients: "",
    });
    setCurrentPage("dashboard");
  };

  // Entry & Sign-out handlers
  const handleEnterApp = () => {
    // Navigate to dashboard
    setCurrentPage("dashboard");
  };

  const handleExitToLogin = async () => {
    try {
      await signOut();
    } catch {
      // ignore
    }
  };

  // Ingredients detected handler
  const handleIngredientsDetected = (detected: Ingredient[]) => {
    setIngredients(detected);
    setCurrentPage("ingredients");
  };

  const handleNavigate = (page: NavigationPage) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
  };

  // Standalone Login View (Appears First on load/visit)
  if (!user) {
    return (
      <div className="relative min-h-screen bg-slate-100 dark:bg-[#090e17] font-sans transition-colors overflow-hidden">
        {/* Ambient Glowing Orbs for Glassmorphic Refraction */}
        <div className="fixed -top-32 -left-32 w-[34rem] h-[34rem] bg-emerald-500/20 dark:bg-emerald-500/25 rounded-full blur-[100px] pointer-events-none animate-glow-slow" />
        <div className="fixed top-1/4 -right-32 w-[36rem] h-[36rem] bg-sky-500/20 dark:bg-sky-500/25 rounded-full blur-[110px] pointer-events-none animate-glow-reverse" />
        <div className="fixed -bottom-40 left-1/3 w-[40rem] h-[40rem] bg-purple-500/15 dark:bg-purple-500/20 rounded-full blur-[120px] pointer-events-none animate-glow-slow" />

        <div className="relative z-10">
          <LoginPage
            onEnterApp={handleEnterApp}
            onOpenTour={() => setIsTourOpen(true)}
          />
          <InteractiveTourModal
            isOpen={isTourOpen}
            onClose={() => setIsTourOpen(false)}
            onNavigate={(page) => {
              handleEnterApp();
              setCurrentPage(page);
            }}
          />
          <UnauthorizedDomainModal />
          <LanguageSelectorModal />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-full bg-slate-100 dark:bg-[#090e17] text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors">
      {/* Ambient Lighting Orbs for Deep Refraction behind Glass panels */}
      <div className="fixed -top-40 -left-40 w-[38rem] h-[38rem] bg-emerald-500/20 dark:bg-emerald-500/25 rounded-full blur-[110px] pointer-events-none animate-glow-slow" />
      <div className="fixed top-1/3 -right-40 w-[42rem] h-[42rem] bg-sky-500/20 dark:bg-sky-500/25 rounded-full blur-[120px] pointer-events-none animate-glow-reverse" />
      <div className="fixed -bottom-40 left-1/4 w-[45rem] h-[45rem] bg-purple-500/15 dark:bg-purple-600/20 rounded-full blur-[130px] pointer-events-none animate-glow-slow" />
      <div className="fixed bottom-20 -right-20 w-80 h-80 bg-rose-500/10 dark:bg-rose-500/15 rounded-full blur-[90px] pointer-events-none animate-glow-reverse" />

      {/* Desktop Sidebar */}
      <div className="relative z-20 hidden md:flex shrink-0">
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          ingredients={ingredients}
          recipes={recipes}
          favoriteRecipes={favoriteRecipes}
          onResetSession={handleResetSession}
          onOpenTour={() => setIsTourOpen(true)}
          onExitToLogin={handleExitToLogin}
        />
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-950/60 backdrop-blur-md">
          <div className="w-64 h-full bg-white/90 dark:bg-slate-950/90 backdrop-blur-2xl shadow-2xl border-r border-white/20 dark:border-white/10">
            <Sidebar
              currentPage={currentPage}
              onNavigate={handleNavigate}
              ingredients={ingredients}
              recipes={recipes}
              favoriteRecipes={favoriteRecipes}
              onResetSession={handleResetSession}
              onOpenTour={() => {
                setIsMobileMenuOpen(false);
                setIsTourOpen(true);
              }}
              onExitToLogin={handleExitToLogin}
            />
          </div>
          <div
            className="flex-1"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden">
        {/* Glass Header Bar */}
        <header className="glass-header flex items-center justify-between px-4 py-3 bg-white/70 dark:bg-slate-950/70 backdrop-blur-2xl border-b border-white/60 dark:border-white/10 shrink-0 transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-1.5 rounded-xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer border border-white/60 dark:border-white/10 shadow-sm"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/30 text-white shrink-0 border border-white/30">
                <ChefHat className="w-4 h-4 text-white" />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                <span className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base tracking-tight leading-tight">
                  SmartFridge Chef
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full backdrop-blur-md">
                  <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Zero Food Waste AI
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Language Selector Header Button */}
            <button
              id="btn-header-language"
              type="button"
              onClick={() => setIsLanguageModalOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white border border-emerald-500/30 backdrop-blur-md flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title="Select Indian Language"
            >
              <span className="text-sm">{currentLangMeta.flag}</span>
              <span className="hidden sm:inline font-bold">{currentLangMeta.nativeName}</span>
              <span className="sm:hidden text-[10px] font-bold">{currentLangMeta.code.toUpperCase()}</span>
            </button>

            {/* Interactive Demo Tour trigger */}
            <button
              id="btn-header-interactive-tour"
              type="button"
              onClick={() => setIsTourOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-800 dark:text-sky-300 hover:text-sky-950 dark:hover:text-white border border-sky-500/30 backdrop-blur-md flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title="See Interactive Demo & Tour"
            >
              <Play className="w-3.5 h-3.5 fill-sky-600/30 dark:fill-sky-400/30 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">How it Works</span>
            </button>

            {/* Quick Theme Toggle */}
            <button
              id="btn-quick-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="px-2.5 py-1.5 rounded-xl bg-white/60 hover:bg-white/80 dark:bg-slate-900/60 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-white/60 dark:border-white/10 backdrop-blur-md flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title={`Switch to ${effectiveTheme === "dark" ? "Light" : "Dark"} Mode`}
            >
              {effectiveTheme === "dark" ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 animate-fadeIn" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-sky-600 animate-fadeIn" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              )}
            </button>

            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-md px-2.5 py-1 rounded-xl">
              {ingredients.length} {t.itemsInFridge ? t.itemsInFridge.split(" ")[0] : "items"}
            </span>
          </div>
        </header>

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 max-w-7xl w-full mx-auto">
          {currentPage === "dashboard" && (
            <DashboardView
              ingredients={ingredients}
              recipes={recipes}
              favoriteRecipes={favoriteRecipes}
              onToggleFavorite={handleToggleFavorite}
              onNavigate={handleNavigate}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {currentPage === "upload" && (
            <UploadCaptureView
              ingredients={ingredients}
              recipes={recipes}
              onIngredientsDetected={handleIngredientsDetected}
              onNavigate={handleNavigate}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {currentPage === "ingredients" && (
            <IngredientsEditorView
              ingredients={ingredients}
              recipes={recipes}
              onSaveIngredients={(updated) => setIngredients(updated)}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === "recipes" && (
            <RecipesView
              ingredients={ingredients}
              recipes={recipes}
              favoriteRecipes={favoriteRecipes}
              userPreferences={userPreferences}
              onUpdatePreferences={(pref) => setUserPreferences(pref)}
              onRecipesGenerated={(newRecipes) => setRecipes(newRecipes)}
              onToggleFavorite={handleToggleFavorite}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === "planner" && (
            <MealPlannerView
              recipes={recipes}
              favoriteRecipes={favoriteRecipes}
              ingredients={ingredients}
              mealPlan={mealPlan}
              onUpdateMealPlan={handleUpdateMealPlan}
              onNavigate={handleNavigate}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {currentPage === "analytics" && (
            <AnalyticsView
              ingredients={ingredients}
              recipes={recipes}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === "sustainability" && (
            <SustainabilityView
              ingredients={ingredients}
              recipes={recipes}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === "settings" && (
            <SettingsView
              ingredients={ingredients}
              recipes={recipes}
              userPreferences={userPreferences}
              onUpdatePreferences={(pref) => setUserPreferences(pref)}
            />
          )}

          {currentPage === "chat" && (
            <GeminiChatbot
              ingredients={ingredients}
              onNavigateToRecipes={() => handleNavigate("recipes")}
            />
          )}

          {currentPage === "voice" && (
            <LiveVoiceCookAssistant
              ingredients={ingredients}
              recipes={recipes}
            />
          )}

          {currentPage === "video" && (
            <VeoVideoStudio
              recipes={recipes.length > 0 ? recipes : favoriteRecipes}
            />
          )}

          {currentPage === "about" && (
            <AboutView
              ingredients={ingredients}
              recipes={recipes}
            />
          )}

          {currentPage === "streamlit" && (
            <StreamlitHubView />
          )}
        </main>
      </div>

      {/* Interactive Tour Walkthrough Modal */}
      <InteractiveTourModal
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Firebase Domain Authorization Helper Modal */}
      <UnauthorizedDomainModal />

      {/* Indian Languages Selector Modal */}
      <LanguageSelectorModal />
    </div>
  );
}
