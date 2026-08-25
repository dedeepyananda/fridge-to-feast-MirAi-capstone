import React from "react";
import {
  Home,
  Camera,
  Carrot,
  Utensils,
  BarChart3,
  Leaf,
  Settings,
  Info,
  RefreshCw,
  Sparkles,
  Sun,
  Moon,
  ChefHat,
  Heart,
  CalendarDays,
  Cloud,
  CloudCheck,
  LogIn,
  LogOut,
  User as UserIcon,
  Play,
  Bot,
  Mic,
  Film,
  Globe,
  Languages,
  Code2,
} from "lucide-react";
import { NavigationPage, Ingredient, Recipe } from "../types";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface SidebarProps {
  currentPage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  ingredients: Ingredient[];
  recipes: Recipe[];
  favoriteRecipes?: Recipe[];
  onResetSession: () => void;
  onOpenTour?: () => void;
  onExitToLogin?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  ingredients,
  recipes,
  favoriteRecipes = [],
  onResetSession,
  onOpenTour,
  onExitToLogin,
}) => {
  const { effectiveTheme, toggleTheme } = useTheme();
  const { user, signIn, signInGuestMode, signOut, cloudSyncStatus } = useAuth();
  const { currentLangMeta, t, setIsLanguageModalOpen } = useLanguage();

  const navGroups = [
    {
      group: "Kitchen Core",
      items: [
        { id: "dashboard" as NavigationPage, label: t.dashboard, icon: Home },
        { id: "upload" as NavigationPage, label: t.scanCapture, icon: Camera },
        {
          id: "ingredients" as NavigationPage,
          label: t.fridgeStock,
          icon: Carrot,
          count: ingredients.length,
        },
        {
          id: "recipes" as NavigationPage,
          label: t.chefRecipes,
          icon: Utensils,
          count: recipes.length,
          favCount: favoriteRecipes.length,
        },
        {
          id: "planner" as NavigationPage,
          label: t.mealPlanner,
          icon: CalendarDays,
        },
      ],
    },
    {
      group: "Gemini AI Studio",
      items: [
        {
          id: "chat" as NavigationPage,
          label: t.geminiChatbot,
          icon: Bot,
          badge: "3 Models",
        },
        {
          id: "voice" as NavigationPage,
          label: t.liveVoiceAssistant,
          icon: Mic,
          badge: "Live API",
        },
        {
          id: "video" as NavigationPage,
          label: t.veoVideoStudio,
          icon: Film,
          badge: "Veo 3",
        },
      ],
    },
    {
      group: "Insights & Eco",
      items: [
        { id: "analytics" as NavigationPage, label: t.nutritionAnalytics, icon: BarChart3 },
        { id: "sustainability" as NavigationPage, label: t.foodWasteImpact, icon: Leaf },
      ],
    },
    {
      group: "Project & System",
      items: [
        {
          id: "streamlit" as NavigationPage,
          label: "Streamlit Python Edition",
          icon: Code2,
          badge: "Python App",
        },
        { id: "settings" as NavigationPage, label: t.kitchenSettings, icon: Settings },
        { id: "about" as NavigationPage, label: t.aboutDocs, icon: Info },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 flex flex-col h-full select-none shrink-0 transition-colors">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/25 shrink-0">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight leading-tight truncate">
              Fridge-to-Feast
            </h1>
            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 inline text-emerald-600 dark:text-emerald-400" /> AI Culinary Assistant
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu with Group Headers */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {navGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {"favCount" in item && (item.favCount as number) > 0 && (
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30"
                        title={`${item.favCount} Saved Favorites`}
                      >
                        <Heart className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
                        <span>{item.favCount}</span>
                      </span>
                    )}
                    {item.count !== undefined && item.count > 0 && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isActive
                            ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 font-bold"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Session State Footer Info */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900/60 space-y-2">
        <div className="bg-white dark:bg-slate-950/70 rounded-xl p-3 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5 shadow-sm">
          <div className="flex justify-between items-center text-slate-800 dark:text-slate-200 font-semibold">
            <span>Kitchen Status</span>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">Online</span>
            </div>
          </div>
          <div className="flex justify-between text-[11px]">
            <span>Ingredients:</span>
            <span className="text-slate-900 dark:text-white font-bold">{ingredients.length} logged</span>
          </div>
          <div className="flex justify-between text-[11px]">
            <span>AI Recipes:</span>
            <span className="text-slate-900 dark:text-white font-bold">{recipes.length} ready</span>
          </div>
          <div className="flex justify-between text-[11px]">
            <span>Saved Favorites:</span>
            <span className="text-rose-700 dark:text-rose-400 font-bold flex items-center gap-1">
              <Heart className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
              {favoriteRecipes.length} saved
            </span>
          </div>
        </div>

        {/* Firebase Cloud Sync & User Account Section */}
        <div className="bg-white dark:bg-slate-950/80 rounded-xl p-3 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-slate-800 dark:text-slate-200">
            <span className="font-semibold flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Firebase Cloud</span>
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                cloudSyncStatus === "synced"
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60"
                  : cloudSyncStatus === "syncing"
                  ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60 animate-pulse"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
              }`}
            >
              {cloudSyncStatus === "synced"
                ? "Synced"
                : cloudSyncStatus === "syncing"
                ? "Syncing..."
                : "Offline / Local"}
            </span>
          </div>

          {user ? (
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200 dark:border-slate-800/80">
              <div className="flex items-center gap-2 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User"}
                    className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-700 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-700 dark:text-slate-300 font-bold shrink-0">
                    <UserIcon className="w-3 h-3" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                    {user.displayName || "Chef User"}
                  </div>
                  <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </div>
                </div>
              </div>
              <button
                id="btn-sidebar-signout"
                type="button"
                onClick={signOut}
                title="Sign out"
                className="p-1.5 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 transition-all cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <button
                id="btn-sidebar-signin"
                type="button"
                onClick={signIn}
                className="w-full py-1.5 px-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Google Sign-In</span>
              </button>
              <button
                id="btn-sidebar-guest-mode"
                type="button"
                onClick={signInGuestMode}
                className="w-full py-1 text-[10px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors text-center cursor-pointer"
              >
                Or Continue as Guest Chef
              </button>
            </div>
          )}
        </div>

        {/* Language, Tour, Theme & Clear Kitchen Data */}
        <div className="space-y-1.5">
          <button
            id="btn-sidebar-language-selector"
            type="button"
            onClick={() => setIsLanguageModalOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/40 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">{currentLangMeta.flag}</span>
              <span className="font-bold truncate">{currentLangMeta.nativeName}</span>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded flex items-center gap-1">
              <Globe className="w-2.5 h-2.5" />
              <span>{currentLangMeta.code.toUpperCase()}</span>
            </span>
          </button>

          {onOpenTour && (
            <button
              id="btn-sidebar-tour"
              type="button"
              onClick={onOpenTour}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-sky-800 dark:text-sky-300 hover:text-sky-950 dark:hover:text-white bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800/40 rounded-xl transition-all cursor-pointer shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Play className="w-3.5 h-3.5 fill-sky-600/30 text-sky-600 dark:text-sky-400" />
                <span>Interactive Demo</span>
              </div>
              <span className="text-[10px] font-bold text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-900/60 px-2 py-0.5 rounded">
                Tour
              </span>
            </button>
          )}

          <button
            id="btn-sidebar-theme-toggle"
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-950/70 hover:bg-slate-200 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            <div className="flex items-center gap-2">
              {effectiveTheme === "dark" ? (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-sky-600" />
              )}
              <span>{effectiveTheme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </div>
            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800/80 px-2 py-0.5 rounded">
              Switch
            </span>
          </button>

          <button
            id="btn-reset-session"
            onClick={onResetSession}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 border border-slate-200 dark:border-slate-800 hover:border-red-200 dark:hover:border-red-900/40 rounded-xl transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Clear Kitchen Data</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
