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
  Sun,
  Moon,
  ChefHat,
  Heart,
  CalendarDays,
  LogIn,
  LogOut,
  User as UserIcon,
  Bot,
  Mic,
  Film,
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
}) => {
  const { effectiveTheme, toggleTheme } = useTheme();
  const { user, signIn, signInGuestMode, signOut, cloudSyncStatus } = useAuth();
  const { t } = useLanguage();

  const navGroups = [
    {
      group: "Kitchen",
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
      group: "AI Studio",
      items: [
        { id: "chat" as NavigationPage, label: t.geminiChatbot, icon: Bot },
        { id: "voice" as NavigationPage, label: t.liveVoiceAssistant, icon: Mic },
        { id: "video" as NavigationPage, label: t.veoVideoStudio, icon: Film },
      ],
    },
    {
      group: "Insights",
      items: [
        { id: "analytics" as NavigationPage, label: t.nutritionAnalytics, icon: BarChart3 },
        { id: "sustainability" as NavigationPage, label: t.foodWasteImpact, icon: Leaf },
      ],
    },
    {
      group: "Workspace",
      items: [
        { id: "streamlit" as NavigationPage, label: "Python Edition", icon: Code2 },
        { id: "settings" as NavigationPage, label: t.kitchenSettings, icon: Settings },
        { id: "about" as NavigationPage, label: t.aboutDocs, icon: Info },
      ],
    },
  ];

  const syncLabel =
    cloudSyncStatus === "synced"
      ? "Cloud synced"
      : cloudSyncStatus === "syncing"
      ? "Syncing"
      : "Local storage";

  return (
    <aside className="glass-sidebar w-64 bg-white dark:bg-[#0d121d] border-r border-slate-200 dark:border-white/[0.08] flex flex-col h-full select-none shrink-0 transition-colors">
      {/* Brand Header */}
      <div className="h-14 px-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center shrink-0">
          <ChefHat className="w-4 h-4 text-white dark:text-slate-950" />
        </div>
        <span className="font-bold text-slate-900 dark:text-white text-[15px] tracking-tight truncate">
          Fridge-to-Feast
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-0.5">
            <div className="px-2.5 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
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
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-100 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums text-[11px]">
                    {"favCount" in item && (item.favCount as number) > 0 && (
                      <span
                        className="inline-flex items-center gap-0.5 text-rose-500 dark:text-rose-400 font-medium"
                        title={`${item.favCount} saved favorites`}
                      >
                        <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                        {item.favCount}
                      </span>
                    )}
                    {item.count !== undefined && item.count > 0 && (
                      <span
                        className={`font-medium ${
                          isActive
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-slate-400 dark:text-slate-500"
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

      {/* Clean Hairline Footer */}
      <div className="border-t border-slate-200 dark:border-white/[0.08] p-3 space-y-2.5 shrink-0">
        {/* Account Section */}
        {user ? (
          <div className="flex items-center justify-between gap-2 px-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "User"}
                  className="w-7 h-7 rounded-full border border-slate-200 dark:border-white/10 shrink-0 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {user.displayName || "Chef User"}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {syncLabel}
                </div>
              </div>
            </div>
            <button
              id="btn-sidebar-signout"
              type="button"
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] rounded-lg transition-colors cursor-pointer shrink-0"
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
              className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in with Google</span>
            </button>
            <button
              id="btn-sidebar-guest-mode"
              type="button"
              onClick={signInGuestMode}
              className="w-full py-1 text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors text-center cursor-pointer"
            >
              Continue as guest
            </button>
          </div>
        )}

        {/* Quiet Utility Controls */}
        <div className="flex items-center gap-1 pt-2 border-t border-slate-100 dark:border-white/[0.05]">
          <button
            id="btn-sidebar-theme-toggle"
            type="button"
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            {effectiveTheme === "dark" ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{effectiveTheme === "dark" ? "Light" : "Dark"}</span>
          </button>

          <button
            id="btn-reset-session"
            type="button"
            onClick={onResetSession}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
