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
import { auth, db, handleFirestoreError, OperationType } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export default function App() {
  const [currentPage, setCurrentPage] = useState<NavigationPage>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);

  const { effectiveTheme, toggleTheme } = useTheme();
  const { user, loading, saveUserDataToCloud, setCloudSyncStatus, signOut } = useAuth();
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

  // Sync state with Firestore on user login (only when backed by a real Firebase Auth session)
  useEffect(() => {
    if (loading || !user) return;
    if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
      setCloudSyncStatus("offline");
      return;
    }

    let isMounted = true;
    const userDocPath = `users/${user.uid}`;
    const fetchUserData = async () => {
      try {
        setCloudSyncStatus("syncing");
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (!isMounted) return;
        if (userDoc.exists()) {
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
          setCloudSyncStatus("synced");
        } else {
          // Initialize user's cloud document with initial state
          await saveUserDataToCloud({
            ingredients,
            favoriteRecipes,
            mealPlan,
            userPreferences,
          });
        }
      } catch (err) {
        if (!isMounted) return;
        handleFirestoreError(err, OperationType.GET, userDocPath);
        setCloudSyncStatus("offline");
      }
    };

    fetchUserData();
    return () => {
      isMounted = false;
    };
  }, [loading, user]);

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

  const pageTitleMap: Record<NavigationPage, string> = {
    dashboard: t.dashboard || "Dashboard",
    upload: t.scanCapture || "Scan Fridge",
    ingredients: t.fridgeStock || "Ingredients",
    recipes: t.chefRecipes || "Recipes",
    planner: t.mealPlanner || "Meal Planner",
    analytics: t.nutritionAnalytics || "Analytics",
    sustainability: t.foodWasteImpact || "Sustainability",
    settings: t.kitchenSettings || "Settings",
    about: t.aboutDocs || "About",
    chat: t.geminiChatbot || "Culinary Chatbot",
    voice: t.liveVoiceAssistant || "Voice Assistant",
    video: t.veoVideoStudio || "Video Studio",
    streamlit: "Python Edition",
  };

  return (
    <div className="relative flex h-screen w-full bg-[#f6f8fa] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors">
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
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-950/45 backdrop-blur-sm">
          <div className="w-64 h-full bg-white dark:bg-[#0d121d] shadow-2xl border-r border-slate-200 dark:border-white/[0.08]">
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
        {/* Clean Single-Row Top Bar */}
        <header className="glass-header h-14 flex items-center justify-between gap-4 px-4 md:px-8 bg-white/90 dark:bg-[#0b0f17]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] shrink-0 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 hidden sm:inline">
                Fridge-to-Feast
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {pageTitleMap[currentPage]}
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden lg:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap hidden lg:inline">
                {ingredients.length} items tracked
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Selector */}
            <button
              id="btn-header-language"
              type="button"
              onClick={() => setIsLanguageModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Select language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">{currentLangMeta.nativeName}</span>
              <span className="sm:hidden uppercase">{currentLangMeta.code}</span>
            </button>

            {/* Quick Tour */}
            <button
              id="btn-header-interactive-tour"
              type="button"
              onClick={() => setIsTourOpen(true)}
              className="hidden sm:flex px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Open interactive tour"
            >
              <Play className="w-3.5 h-3.5 text-slate-400" />
              <span>Tour</span>
            </button>

            {/* Theme Toggle */}
            <button
              id="btn-quick-theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${effectiveTheme === "dark" ? "light" : "dark"} mode`}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              title={`Switch to ${effectiveTheme === "dark" ? "light" : "dark"} mode`}
            >
              {effectiveTheme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            {/* Single Primary Header Action */}
            <button
              type="button"
              onClick={() => handleNavigate("upload")}
              className="ml-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Scan Fridge
            </button>
          </div>
        </header>

        {/* Scrollable View Area */}
        <main
          key={currentPage}
          className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8 max-w-[1320px] w-full mx-auto animate-fadeIn"
        >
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
