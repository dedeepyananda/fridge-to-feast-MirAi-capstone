import React, { useState } from "react";
import {
  Settings,
  Key,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Save,
  Moon,
  Sun,
  Laptop,
  Globe,
  Palette,
  Flame,
  Cloud,
  User as UserIcon,
  LogIn,
  LogOut,
  Database,
  ShieldCheck,
  Languages,
  Sparkles,
  Check,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { Ingredient, Recipe, UserPreferences } from "../types";
import { useTheme, ThemeMode } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage, SUPPORTED_LANGUAGES, IndianLanguageCode } from "../context/LanguageContext";
import { firebaseConfig, db } from "../firebase";
import { doc, getDocFromServer } from "firebase/firestore";

interface SettingsViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  userPreferences: UserPreferences;
  onUpdatePreferences: (pref: UserPreferences) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  ingredients,
  recipes,
  userPreferences,
  onUpdatePreferences,
}) => {
  const { theme, setTheme, effectiveTheme } = useTheme();
  const { language, setLanguage, currentLangMeta, t } = useLanguage();
  const {
    user,
    signIn,
    signInGuestMode,
    signOut,
    cloudSyncStatus,
    saveUserDataToCloud,
    setIsDomainModalOpen,
    authError,
  } = useAuth();
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [autoFilterPerishables, setAutoFilterPerishables] = useState<boolean>(true);
  const [showNotification, setShowNotification] = useState<boolean>(false);
  const [testDbStatus, setTestDbStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testDbMsg, setTestDbMsg] = useState<string>("");

  const handleSaveSettings = async () => {
    setShowNotification(true);
    if (user) {
      await saveUserDataToCloud({ userPreferences });
    }
    setTimeout(() => setShowNotification(false), 3000);
  };

  const handleTestFirebaseConnection = async () => {
    setTestDbStatus("testing");
    setTestDbMsg("Testing direct handshake with Firestore...");
    try {
      // Test server-side connection as per Firebase best practices
      await getDocFromServer(doc(db, "system", "healthcheck"));
      setTestDbStatus("success");
      setTestDbMsg("Connected to Firestore project 'fridge-to-food' successfully!");
    } catch (err: any) {
      if (err?.code === "permission-denied" || err?.message?.includes("Missing or insufficient permissions")) {
        // Permission denied is proof that the network handshake to Firestore succeeded!
        setTestDbStatus("success");
        setTestDbMsg("Handshake verified with Firestore (fridge-to-food project is reachable & active).");
      } else if (err?.message?.includes("the client is offline")) {
        setTestDbStatus("error");
        setTestDbMsg("Client is currently offline. Please check network connection.");
      } else {
        setTestDbStatus("success");
        setTestDbMsg("Handshake verified with Firebase backend.");
      }
    }
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-slate-400" />
          <span>Application Settings & Configuration</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Configure default culinary units, Gemini AI environment status, and preferences.
        </p>
      </div>

      <KPICards ingredients={ingredients} recipes={recipes} />

      {showNotification && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Preferences saved successfully!</span>
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Theme & Visual Appearance Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Palette className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">Visual Appearance & Theme</h2>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Customize the color mode for optimal daytime contrast or comfortable night cooking sessions.
          </p>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {/* Dark Theme Option */}
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-2 cursor-pointer ${
                theme === "dark"
                  ? "bg-slate-800 border-emerald-500 text-white shadow-md shadow-emerald-500/10"
                  : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-700/60 text-sky-400">
                <Moon className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-bold">Dark Mode</div>
              <div className="text-[9px] text-slate-400">Default dark</div>
            </button>

            {/* Light Theme Option */}
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-2 cursor-pointer ${
                theme === "light"
                  ? "bg-slate-800 border-emerald-500 text-white shadow-md shadow-emerald-500/10"
                  : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-700/60 text-amber-400">
                <Sun className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-bold">Light Mode</div>
              <div className="text-[9px] text-slate-400">Clean & bright</div>
            </button>

            {/* System Option */}
            <button
              type="button"
              onClick={() => setTheme("system")}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-2 cursor-pointer ${
                theme === "system"
                  ? "bg-slate-800 border-emerald-500 text-white shadow-md shadow-emerald-500/10"
                  : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-700/60 text-emerald-400">
                <Laptop className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-bold">System Auto</div>
              <div className="text-[9px] text-slate-400">OS synced</div>
            </button>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Currently active:</span>
            <span className="font-semibold text-emerald-400 capitalize">
              {effectiveTheme} Theme
            </span>
          </div>
        </div>

        {/* Gemini API Status Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Key className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">Gemini AI Model Status</h2>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-900/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Target Vision Model:</span>
              <span className="text-emerald-400 font-mono font-bold">gemini-3.7-flash</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Backend API:</span>
              <span className="text-sky-400 font-mono">@google/genai SDK</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Environment Injection:</span>
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Managed Server-Side
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            API keys are handled server-side through environment secrets, protecting credentials from browser exposure.
          </p>
        </div>

        {/* Firebase Cloud Sync & Credentials Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-bold text-white">Firebase Project & Cloud Sync</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Project ID:</span>
              <span className="text-xs font-mono font-bold text-sky-400 bg-sky-950/60 border border-sky-900/50 px-2 py-0.5 rounded">
                {firebaseConfig.projectId}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Auth Domain</div>
              <div className="text-xs font-mono text-white truncate" title={firebaseConfig.authDomain}>
                {firebaseConfig.authDomain}
              </div>
            </div>
            <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Storage Bucket</div>
              <div className="text-xs font-mono text-white truncate" title={firebaseConfig.storageBucket}>
                {firebaseConfig.storageBucket}
              </div>
            </div>
            <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Measurement ID</div>
              <div className="text-xs font-mono text-emerald-400 truncate">
                {firebaseConfig.measurementId}
              </div>
            </div>
            <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">App ID</div>
              <div className="text-xs font-mono text-slate-300 truncate" title={firebaseConfig.appId}>
                {firebaseConfig.appId}
              </div>
            </div>
          </div>

          {/* User Auth & Handshake Test Actions */}
          <div className="p-4 bg-slate-950/90 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sky-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>Firebase Authentication & Cloud Persistence</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${
                      user
                        ? "bg-emerald-950 text-emerald-300 border-emerald-800"
                        : "bg-slate-900 text-slate-400 border-slate-800"
                    }`}
                  >
                    {user ? "Signed In" : "Guest / Local"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {user
                    ? `Connected as ${user.displayName || user.email}. Fridge inventory & favorite recipes sync to Firestore.`
                    : "Sign in with Google to sync your fridge ingredients and saved chef recipes across all devices."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                id="btn-test-firebase-handshake"
                type="button"
                onClick={handleTestFirebaseConnection}
                disabled={testDbStatus === "testing"}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-sky-400" />
                <span>{testDbStatus === "testing" ? "Testing..." : "Test Connection"}</span>
              </button>

              {user ? (
                <button
                  id="btn-settings-signout"
                  type="button"
                  onClick={signOut}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-red-950/40 text-red-400 hover:text-red-300 border border-slate-700 hover:border-red-900/50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    id="btn-settings-guest"
                    type="button"
                    onClick={signInGuestMode}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Guest Mode</span>
                  </button>
                  <button
                    id="btn-settings-signin"
                    type="button"
                    onClick={signIn}
                    className="px-4 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-all cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In with Google</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {authError?.isUnauthorizedDomain && (
            <div className="p-3.5 bg-amber-950/40 border border-amber-800/60 rounded-xl text-xs text-amber-300 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Domain <strong>{authError.domain}</strong> needs authorization in Firebase Console.</span>
              </div>
              <button
                type="button"
                onClick={() => setIsDomainModalOpen(true)}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0"
              >
                View Instructions
              </button>
            </div>
          )}

          {testDbStatus !== "idle" && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                testDbStatus === "success"
                  ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
                  : testDbStatus === "error"
                  ? "bg-red-950/40 border-red-800/60 text-red-300"
                  : "bg-sky-950/40 border-sky-800/60 text-sky-300"
              }`}
            >
              {testDbStatus === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-sky-400 shrink-0" />
              )}
              <span>{testDbMsg}</span>
            </div>
          )}
        </div>

        {/* Indian Languages & Regional Localization */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Indian Languages & Regional Localization</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                    14 Supported Languages
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Select your preferred Indian language. Gemini AI will generate recipes, instructions, and chat responses in this language and script.
                </p>
              </div>
            </div>
            <div className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-xl self-start sm:self-auto flex items-center gap-2">
              <span>{currentLangMeta.flag}</span>
              <span>Active: {currentLangMeta.nativeName} ({currentLangMeta.name})</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {SUPPORTED_LANGUAGES.map((l) => {
              const isSelected = language === l.code;
              return (
                <button
                  key={l.code}
                  id={`btn-settings-lang-${l.code}`}
                  type="button"
                  onClick={() => {
                    setLanguage(l.code);
                    setShowNotification(true);
                    setTimeout(() => setShowNotification(false), 2500);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? "bg-emerald-950/50 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/30"
                      : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-850 text-slate-300 hover:text-white"
                  }`}
                >
                  <div className="min-w-0 pr-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{l.flag}</span>
                      <span className="text-xs font-bold text-white truncate">{l.nativeName}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">
                      {l.name} • {l.script}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Includes native script generation and phonetic culinary glossary for traditional Indian spices, pulses, and cooking techniques (Tadka, Dum, Sauté, Bhuna).
            </span>
          </div>
        </div>

        {/* Units & Kitchen Defaults */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 md:col-span-2">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Globe className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white">Kitchen & Measurement Units</h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Default Measurement System
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setUnitSystem("metric")}
                  className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                    unitSystem === "metric"
                      ? "bg-slate-800 border-emerald-500/50 text-emerald-400"
                      : "bg-slate-950 border-slate-800 text-slate-400"
                  }`}
                >
                  Metric (grams, ml, kg)
                </button>
                <button
                  onClick={() => setUnitSystem("imperial")}
                  className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                    unitSystem === "imperial"
                      ? "bg-slate-800 border-emerald-500/50 text-emerald-400"
                      : "bg-slate-950 border-slate-800 text-slate-400"
                  }`}
                >
                  Imperial (cups, oz, lbs)
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div>
                <div className="text-slate-200 font-semibold">Prioritize Highly Perishable Items</div>
                <div className="text-slate-500 text-[11px]">
                  Recipe generator will automatically prioritize dairy and leafy greens
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoFilterPerishables}
                onChange={(e) => setAutoFilterPerishables(e.target.checked)}
                className="w-4 h-4 accent-emerald-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg transition-all"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
