import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Clock,
  Users,
  Flame,
  ChefHat,
  Sparkles,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  Leaf,
  Activity,
  Zap,
  Wheat,
  Droplet,
  PieChart,
  Volume2,
  VolumeX,
  SkipForward,
  SkipBack,
  Repeat,
  Radio,
  Sliders,
  Download,
  FileDown,
  Printer,
  Heart,
  Globe,
  FileText,
  ListOrdered,
  CheckSquare,
  Share2,
} from "lucide-react";
import { Recipe } from "../types";
import { generateRecipePDF } from "../utils/pdfExport";
import { useLanguage } from "../context/LanguageContext";
import {
  speakMultilingual,
  stopAllSpeech,
  MULTILINGUAL_VOICE_LANGUAGES,
  GEMINI_PREBUILT_VOICES,
} from "../utils/multilingualSpeech";

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  onClose: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (recipe: Recipe) => void;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  onClose,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const { language: globalLanguage } = useLanguage();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  // Simple cooking timer
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Tab mode: "interactive" vs "pdf-sheet"
  const [viewTab, setViewTab] = useState<"interactive" | "pdf-sheet">("interactive");

  // Hands-Free Cooking Mode State with Multilingual Voice
  const [isHandsFreeActive, setIsHandsFreeActive] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [selectedVoiceLanguage, setSelectedVoiceLanguage] = useState<string>(globalLanguage || "en");
  const [selectedGeminiVoice, setSelectedGeminiVoice] = useState<string>("Zephyr");
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [delayBetweenStepsSecs, setDelayBetweenStepsSecs] = useState<number>(4);
  const [autoAdvanceCountdown, setAutoAdvanceCountdown] = useState<number | null>(null);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);

  const advanceTimerRef = useRef<any>(null);
  const countdownIntervalRef = useRef<any>(null);
  const stepContainerRef = useRef<HTMLDivElement | null>(null);

  // Keep voice language synced when global language changes
  useEffect(() => {
    if (globalLanguage) {
      setSelectedVoiceLanguage(globalLanguage);
    }
  }, [globalLanguage]);

  const clearAdvanceTimers = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setAutoAdvanceCountdown(null);
  };

  useEffect(() => {
    if (recipe) {
      const cookTime = typeof recipe.cookTimeMinutes === "number" && !isNaN(recipe.cookTimeMinutes) ? recipe.cookTimeMinutes : 15;
      setTimerSeconds(cookTime * 60);
      setIsTimerRunning(false);
      setCompletedSteps([]);
      setCurrentStepIndex(0);
      setIsHandsFreeActive(false);
      setIsSpeaking(false);
      setIsPaused(false);
      clearAdvanceTimers();
      stopAllSpeech();
    }
  }, [recipe]);

  // Clean up speech on unmount or close
  useEffect(() => {
    return () => {
      stopAllSpeech();
      clearAdvanceTimers();
    };
  }, []);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => Math.max(0, prev - 1));
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  if (!recipe) return null;

  const safeTitle = recipe.title || "SmartFridge Zero-Waste Recipe";
  const safeCuisine = recipe.cuisine || "Chef Special";
  const safeDifficulty = recipe.difficulty || "Quick & Easy";
  const safeDesc = recipe.description || "A delicious, zero-waste home-cooked dish made from your available fridge items.";
  const safePrep = typeof recipe.prepTimeMinutes === "number" ? recipe.prepTimeMinutes : 10;
  const safeCook = typeof recipe.cookTimeMinutes === "number" ? recipe.cookTimeMinutes : 15;
  const safeTotal = typeof recipe.totalTimeMinutes === "number" ? recipe.totalTimeMinutes : (safePrep + safeCook);
  const safeServings = typeof recipe.servings === "number" ? recipe.servings : 2;
  const safeWasteSaved = typeof recipe.estimatedWasteSavedKg === "number" ? recipe.estimatedWasteSavedKg : 0.4;
  const safeImpact = recipe.foodWasteReductionExplanation || "Rescues refrigerated ingredients to prevent waste and save grocery money.";

  const rawInstructions = Array.isArray(recipe.instructions) ? recipe.instructions : [];
  const safeInstructions = rawInstructions.length > 0 ? rawInstructions : [
    "Prepare, wash, and chop all fresh ingredients and aromatics.",
    "Heat cooking pan or pot over medium flame with oil or seasoning.",
    "Sauté aromatics and rescued items until golden and fragrant.",
    "Combine seasonings and cook until tender and flavors meld together.",
    "Garnish with fresh herbs, slice, and serve hot immediately!"
  ];

  const safeFridgeIngredients = Array.isArray(recipe.fridgeIngredientsUsed) && recipe.fridgeIngredientsUsed.length > 0
    ? recipe.fridgeIngredientsUsed
    : ["Fresh Seasonal Produce", "Refrigerated Protein / Dairy"];

  const safePantryItems = Array.isArray(recipe.additionalPantryItems) && recipe.additionalPantryItems.length > 0
    ? recipe.additionalPantryItems
    : ["Olive Oil", "Salt & Pepper", "Fresh Herbs / Spices"];

  const nutrition = recipe.nutritionPerServing || {
    calories: 290,
    proteinGrams: 15,
    carbsGrams: 28,
    fatGrams: 10,
  };
  const calories = typeof nutrition.calories === "number" && !isNaN(nutrition.calories) ? nutrition.calories : 290;
  const proteinGrams = typeof nutrition.proteinGrams === "number" && !isNaN(nutrition.proteinGrams) ? nutrition.proteinGrams : 15;
  const carbsGrams = typeof nutrition.carbsGrams === "number" && !isNaN(nutrition.carbsGrams) ? nutrition.carbsGrams : 28;
  const fatGrams = typeof nutrition.fatGrams === "number" && !isNaN(nutrition.fatGrams) ? nutrition.fatGrams : 10;

  const totalGrams = Math.max(1, proteinGrams + carbsGrams + fatGrams);
  const proteinPct = Math.round((proteinGrams / totalGrams) * 100);
  const carbsPct = Math.round((carbsGrams / totalGrams) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

  const speakStep = async (index: number, announcePrefix: boolean = true) => {
    if (!recipe || index < 0 || index >= safeInstructions.length) {
      return;
    }

    clearAdvanceTimers();
    stopAllSpeech();

    const rawInstruction = safeInstructions[index];
    const textToRead = announcePrefix
      ? `Step ${index + 1} of ${safeInstructions.length}. ${rawInstruction}`
      : rawInstruction;

    setCurrentStepIndex(index);
    setIsSpeaking(true);
    setIsPaused(false);

    try {
      await speakMultilingual({
        text: textToRead,
        language: selectedVoiceLanguage,
        voiceName: selectedGeminiVoice,
        rate: speechRate,
        preferGeminiTTS: true,
        onStart: () => {
          setIsSpeaking(true);
          setIsPaused(false);
        },
        onEnd: () => {
          setIsSpeaking(false);
          setIsPaused(false);

          // Auto-mark step as completed
          setCompletedSteps((prev) => (prev.includes(index) ? prev : [...prev, index]));

          // Handle auto-advance if enabled and not on last step
          if (autoAdvance && index < safeInstructions.length - 1) {
            let remainingSeconds = delayBetweenStepsSecs;
            setAutoAdvanceCountdown(remainingSeconds);

            countdownIntervalRef.current = setInterval(() => {
              remainingSeconds -= 1;
              if (remainingSeconds <= 0) {
                clearInterval(countdownIntervalRef.current);
                countdownIntervalRef.current = null;
                setAutoAdvanceCountdown(null);
              } else {
                setAutoAdvanceCountdown(remainingSeconds);
              }
            }, 1000);

            advanceTimerRef.current = setTimeout(() => {
              speakStep(index + 1, true);
            }, delayBetweenStepsSecs * 1000);
          } else if (index === safeInstructions.length - 1) {
            // Completion announcement
            setTimeout(() => {
              speakMultilingual({
                text: "Congratulations! You have completed all cooking steps. Enjoy your delicious meal!",
                language: selectedVoiceLanguage,
                voiceName: selectedGeminiVoice,
                rate: speechRate,
              }).catch(() => {});
            }, 600);
          }
        },
        onError: (err) => {
          console.warn("Multilingual speech notice:", err);
          setIsSpeaking(false);
          setIsPaused(false);
        },
      });
    } catch (e) {
      console.error("Speech playback error:", e);
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const handleStartHandsFree = () => {
    setIsHandsFreeActive(true);
    const firstIncomplete = safeInstructions.findIndex((_, idx) => !completedSteps.includes(idx));
    const targetIdx = firstIncomplete !== -1 ? firstIncomplete : currentStepIndex;
    speakStep(targetIdx, true);
  };

  const handlePauseResume = () => {
    if (isSpeaking && !isPaused) {
      stopAllSpeech();
      setIsSpeaking(false);
      setIsPaused(true);
      clearAdvanceTimers();
    } else {
      speakStep(currentStepIndex, true);
    }
  };

  const handleStopHandsFree = () => {
    stopAllSpeech();
    clearAdvanceTimers();
    setIsSpeaking(false);
    setIsPaused(false);
    setIsHandsFreeActive(false);
  };

  const handleNextStep = () => {
    if (currentStepIndex < safeInstructions.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      speakStep(nextIdx, true);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      speakStep(prevIdx, true);
    }
  };

  const handleRepeatStep = () => {
    speakStep(currentStepIndex, false);
  };

  const handleDownloadPDF = () => {
    if (!recipe) return;
    try {
      setIsExportingPDF(true);
      generateRecipePDF(recipe);
    } catch (err) {
      console.error("Error generating recipe PDF:", err);
    } finally {
      setTimeout(() => setIsExportingPDF(false), 600);
    }
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const formatTimer = (totalSecs: number) => {
    const safeSecs = Math.max(0, Math.floor(totalSecs || 0));
    const mins = Math.floor(safeSecs / 60);
    const secs = safeSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-fadeIn text-slate-200 flex flex-col">
        {/* Modal Header */}
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 p-4 sm:p-5 flex items-start justify-between z-20">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold uppercase mb-1">
              <ChefHat className="w-3.5 h-3.5" /> {safeCuisine} • {safeDifficulty}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">{safeTitle}</h2>
          </div>
          <div className="flex items-center gap-2">
            {onToggleFavorite && (
              <button
                id="btn-toggle-fav-modal"
                type="button"
                onClick={() => onToggleFavorite(recipe)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  isFavorite || recipe.isFavorite
                    ? "bg-rose-500/15 text-rose-400 border-rose-500/40 shadow-sm"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-rose-400 border-slate-700 hover:border-rose-500/30"
                }`}
                title={isFavorite || recipe.isFavorite ? "Remove from Favorites" : "Save to Favorites"}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isFavorite || recipe.isFavorite ? "fill-rose-500 text-rose-500" : "text-slate-400"
                  }`}
                />
                <span className="hidden sm:inline">
                  {isFavorite || recipe.isFavorite ? "Saved" : "Favorite"}
                </span>
              </button>
            )}

            <button
              id="btn-download-recipe-header"
              type="button"
              onClick={handleDownloadPDF}
              disabled={isExportingPDF}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-600/20"
              title="Download clean, print-friendly PDF recipe steps"
            >
              <Download className={`w-3.5 h-3.5 ${isExportingPDF ? "animate-bounce" : ""}`} />
              <span>{isExportingPDF ? "Saving PDF..." : "Export PDF"}</span>
            </button>

            <button
              onClick={() => {
                handleStopHandsFree();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* View Tab Switcher: Interactive Cook Mode vs PDF Step Document Sheet */}
        <div className="px-5 pt-3 pb-2 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs">
            <button
              id="tab-interactive-steps"
              onClick={() => setViewTab("interactive")}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewTab === "interactive"
                  ? "bg-sky-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Interactive Cooking & Voice</span>
            </button>
            <button
              id="tab-pdf-sheet"
              onClick={() => setViewTab("pdf-sheet")}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewTab === "pdf-sheet"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF Step Sheet & Print</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <span className="text-[11px]">⏱️ {safeTotal} mins</span>
            <span>•</span>
            <span className="text-[11px]">🔥 {calories} kcal</span>
            <span>•</span>
            <span className="text-[11px] text-emerald-400 font-semibold">🌱 ~{safeWasteSaved}kg rescued</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {viewTab === "pdf-sheet" ? (
            /* =================== PDF DOCUMENT STEP SHEET VIEW =================== */
            <div className="space-y-6 animate-fadeIn">
              {/* Paper Layout Container styled like an elegant A4 PDF page */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl text-slate-200 relative overflow-hidden">
                {/* PDF Sheet Header Bar */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                      SmartFridge Chef • Zero Food Waste Recipe Guide
                    </div>
                    <h3 className="text-xl font-bold text-white mt-0.5">{safeTitle}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Cuisine: {safeCuisine} • Difficulty: {safeDifficulty} • Yield: {safeServings} Servings
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadPDF}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/20"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download .PDF</span>
                    </button>
                  </div>
                </div>

                {/* Description */}
                <div className="text-sm text-slate-300 leading-relaxed mb-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800/80">
                  {safeDesc}
                </div>

                {/* Timing & Nutrition Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] uppercase text-slate-500 font-bold">Prep Time</div>
                    <div className="text-base font-bold text-white mt-0.5">{safePrep} mins</div>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] uppercase text-slate-500 font-bold">Cook Time</div>
                    <div className="text-base font-bold text-sky-400 mt-0.5">{safeCook} mins</div>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] uppercase text-slate-500 font-bold">Total Time</div>
                    <div className="text-base font-bold text-emerald-400 mt-0.5">{safeTotal} mins</div>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] uppercase text-slate-500 font-bold">Calories</div>
                    <div className="text-base font-bold text-amber-400 mt-0.5">{calories} kcal</div>
                  </div>
                </div>

                {/* Ingredients Checklist */}
                <div className="mb-6">
                  <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-emerald-400" /> Ingredients Breakdown
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-900/80 p-4 rounded-xl border border-emerald-500/20">
                      <div className="text-xs font-bold text-emerald-400 mb-2">🌱 Rescued From Fridge:</div>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {safeFridgeIngredients.map((item, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-slate-900/80 p-4 rounded-xl border border-sky-500/20">
                      <div className="text-xs font-bold text-sky-400 mb-2">🛒 Pantry Staples & Spices:</div>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {safePantryItems.map((item, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step-by-Step Cooking Directions (PDF Format) */}
                <div className="mb-6">
                  <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4 text-sky-400" /> Step-by-Step Cooking Directions
                  </h4>
                  <div className="space-y-3">
                    {safeInstructions.map((step, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-start gap-3.5 hover:border-slate-700 transition-all"
                      >
                        <div className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold text-xs flex items-center justify-center shrink-0 font-mono border border-slate-700">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{step}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={completedSteps.includes(idx)}
                          onChange={() => toggleStep(idx)}
                          className="mt-1 w-4 h-4 rounded border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer bg-slate-950"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sustainability & Impact Note */}
                <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-xl p-4 text-xs text-emerald-300">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-400 mb-1">
                    <Leaf className="w-4 h-4" /> Zero-Waste Impact Note
                  </div>
                  <p className="leading-relaxed text-emerald-200/90">{safeImpact}</p>
                </div>
              </div>
            </div>
          ) : (
            /* =================== INTERACTIVE COOKING & VOICE VIEW =================== */
            <div className="space-y-6 animate-fadeIn">
              {/* Description */}
              <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/50 p-3.5 rounded-xl border border-slate-800/80">
                {safeDesc}
              </p>

              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400 font-medium">Prep Time</div>
                  <div className="text-base font-bold text-white mt-0.5">{safePrep} mins</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400 font-medium">Cook Time</div>
                  <div className="text-base font-bold text-sky-400 mt-0.5">{safeCook} mins</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400 font-medium">Servings</div>
                  <div className="text-base font-bold text-purple-400 mt-0.5">{safeServings} people</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400 font-medium">Total Time</div>
                  <div className="text-base font-bold text-emerald-400 mt-0.5">
                    {safeTotal} mins
                  </div>
                </div>
              </div>

              {/* Hands-Free Cooking Voice Assistant Header Banner */}
              <div
                id="hands-free-cooking-banner"
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isHandsFreeActive
                    ? "bg-gradient-to-r from-sky-950/90 via-slate-900 to-indigo-950/90 border-sky-500/60 shadow-lg shadow-sky-500/10 ring-1 ring-sky-500/30"
                    : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2.5 rounded-xl border flex items-center justify-center ${
                        isHandsFreeActive
                          ? "bg-sky-500 text-slate-950 border-sky-400 animate-pulse"
                          : "bg-slate-800 text-sky-400 border-slate-700"
                      }`}
                    >
                      <Radio className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white tracking-wide">
                          Hands-Free Multilingual Voice Assistant
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Gemini 3.1 Flash Speech
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Listen to step-by-step cooking instructions in 14 Indian languages + English
                      </p>
                    </div>
                  </div>

                  {/* Language & Voice Selector Quick Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 rounded-xl px-2 py-1 text-xs text-slate-300">
                      <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <select
                        id="recipe-voice-language-select"
                        value={selectedVoiceLanguage}
                        onChange={(e) => {
                          const newLang = e.target.value;
                          setSelectedVoiceLanguage(newLang);
                          if (isHandsFreeActive && isSpeaking) {
                            speakStep(currentStepIndex, false);
                          }
                        }}
                        className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer pr-1"
                        title="Select Voice Language"
                      >
                        {MULTILINGUAL_VOICE_LANGUAGES.map((lang) => (
                          <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                            {lang.flag} {lang.name} ({lang.nativeName})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 rounded-xl px-2 py-1 text-xs text-slate-300">
                      <ChefHat className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <select
                        id="recipe-gemini-voice-select"
                        value={selectedGeminiVoice}
                        onChange={(e) => setSelectedGeminiVoice(e.target.value)}
                        className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer pr-1"
                        title="Select AI Voice Persona"
                      >
                        {GEMINI_PREBUILT_VOICES.map((v) => (
                          <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                            {v.name} ({v.style})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Primary Toggle Action */}
                    {!isHandsFreeActive ? (
                      <button
                        type="button"
                        id="btn-start-hands-free"
                        onClick={handleStartHandsFree}
                        className="px-4 py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-sky-500/20 transition-all cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Start Voice</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        id="btn-stop-hands-free"
                        onClick={handleStopHandsFree}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
                      >
                        <VolumeX className="w-4 h-4 text-red-400" />
                        <span>Exit Voice</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Active Hands-Free HUD Controls & Current Step Reader */}
                {isHandsFreeActive && (
                  <div className="space-y-4 pt-2 border-t border-slate-800/80">
                    {/* Active Reading Box */}
                    <div className="p-4 rounded-xl bg-slate-950/90 border border-sky-500/30 shadow-inner">
                      <div className="flex items-center justify-between gap-2 mb-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-sky-500 text-slate-950 font-bold text-[11px]">
                            Step {currentStepIndex + 1} of {safeInstructions.length}
                          </span>
                          {isSpeaking && (
                            <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                              Speaking in{" "}
                              {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === selectedVoiceLanguage)?.name ||
                                selectedVoiceLanguage}...
                            </span>
                          )}
                          {isPaused && (
                            <span className="text-[11px] text-amber-400 font-medium">
                              Paused
                            </span>
                          )}
                        </div>

                        {/* Auto-Advance Countdown Badge */}
                        {autoAdvanceCountdown !== null && (
                          <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800">
                            Next step in {autoAdvanceCountdown}s...
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-medium text-slate-100 leading-relaxed">
                        {safeInstructions[currentStepIndex]}
                      </p>
                    </div>

                    {/* Hands-Free Transport Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-1.5">
                        {/* Previous Step */}
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          disabled={currentStepIndex === 0}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center gap-1 text-xs"
                          title="Previous Step"
                        >
                          <SkipBack className="w-4 h-4" />
                          <span className="hidden sm:inline">Prev</span>
                        </button>

                        {/* Play/Pause */}
                        <button
                          type="button"
                          onClick={handlePauseResume}
                          className={`px-3.5 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                            isPaused
                              ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                              : isSpeaking
                              ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                              : "bg-sky-500 text-slate-950 hover:bg-sky-400"
                          }`}
                        >
                          {isPaused ? (
                            <>
                              <Play className="w-4 h-4 fill-current" />
                              <span>Resume</span>
                            </>
                          ) : isSpeaking ? (
                            <>
                              <Pause className="w-4 h-4" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4 fill-current" />
                              <span>Play</span>
                            </>
                          )}
                        </button>

                        {/* Next Step */}
                        <button
                          type="button"
                          onClick={handleNextStep}
                          disabled={currentStepIndex >= safeInstructions.length - 1}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center gap-1 text-xs"
                          title="Next Step"
                        >
                          <span className="hidden sm:inline">Next</span>
                          <SkipForward className="w-4 h-4" />
                        </button>

                        {/* Repeat Current */}
                        <button
                          type="button"
                          onClick={handleRepeatStep}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer transition-all text-xs flex items-center gap-1"
                          title="Read Current Step Again"
                        >
                          <Repeat className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Repeat</span>
                        </button>
                      </div>

                      {/* Speech & Auto-Advance Settings */}
                      <div className="flex items-center gap-3 text-xs">
                        {/* Auto-advance toggle */}
                        <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-300">
                          <input
                            type="checkbox"
                            checked={autoAdvance}
                            onChange={(e) => setAutoAdvance(e.target.checked)}
                            className="rounded border-slate-700 text-sky-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer bg-slate-900"
                          />
                          <span>Auto-advance ({delayBetweenStepsSecs}s)</span>
                        </label>

                        {/* Rate Selector */}
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <span>Speed:</span>
                          <select
                            value={speechRate}
                            onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-1.5 py-0.5 text-[11px] focus:outline-none focus:border-sky-500 cursor-pointer"
                          >
                            <option value="0.85">0.85x</option>
                            <option value="1.0">1.0x</option>
                            <option value="1.15">1.15x</option>
                            <option value="1.3">1.3x</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Nutrition Summary Card */}
              <div
                id="quick-nutrition-summary-card"
                className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800/90 shadow-md space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white tracking-wide">
                        Quick Nutrition Summary
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Estimated nutritional profile calculated per serving
                      </p>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                    Per Serving
                  </span>
                </div>

                {/* 3 Core Nutrition Highlight Cards + Macro Context */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Calories */}
                  <div className="bg-slate-900/90 border border-amber-500/20 hover:border-amber-500/40 p-3.5 rounded-xl transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        Estimated Calories
                      </span>
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-900/60">
                        Energy
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-amber-300 font-mono">
                        {calories}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">kcal</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      ~{Math.round(calories * safeServings)} kcal total dish
                    </div>
                  </div>

                  {/* Protein */}
                  <div className="bg-slate-900/90 border border-emerald-500/20 hover:border-emerald-500/40 p-3.5 rounded-xl transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-emerald-400" />
                        Protein
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-900/60">
                        {proteinPct}% of macros
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-emerald-300 font-mono">
                        {proteinGrams}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">grams</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Supports muscle & satiety
                    </div>
                  </div>

                  {/* Carbohydrates */}
                  <div className="bg-slate-900/90 border border-sky-500/20 hover:border-sky-500/40 p-3.5 rounded-xl transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Wheat className="w-3.5 h-3.5 text-sky-400" />
                        Carbohydrates
                      </span>
                      <span className="text-[10px] font-bold text-sky-400 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-900/60">
                        {carbsPct}% of macros
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-sky-300 font-mono">
                        {carbsGrams}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">grams</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Clean energy fuel
                    </div>
                  </div>
                </div>

                {/* Macro Distribution Segment Bar */}
                <div className="pt-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                    <span className="font-semibold text-slate-300 flex items-center gap-1">
                      <PieChart className="w-3 h-3 text-slate-400" /> Macronutrient Balance
                    </span>
                    <div className="flex items-center gap-3 text-[10px]">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" /> Protein ({proteinGrams}g)
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-sky-400" /> Carbs ({carbsGrams}g)
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-400" /> Fat ({fatGrams}g)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex">
                    <div
                      style={{ width: `${proteinPct}%` }}
                      className="bg-emerald-500 h-full transition-all"
                      title={`Protein: ${proteinPct}%`}
                    />
                    <div
                      style={{ width: `${carbsPct}%` }}
                      className="bg-sky-500 h-full transition-all"
                      title={`Carbohydrates: ${carbsPct}%`}
                    />
                    <div
                      style={{ width: `${fatPct}%` }}
                      className="bg-amber-500 h-full transition-all"
                      title={`Fat: ${fatPct}%`}
                    />
                  </div>
                </div>
              </div>

              {/* Live Kitchen Timer Helper */}
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Active Cooking Timer</div>
                    <div className="font-mono text-xl font-extrabold text-sky-400">
                      {formatTimer(timerSeconds)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={`p-2 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                      isTimerRunning
                        ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                        : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    }`}
                  >
                    {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isTimerRunning ? "Pause" : "Start"}</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsTimerRunning(false);
                      setTimerSeconds(safeCook * 60);
                    }}
                    className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg cursor-pointer"
                    title="Reset timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Ingredients Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Fridge items */}
                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> From Your Fridge:
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {safeFridgeIngredients.map((ing, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pantry staples */}
                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <ChefHat className="w-4 h-4" /> Additional Pantry Items:
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-400">
                    {safePantryItems.map((pantry, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                        <span>{pantry}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Step-by-Step Instructions */}
              <div ref={stepContainerRef}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Step-by-Step Directions</span>
                    {isHandsFreeActive && (
                      <span className="text-[10px] font-bold text-sky-400 bg-sky-950/60 px-2 py-0.5 rounded border border-sky-800 animate-pulse">
                        Voice Guidance Active
                      </span>
                    )}
                  </h3>
                  <span className="text-xs text-slate-400 font-normal">
                    {completedSteps.length} of {safeInstructions.length} completed
                  </span>
                </div>

                <div className="space-y-2.5">
                  {safeInstructions.map((step, idx) => {
                    const isDone = completedSteps.includes(idx);
                    const isCurrentActiveSpeech = isHandsFreeActive && currentStepIndex === idx;

                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          if (isHandsFreeActive) {
                            speakStep(idx, true);
                          } else {
                            toggleStep(idx);
                          }
                        }}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 relative ${
                          isCurrentActiveSpeech
                            ? "bg-slate-850 border-sky-500 shadow-md shadow-sky-500/10 ring-1 ring-sky-500/50"
                            : isDone
                            ? "bg-emerald-950/20 border-emerald-800/40 text-slate-400"
                            : "bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-200"
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold font-mono transition-colors ${
                            isCurrentActiveSpeech
                              ? "bg-sky-500 text-slate-950 ring-2 ring-sky-400/40"
                              : isDone
                              ? "bg-emerald-500 text-slate-950"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {isCurrentActiveSpeech ? (
                            <Volume2 className="w-3.5 h-3.5" />
                          ) : isDone ? (
                            "✓"
                          ) : (
                            idx + 1
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-xs leading-relaxed ${
                              isDone && !isCurrentActiveSpeech ? "line-through opacity-75" : ""
                            } ${isCurrentActiveSpeech ? "text-white font-medium" : ""}`}
                          >
                            {step}
                          </p>

                          {/* Click to read aloud hint when in hands-free mode */}
                          {isHandsFreeActive && !isCurrentActiveSpeech && (
                            <span className="text-[10px] text-sky-400/80 hover:text-sky-300 block mt-1">
                              Click to jump voice reader to this step
                            </span>
                          )}
                        </div>

                        {/* Quick read trigger button on each step */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isHandsFreeActive) {
                              setIsHandsFreeActive(true);
                            }
                            speakStep(idx, true);
                          }}
                          className={`p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-800 transition-colors ${
                            isCurrentActiveSpeech ? "text-sky-400 bg-sky-950/80" : ""
                          }`}
                          title="Read this step aloud"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Food Waste Impact Explanation */}
              <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 text-xs text-emerald-300 space-y-1.5">
                <div className="font-bold flex items-center gap-1.5 text-emerald-400">
                  <Leaf className="w-4 h-4" /> Food Waste Impact & Savings
                </div>
                <p className="leading-relaxed text-emerald-200/90">
                  {safeImpact}
                </p>
                <div className="font-medium text-[11px] text-emerald-400 pt-1">
                  🌱 Estimated Food Rescued: ~{safeWasteSaved} kg
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            {isHandsFreeActive ? (
              <span className="text-sky-400 font-medium flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                Hands-Free Voice Mode Active
              </span>
            ) : (
              <span>Tip: Click <strong>PDF Step Sheet</strong> or <strong>Export PDF</strong> for printable kitchen steps</span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              id="btn-download-recipe-footer"
              type="button"
              onClick={handleDownloadPDF}
              disabled={isExportingPDF}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:border-emerald-500/50"
            >
              <FileDown className={`w-4 h-4 ${isExportingPDF ? "animate-bounce text-emerald-400" : "text-emerald-400"}`} />
              <span>{isExportingPDF ? "Generating..." : "Download PDF Steps"}</span>
            </button>

            <button
              onClick={() => {
                handleStopHandsFree();
                onClose();
              }}
              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-emerald-500/10"
            >
              Done Cooking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


