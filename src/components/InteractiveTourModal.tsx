import React, { useState } from "react";
import {
  Camera,
  Sparkles,
  Layers,
  CalendarDays,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  X,
  Play,
  Flame,
  ChefHat,
  Leaf,
  ShieldCheck,
  Check,
} from "lucide-react";
import { NavigationPage } from "../types";

interface InteractiveTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (page: NavigationPage) => void;
}

export const InteractiveTourModal: React.FC<InteractiveTourModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const tourSteps = [
    {
      id: "scan",
      badge: "Step 1 of 4 • Vision AI",
      title: "Snap or Upload Your Fridge",
      subtitle:
        "Take a quick photo of your open refrigerator, freezer, or pantry shelf. Our Gemini Vision model instantly identifies every ingredient.",
      icon: Camera,
      color: "from-sky-500 to-blue-600",
      accentBg: "bg-sky-500/10 border-sky-500/30 text-sky-400",
      pageTarget: "upload" as NavigationPage,
      actionLabel: "Try Camera Scanner",
      previewComponent: (
        <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
            <span className="flex items-center gap-1.5 font-semibold text-sky-300">
              <Camera className="w-3.5 h-3.5" /> Live Optical Recognition
            </span>
            <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
              4 Detected Items
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Ripe Tomatoes", cat: "Vegetables", conf: "98%", color: "border-red-500/30 bg-red-500/10 text-red-300" },
              { name: "Farm Eggs", cat: "Dairy / Protein", conf: "99%", color: "border-amber-500/30 bg-amber-500/10 text-amber-300" },
              { name: "Baby Spinach", cat: "Vegetables", conf: "95%", color: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
              { name: "Sharp Cheddar", cat: "Dairy", conf: "92%", color: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300" },
            ].map((item, i) => (
              <div key={i} className={`p-2.5 rounded-lg border ${item.color} text-xs flex flex-col justify-between`}>
                <div className="font-bold flex items-center justify-between">
                  <span>{item.name}</span>
                  <span className="text-[10px] opacity-75 font-mono">{item.conf}</span>
                </div>
                <span className="text-[10px] opacity-70 mt-1">{item.cat}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "inventory",
      badge: "Step 2 of 4 • Expiry Tracking",
      title: "Smart Inventory & Freshness Radar",
      subtitle:
        "Manage categorized ingredients with quantity tracking, urgency meters, and automatic perishable alerts to prioritize what needs cooking first.",
      icon: Layers,
      color: "from-emerald-500 to-teal-600",
      accentBg: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
      pageTarget: "ingredients" as NavigationPage,
      actionLabel: "View Pantry DataFrame",
      previewComponent: (
        <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
            <span className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-emerald-400" /> Perishable Freshness Alerts
            </span>
            <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
              ⚡ Cook within 48h
            </span>
          </div>
          <div className="space-y-2">
            {[
              { name: "Baby Spinach (1 bunch)", urgency: "Critical (Expiring Soon)", status: "bg-red-500", pct: "85%" },
              { name: "Ripe Vine Tomatoes (3 pcs)", urgency: "Moderate", status: "bg-amber-500", pct: "60%" },
              { name: "Aged Cheddar Block (250g)", urgency: "Fresh (2 weeks)", status: "bg-emerald-500", pct: "25%" },
            ].map((row, idx) => (
              <div key={idx} className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-200">{row.name}</span>
                  <span className="text-[10px] text-slate-400">{row.urgency}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full ${row.status}`} style={{ width: row.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "recipes",
      badge: "Step 3 of 4 • AI Recipe Generation",
      title: "Chef-Grade Zero-Waste Recipes",
      subtitle:
        "The AI generates tailored gourmet meals based on your dietary preferences, utilizing max fridge ingredients with minimal missing pantry items.",
      icon: Sparkles,
      color: "from-amber-500 to-orange-600",
      accentBg: "bg-amber-500/10 border-amber-500/30 text-amber-400",
      pageTarget: "recipes" as NavigationPage,
      actionLabel: "Generate AI Recipes",
      previewComponent: (
        <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
          <div className="bg-slate-900 border border-sky-900/40 p-3 rounded-xl space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-sky-400 bg-sky-950/80 px-2 py-0.5 rounded-full border border-sky-800">
                  92% Fridge Ingredient Match
                </span>
                <h4 className="font-bold text-white text-xs mt-1">Sun-Dried Tomato & Herb Skillet Frittata</h4>
              </div>
              <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800">
                25 min
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Fluffy skillet bake utilizing your fresh eggs, spinach, and ripe tomatoes before they spoil.
            </p>
            <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-300">
              <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-amber-400" /> 285 kcal</span>
              <span className="flex items-center gap-1 font-semibold text-emerald-300"><Leaf className="w-3 h-3 text-emerald-400" /> Saves 0.45kg Waste</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "planner",
      badge: "Step 4 of 4 • Scheduling & Cloud Sync",
      title: "Weekly Meal Planner & Grocery List",
      subtitle:
        "Drag and drop saved recipes onto your 7-day calendar. Automatic cloud sync stores your schedule in Firestore and compiles a consolidated shopping checklist.",
      icon: CalendarDays,
      color: "from-purple-500 to-indigo-600",
      accentBg: "bg-purple-500/10 border-purple-500/30 text-purple-400",
      pageTarget: "planner" as NavigationPage,
      actionLabel: "Open Meal Planner",
      previewComponent: (
        <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-center">
              <span className="font-bold text-[10px] text-slate-400 block uppercase">Monday</span>
              <div className="mt-1.5 p-1 bg-sky-950/60 border border-sky-800/60 rounded text-[10px] text-sky-300 font-medium">
                🍳 Veggie Frittata
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-center">
              <span className="font-bold text-[10px] text-slate-400 block uppercase">Tuesday</span>
              <div className="mt-1.5 p-1 bg-emerald-950/60 border border-emerald-800/60 rounded text-[10px] text-emerald-300 font-medium">
                🥗 Crispy Salad Bowl
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-center">
              <span className="font-bold text-[10px] text-slate-400 block uppercase">Wednesday</span>
              <div className="mt-1.5 p-1 bg-purple-950/60 border border-purple-800/60 rounded text-[10px] text-purple-300 font-medium">
                🍲 Lentil Curry Pot
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> Synced to Firestore Database
            </span>
            <span className="text-slate-300 font-semibold">100% Offline Ready</span>
          </div>
        </div>
      ),
    },
  ];

  const step = tourSteps[currentStep];
  const StepIcon = step.icon;

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    try {
      localStorage.setItem("fridge_to_feast_has_seen_tour", "true");
    } catch {
      // ignore
    }
    onClose();
  };

  const handleJumpToFeature = () => {
    handleComplete();
    if (onNavigate && step.pageTarget) {
      onNavigate(step.pageTarget);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Top Progress bar */}
        <div className="h-1.5 w-full bg-slate-950 flex">
          {tourSteps.map((_, i) => (
            <div
              key={i}
              className={`h-full flex-1 transition-all duration-300 ${
                i <= currentStep ? "bg-gradient-to-r from-sky-500 to-emerald-400" : "bg-slate-800"
              }`}
            />
          ))}
        </div>

        {/* Modal Header */}
        <div className="p-5 md:p-6 bg-slate-950 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl border ${step.accentBg} shrink-0`}>
              <StepIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">
                {step.badge}
              </span>
              <h3 className="text-lg font-bold text-white leading-snug">
                {step.title}
              </h3>
            </div>
          </div>
          <button
            onClick={handleComplete}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            title="Close Tour"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-300 leading-relaxed">
            {step.subtitle}
          </p>

          {/* Interactive Graphic / Step Preview */}
          <div className="relative">
            {step.previewComponent}
          </div>

          {/* Step Selector Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {tourSteps.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentStep(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentStep
                    ? "w-8 bg-sky-500 shadow-sm shadow-sky-500/50"
                    : "w-2 bg-slate-700 hover:bg-slate-600"
                }`}
                title={`Jump to Step ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-5 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleComplete}
              className="text-xs text-slate-400 hover:text-white px-3 py-2 rounded-xl hover:bg-slate-900 transition-colors cursor-pointer"
            >
              Skip Demo
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={handleJumpToFeature}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 bg-sky-950/40 hover:bg-sky-900/60 border border-sky-800/40 px-3 py-2 rounded-xl transition-all cursor-pointer"
              >
                <span>{step.actionLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs flex items-center gap-1.5 border border-slate-800 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
            >
              {currentStep === tourSteps.length - 1 ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Start Cooking!</span>
                </>
              ) : (
                <>
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
