import React, { useState } from "react";
import {
  ChefHat,
  Sparkles,
  LogIn,
  Camera,
  Layers,
  CalendarDays,
  Leaf,
  Flame,
  ShieldCheck,
  ArrowRight,
  Play,
  Check,
  Zap,
  TrendingUp,
  Heart,
  RotateCcw,
  Sun,
  Moon,
  Clock,
  Utensils,
  Award,
  ShieldAlert,
  ExternalLink,
  UserCheck,
  Languages,
  Mail,
  Lock,
  Phone,
  KeyRound,
  Eye,
  EyeOff,
  Smartphone,
  UserPlus,
  Download,
  FileText,
  Users,
  BookOpen,
  FileDown,
} from "lucide-react";
import { Recipe } from "../types";
import { RecipeDetailModal } from "./RecipeDetailModal";
import { generateRecipePDF } from "../utils/pdfExport";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

interface LoginPageProps {
  onEnterApp: () => void;
  onOpenTour: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onEnterApp,
  onOpenTour,
}) => {
  const {
    signIn,
    signInWithGoogleQuick,
    signInWithEmail,
    signUpWithEmail,
    signInWithPhone,
    signInWithGithubProvider,
    signInWithAppleProvider,
    signInGuestMode,
    loading,
    cloudSyncStatus,
    authError,
    setIsDomainModalOpen,
    currentHostname,
  } = useAuth();
  const { effectiveTheme, toggleTheme } = useTheme();
  const { currentLangMeta, setIsLanguageModalOpen } = useLanguage();
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Authentication Tabs & Inputs
  const [authMethod, setAuthMethod] = useState<
    "google" | "email" | "phone" | "chefs" | "social" | "guest"
  >("google");
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);

  // Google Quick inputs
  const [showQuickGoogleInput, setShowQuickGoogleInput] = useState(false);
  const [customEmail, setCustomEmail] = useState("");
  const [customName, setCustomName] = useState("");

  // Email / Password State
  const [emailMode, setEmailMode] = useState<"signin" | "signup">("signin");
  const [emailForm, setEmailForm] = useState({
    email: "",
    password: "",
    name: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<{ text: string; type: "error" | "success" } | null>(null);

  // Phone OTP State
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("9876543210");
  const [phoneName, setPhoneName] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [phoneStep, setPhoneStep] = useState<"phone" | "otp">("phone");
  const [otpGeneratedDemo, setOtpGeneratedDemo] = useState<string>("849201");
  const [phoneStatusMsg, setPhoneStatusMsg] = useState<{ text: string; type: "error" | "success" } | null>(null);

  // Demo 1-Click Chef Profiles
  const DEMO_CHEFS = [
    {
      name: "Chef Arjun Sharma",
      title: "Executive Indian & Regional Spice Master",
      email: "arjun.chef@mirai.ai",
      avatar: "👨‍🍳",
      badge: "Traditional & Spices",
      cuisine: "North & South Indian",
      bio: "Specializes in curries, tandoori flavors, and authentic zero-waste spice blends.",
    },
    {
      name: "Chef Priya Patel",
      title: "Zero-Waste Gujju & Home-Style Specialist",
      email: "priya.chef@mirai.ai",
      avatar: "👩‍🍳",
      badge: "Zero-Waste Pro",
      cuisine: "Indian Veg & Comfort",
      bio: "Master of repurposing leftover rotis, lentils, and fresh vegetable peels.",
    },
    {
      name: "Chef Elena Rossi",
      title: "Artisan Mediterranean & Pasta Chef",
      email: "elena.chef@mirai.ai",
      avatar: "🧑‍🍳",
      badge: "Mediterranean",
      cuisine: "Italian & Greek",
      bio: "Focuses on fresh herbs, rustic skillet sautés, and olive-oil dressings.",
    },
    {
      name: "Chef Maya Lin",
      title: "Plant-Based Nutrition & High-Protein Vegan",
      email: "maya.chef@mirai.ai",
      avatar: "🌱",
      badge: "Plant-Based Power",
      cuisine: "Global Vegan Fusion",
      bio: "Designs nutrient-dense power bowls, tofu scrambles, and green rescue smoothies.",
    },
  ];

  // Interactive Live Sandbox State on Login Page
  const sampleIngredients = [
    { name: "Farm Eggs", icon: "🥚", category: "Protein", color: "border-amber-500/40 bg-amber-500/10 text-amber-300" },
    { name: "Vine Tomatoes", icon: "🍅", category: "Vegetables", color: "border-red-500/40 bg-red-500/10 text-red-300" },
    { name: "Sharp Cheddar", icon: "🧀", category: "Dairy", color: "border-yellow-500/40 bg-yellow-500/10 text-yellow-300" },
    { name: "Baby Spinach", icon: "🥬", category: "Vegetables", color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" },
    { name: "Ripe Avocado", icon: "🥑", category: "Produce", color: "border-green-500/40 bg-green-500/10 text-green-300" },
    { name: "Yellow Onion", icon: "🧅", category: "Pantry", color: "border-purple-500/40 bg-purple-500/10 text-purple-300" },
  ];

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    "Farm Eggs",
    "Vine Tomatoes",
    "Sharp Cheddar",
    "Baby Spinach",
  ]);

  const toggleIngredient = (name: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(name)
        ? prev.filter((item) => item !== name)
        : [...prev, name]
    );
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const loggedIn = await signIn();
      if (loggedIn) {
        onEnterApp();
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleFastGoogleSignIn = async (emailToUse?: string, nameToUse?: string) => {
    setIsSigningIn(true);
    try {
      const em = emailToUse || customEmail;
      const nm = nameToUse || customName;
      const loggedIn = await signInWithGoogleQuick(em, nm);
      if (loggedIn) {
        onEnterApp();
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSelectChefProfile = async (chef: typeof DEMO_CHEFS[0]) => {
    await handleFastGoogleSignIn(chef.email, chef.name);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailStatusMsg(null);
    if (!emailForm.email || !emailForm.password) {
      setEmailStatusMsg({ text: "Please enter both email and password.", type: "error" });
      return;
    }
    setIsSigningIn(true);
    try {
      if (emailMode === "signin") {
        const user = await signInWithEmail(emailForm.email, emailForm.password);
        if (user) onEnterApp();
      } else {
        const user = await signUpWithEmail(emailForm.email, emailForm.password, emailForm.name);
        if (user) onEnterApp();
      }
    } catch (err: any) {
      setEmailStatusMsg({ text: err?.message || "Authentication failed", type: "error" });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSendPhoneOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.trim().length < 6) {
      setPhoneStatusMsg({ text: "Please enter a valid phone number.", type: "error" });
      return;
    }
    const demoCode = Math.floor(100000 + Math.random() * 900000).toString();
    setOtpGeneratedDemo(demoCode);
    setOtpCode(demoCode); // prefill for easy testing
    setPhoneStep("otp");
    setPhoneStatusMsg({
      text: `SMS code dispatched to ${phoneCountryCode} ${phoneNumber}. (Test Code: ${demoCode})`,
      type: "success",
    });
  };

  const handleVerifyPhoneOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length < 4) {
      setPhoneStatusMsg({ text: "Please enter the verification code.", type: "error" });
      return;
    }
    setIsSigningIn(true);
    try {
      const fullPhone = `${phoneCountryCode} ${phoneNumber}`;
      const user = await signInWithPhone(fullPhone, otpCode, phoneName);
      if (user) onEnterApp();
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSocialSignIn = async (provider: "github" | "apple") => {
    setIsSigningIn(true);
    try {
      if (provider === "github") {
        const user = await signInWithGithubProvider();
        if (user) onEnterApp();
      } else {
        const user = await signInWithAppleProvider();
        if (user) onEnterApp();
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGuestChefEntry = async () => {
    setIsSigningIn(true);
    try {
      await signInGuestMode();
      onEnterApp();
    } finally {
      setIsSigningIn(false);
    }
  };

  // Dynamic preview recipe computed based on interactive selected tags
  const getDynamicRecipe = (): Recipe => {
    const count = selectedIngredients.length;
    if (selectedIngredients.includes("Farm Eggs") && selectedIngredients.includes("Vine Tomatoes")) {
      return {
        id: "preview-skillet-frittata",
        title: "Sun-Dried Tomato & Herb Skillet Frittata",
        description: "Fluffy golden skillet bake combining whisked farm eggs, melted sharp cheddar, and sweet blistered tomatoes.",
        cuisine: "Mediterranean / Breakfast",
        difficulty: "Easy",
        prepTimeMinutes: 5,
        cookTimeMinutes: 15,
        totalTimeMinutes: 20,
        servings: 2,
        fridgeIngredientsUsed: selectedIngredients,
        additionalPantryItems: ["Olive Oil", "Black Pepper", "Himalayan Pink Salt", "Dried Oregano"],
        allIngredientsWithAmounts: [
          "3 large farm eggs",
          "2 ripe vine tomatoes, sliced",
          "1/3 cup shredded cheddar cheese",
          "1 cup baby spinach leaves",
          "1 tbsp extra virgin olive oil",
          "1/2 tsp crushed black pepper",
        ],
        instructions: [
          "In a medium bowl, whisk farm eggs with sea salt and cracked black pepper until light and airy.",
          "Heat olive oil in a non-stick oven-safe skillet over medium heat.",
          "Add sliced tomatoes and baby spinach; sauté for 2 minutes until wilted.",
          "Pour whisked eggs evenly over the skillet vegetables and reduce heat to low-medium.",
          "Sprinkle shredded sharp cheddar on top, cover with lid, and cook for 8-10 minutes until set.",
          "Slice into warm wedges, garnish with fresh herbs, and serve immediately.",
        ],
        nutritionPerServing: { calories: 290, proteinGrams: 18, carbsGrams: 8, fatGrams: 21 },
        foodWasteReductionExplanation: "Rescues delicate baby spinach and ripe tomatoes before they lose crispness.",
        estimatedWasteSavedKg: 0.48,
      };
    }
    if (selectedIngredients.includes("Ripe Avocado")) {
      return {
        id: "preview-avocado-hash",
        title: "Toasted Rustic Avocado Skillet Hash",
        description: "Crispy savory hash crowned with warm spiced veggies, melted cheese, and creamy sliced avocado.",
        cuisine: "Modern Brunch",
        difficulty: "Easy",
        prepTimeMinutes: 5,
        cookTimeMinutes: 10,
        totalTimeMinutes: 15,
        servings: 2,
        fridgeIngredientsUsed: selectedIngredients,
        additionalPantryItems: ["Olive Oil", "Chili Flakes", "Sea Salt", "Smoked Paprika"],
        allIngredientsWithAmounts: [
          "1 ripe avocado, pitted and sliced",
          "1 cup fresh vegetable medley",
          "2 farm eggs (optional)",
          "2 tbsp olive oil",
          "1 tsp smoked paprika and chili flakes",
        ],
        instructions: [
          "Heat skillet with olive oil over medium-high heat.",
          "Sauté diced onions, tomatoes, and vegetables until caramelized and fragrant.",
          "Season generously with smoked paprika, sea salt, and chili flakes.",
          "Transfer to warm serving plates and arrange sliced avocado delicately on top.",
          "Drizzle lightly with extra virgin olive oil and fresh lemon juice.",
        ],
        nutritionPerServing: { calories: 340, proteinGrams: 10, carbsGrams: 22, fatGrams: 25 },
        foodWasteReductionExplanation: "Rescues soft ripe avocados and perishable salad produce.",
        estimatedWasteSavedKg: 0.38,
      };
    }
    return {
      id: "preview-garden-saute",
      title: "Gourmet Garden Sauté Bowl",
      description: "Fast, flavorful sautéed skillet dish utilizing every fresh vegetable in your fridge before it expires.",
      cuisine: "Zero-Waste Fusion",
      difficulty: "Easy",
      prepTimeMinutes: 5,
      cookTimeMinutes: 10,
      totalTimeMinutes: 15,
      servings: 2,
      fridgeIngredientsUsed: selectedIngredients.length > 0 ? selectedIngredients : ["Seasonal Produce", "Fresh Greens"],
      additionalPantryItems: ["Cooking Oil", "Garlic Powder", "Soy Sauce or Salt", "Toasted Sesame Seeds"],
      allIngredientsWithAmounts: [
        "2 cups assorted fresh chopped vegetables",
        "1 tbsp cooking oil or butter",
        "1/2 tsp garlic powder",
        "1 tbsp soy sauce or pinch of sea salt",
        "Toasted sesame seeds for garnish",
      ],
      instructions: [
        "Wash and chop all available refrigerator vegetables into uniform bite-sized pieces.",
        "Heat cooking oil in a wok or large skillet over medium-high heat.",
        "Add vegetables starting with firmer items (onions, peppers) then delicate leafy greens.",
        "Stir-fry quickly for 4 to 6 minutes so vegetables retain vibrant color and crunch.",
        "Drizzle with soy sauce, toss once more, and serve warm in bowls.",
      ],
      nutritionPerServing: { calories: 220, proteinGrams: 7, carbsGrams: 24, fatGrams: 11 },
      foodWasteReductionExplanation: "Transforms diverse assorted produce remnants into a cohesive, delicious meal.",
      estimatedWasteSavedKg: 0.35,
    };
  };

  const previewRecipe = getDynamicRecipe();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b12] text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-emerald-500 selection:text-white font-sans relative overflow-x-hidden transition-colors">
      {/* Background Layer 1: Crisp Culinary Grid Pattern with Radial Vignette */}
      <div className="fixed inset-0 bg-culinary-grid opacity-70 dark:opacity-40 [mask-image:radial-gradient(ellipse_80%_80%_at_50%_35%,#000_60%,transparent_100%)] pointer-events-none" />

      {/* Background Layer 2: Luminous Ambient Aurora Orbs */}
      <div className="fixed -top-24 -left-20 w-[38rem] h-[38rem] bg-gradient-to-br from-emerald-500/20 via-teal-400/15 to-transparent rounded-full blur-[110px] pointer-events-none animate-glow-slow" />
      <div className="fixed top-12 -right-24 w-[42rem] h-[42rem] bg-gradient-to-bl from-amber-400/15 via-orange-500/10 to-transparent rounded-full blur-[120px] pointer-events-none animate-glow-reverse" />
      <div className="fixed top-1/2 left-1/3 w-[36rem] h-[36rem] bg-gradient-to-tr from-sky-500/20 via-cyan-400/10 to-transparent rounded-full blur-[130px] pointer-events-none animate-glow-slow" />
      <div className="fixed -bottom-24 right-1/4 w-[34rem] h-[34rem] bg-gradient-to-tl from-purple-500/15 via-rose-400/10 to-transparent rounded-full blur-[120px] pointer-events-none animate-glow-reverse" />

      {/* Background Layer 3: Floating Culinary Glass Badges (Subtle Decorative Micro-Elements) */}
      <div className="hidden xl:flex absolute top-28 right-[12%] z-0 items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-lg shadow-emerald-500/5 animate-float-slow pointer-events-none">
        <span className="text-base">🥑</span>
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          Avocado • <strong className="text-emerald-700 dark:text-emerald-400">98% Fresh</strong>
        </span>
      </div>

      <div className="hidden xl:flex absolute top-48 left-[5%] z-0 items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-lg shadow-sky-500/5 animate-float-medium pointer-events-none">
        <span className="text-base">🌿</span>
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          Zero Food Waste AI
        </span>
      </div>

      <div className="hidden xl:flex absolute bottom-36 left-[8%] z-0 items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-lg shadow-amber-500/5 animate-float-slow pointer-events-none">
        <span className="text-base">✨</span>
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          14 Indian Regional Languages
        </span>
      </div>

      <div className="hidden xl:flex absolute bottom-24 right-[8%] z-0 items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-lg shadow-sky-500/5 animate-float-medium pointer-events-none">
        <span className="text-base">⚡</span>
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          Recipe Formulated in <strong className="text-sky-700 dark:text-sky-400">10s</strong>
        </span>
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 bg-white/60 dark:bg-slate-950/40 backdrop-blur-xl transition-all">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/25 shrink-0 ring-2 ring-white/50 dark:ring-emerald-400/20">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
              Fridge to Feast
            </span>
            <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-sky-500/10 text-emerald-800 dark:text-sky-400 border border-emerald-200 dark:border-sky-500/20 shadow-xs">
              AI Vision 2.5
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Language Selector Button */}
          <button
            id="btn-login-header-language"
            type="button"
            onClick={() => setIsLanguageModalOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer shadow-xs"
            title="Change Indian Language"
          >
            <span>{currentLangMeta.flag}</span>
            <span className="hidden sm:inline font-bold">{currentLangMeta.nativeName}</span>
            <span className="sm:hidden text-[10px] font-bold">{currentLangMeta.code.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTour}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-slate-900/90 dark:hover:bg-slate-800 text-sky-800 dark:text-sky-400 hover:text-sky-950 dark:hover:text-sky-300 border border-sky-200 dark:border-sky-800/40 text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-sky-600/30 dark:fill-sky-400/30 text-sky-600 dark:text-sky-400" />
            <span className="hidden sm:inline">Interactive Demo</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {effectiveTheme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : (
              <Moon className="w-4 h-4 text-sky-600" />
            )}
          </button>
        </div>
      </header>

      {/* Main Hero & Split Portal */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center flex-1">
        {/* Left Column: Value Prop & Auth Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-emerald-200/90 dark:border-sky-500/20 text-xs font-semibold text-emerald-800 dark:text-sky-300 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-sky-400 animate-pulse" />
            <span>Zero-Waste Cooking Powered by Gemini Vision AI</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Turn Refrigerator Leftovers into{" "}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 dark:from-sky-400 dark:via-teal-300 dark:to-emerald-400 bg-clip-text text-transparent">
                Gourmet Feasts.
              </span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl">
              Snap a picture of your fridge, prevent perishable spoilage, and let our culinary AI formulate delicious zero-waste recipes in 14 Indian languages, with meal planning and nutritional analytics.
            </p>
          </div>

          {/* Authentication & Multi-Method Entry Card */}
          <div className="bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-2xl space-y-4 max-w-lg">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span>Sign In to Your AI Kitchen</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-full font-semibold">
                  {currentLangMeta.nativeName}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose your preferred sign-in method:
              </p>
            </div>

            {/* Auth Method Navigation Tabs */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-1 bg-slate-100 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800">
              <button
                id="tab-auth-google"
                type="button"
                onClick={() => setAuthMethod("google")}
                className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  authMethod === "google"
                    ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.1s.7 5.4 1.9 7.8l3.7-2.9z" />
                  <path fill="#34A853" d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16.5C3.7 20.2 7.5 23.5 12 23.5z" />
                </svg>
                <span>Google</span>
              </button>

              <button
                id="tab-auth-email"
                type="button"
                onClick={() => setAuthMethod("email")}
                className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  authMethod === "email"
                    ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </button>

              <button
                id="tab-auth-phone"
                type="button"
                onClick={() => setAuthMethod("phone")}
                className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  authMethod === "phone"
                    ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Phone OTP</span>
              </button>

              <button
                id="tab-auth-chefs"
                type="button"
                onClick={() => setAuthMethod("chefs")}
                className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  authMethod === "chefs"
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <Users className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>1-Click Chefs</span>
              </button>

              <button
                id="tab-auth-social"
                type="button"
                onClick={() => setAuthMethod("social")}
                className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  authMethod === "social"
                    ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Social</span>
              </button>

              <button
                id="tab-auth-guest"
                type="button"
                onClick={() => setAuthMethod("guest")}
                className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  authMethod === "guest"
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>Guest</span>
              </button>
            </div>

            {/* Auth Error Banner with Actionable Solutions */}
            {authError && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-2 animate-in fade-in-50">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <p className="font-bold text-amber-300">Firebase Notice:</p>
                    <p className="text-[11px] text-amber-200/90 leading-relaxed">
                      {authError.isUnauthorizedDomain
                        ? `Domain '${currentHostname}' is not yet in your Firebase Authorized Domains list.`
                        : authError.message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1 border-t border-amber-500/20">
                  <button
                    type="button"
                    onClick={() => handleFastGoogleSignIn()}
                    className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Continue with 1-Click Fast Login</span>
                  </button>

                  {authError.isUnauthorizedDomain && (
                    <button
                      type="button"
                      onClick={() => setIsDomainModalOpen(true)}
                      className="px-2.5 py-1.5 bg-slate-900/90 hover:bg-slate-800 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Authorize Domain Guide</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 1: GOOGLE SIGN-IN */}
            {authMethod === "google" && (
              <div className="space-y-3 pt-1 animate-in fade-in-50">
                <button
                  id="btn-login-google"
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSigningIn}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-700 hover:from-sky-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-sky-500/25 transition-all transform active:scale-[0.98] cursor-pointer disabled:opacity-50"
                >
                  {isSigningIn ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
                      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
                      <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.1s.7 5.4 1.9 7.8l3.7-2.9z" />
                      <path fill="#34A853" d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16.5C3.7 20.2 7.5 23.5 12 23.5z" />
                    </svg>
                  )}
                  <span>Sign In with Google</span>
                </button>

                {/* 1-Click Fast Google Sign-in / Custom Account option */}
                <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Instant Fast Demo Access</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowQuickGoogleInput(!showQuickGoogleInput)}
                      className="text-[10px] text-sky-600 dark:text-sky-400 hover:underline font-semibold cursor-pointer"
                    >
                      {showQuickGoogleInput ? "Use 1-Click Demo" : "Custom Demo Account"}
                    </button>
                  </div>

                  {showQuickGoogleInput ? (
                    <form onSubmit={(e) => { e.preventDefault(); handleFastGoogleSignIn(); }} className="space-y-2">
                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                          Account Email:
                        </label>
                        <input
                          id="input-login-google-email"
                          type="email"
                          value={customEmail}
                          onChange={(e) => setCustomEmail(e.target.value)}
                          placeholder="chef@example.com"
                          className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                          Display Name:
                        </label>
                        <input
                          id="input-login-google-name"
                          type="text"
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          placeholder="Chef (Optional)"
                          className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                        />
                      </div>
                      <button
                        id="btn-login-fast-custom-submit"
                        type="submit"
                        disabled={isSigningIn}
                        className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Enter Kitchen</span>
                      </button>
                    </form>
                  ) : (
                    <button
                      id="btn-login-fast-direct"
                      type="button"
                      onClick={() => handleFastGoogleSignIn("chef.demo@smartfridge.ai", "Smart Chef")}
                      disabled={isSigningIn}
                      className="w-full py-2.5 px-3 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-800 dark:text-sky-300 border border-slate-300 dark:border-sky-900/60 hover:border-sky-500/60 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer shadow-sm"
                    >
                      <span className="truncate flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>1-Click Instant Demo Login</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-slate-500 dark:text-sky-400" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: EMAIL & PASSWORD */}
            {authMethod === "email" && (
              <div className="space-y-3 pt-1 animate-in fade-in-50">
                {/* Mode toggle */}
                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEmailMode("signin")}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      emailMode === "signin"
                        ? "bg-sky-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode("signup")}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      emailMode === "signup"
                        ? "bg-sky-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {emailStatusMsg && (
                  <p
                    className={`text-[11px] p-2 rounded-lg font-medium ${
                      emailStatusMsg.type === "error"
                        ? "bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300"
                        : "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {emailStatusMsg.text}
                  </p>
                )}

                <form onSubmit={handleEmailSubmit} className="space-y-2.5">
                  {emailMode === "signup" && (
                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                        Full Name / Chef Persona:
                      </label>
                      <input
                        id="input-email-fullname"
                        type="text"
                        value={emailForm.name}
                        onChange={(e) => setEmailForm({ ...emailForm, name: e.target.value })}
                        placeholder="Master Chef Alex"
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                      Email Address:
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        id="input-email-address"
                        type="email"
                        value={emailForm.email}
                        onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
                        placeholder="chef@kitchen.com"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                      Password:
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        id="input-email-password"
                        type={showPassword ? "text" : "password"}
                        value={emailForm.password}
                        onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-9 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <button
                    id="btn-email-submit"
                    type="submit"
                    disabled={isSigningIn}
                    className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-sky-900/40 mt-1"
                  >
                    {isSigningIn ? (
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : emailMode === "signin" ? (
                      <>
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In with Email</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Create & Enter Kitchen</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* TAB 3: PHONE / MOBILE OTP */}
            {authMethod === "phone" && (
              <div className="space-y-3 pt-1 animate-in fade-in-50">
                {phoneStatusMsg && (
                  <p
                    className={`text-[11px] p-2 rounded-lg font-medium ${
                      phoneStatusMsg.type === "error"
                        ? "bg-red-500/10 border border-red-500/30 text-red-300"
                        : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                    }`}
                  >
                    {phoneStatusMsg.text}
                  </p>
                )}

                {phoneStep === "phone" ? (
                  <form onSubmit={handleSendPhoneOTP} className="space-y-2.5">
                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                        Chef Name (Optional):
                      </label>
                      <input
                        id="input-phone-name"
                        type="text"
                        value={phoneName}
                        onChange={(e) => setPhoneName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block mb-1">
                        Mobile Phone Number:
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={phoneCountryCode}
                          onChange={(e) => setPhoneCountryCode(e.target.value)}
                          className="px-2 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 shrink-0"
                        >
                          <option value="+91">🇮🇳 +91 (India)</option>
                          <option value="+1">🇺🇸 +1 (US/CA)</option>
                          <option value="+44">🇬🇧 +44 (UK)</option>
                          <option value="+971">🇦🇪 +971 (UAE)</option>
                          <option value="+65">🇸🇬 +65 (SG)</option>
                          <option value="+61">🇦🇺 +61 (AU)</option>
                        </select>
                        <div className="relative flex-1">
                          <Smartphone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                          <input
                            id="input-phone-number"
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="9876543210"
                            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      id="btn-send-otp"
                      type="submit"
                      className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-sky-900/40"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Send SMS OTP Verification</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyPhoneOTP} className="space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                          Enter 6-Digit OTP Code:
                        </label>
                        <button
                          type="button"
                          onClick={() => setPhoneStep("phone")}
                          className="text-[10px] text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                        >
                          Change Number
                        </button>
                      </div>
                      <div className="relative">
                        <KeyRound className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          id="input-phone-otp"
                          type="text"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          className="w-full pl-9 pr-3 py-2 text-center text-sm font-mono tracking-widest bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOtpCode(otpGeneratedDemo)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[10px] font-semibold text-sky-600 dark:text-sky-300 rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-sky-500" />
                        <span>Autofill Demo Code ({otpGeneratedDemo})</span>
                      </button>
                    </div>

                    <button
                      id="btn-verify-otp"
                      type="submit"
                      disabled={isSigningIn}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-900/40"
                    >
                      {isSigningIn ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Verify & Enter AI Kitchen</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 4: 1-CLICK DEMO CHEF PROFILES */}
            {authMethod === "chefs" && (
              <div className="space-y-2.5 pt-1 animate-in fade-in-50">
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/30 rounded-2xl text-xs text-amber-900 dark:text-amber-200/90 leading-relaxed flex items-center justify-between gap-2">
                  <span>
                    Select a master chef profile for instant 1-click login with pre-configured culinary styles:
                  </span>
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DEMO_CHEFS.map((chef, idx) => (
                    <button
                      key={idx}
                      id={`btn-chef-login-${idx}`}
                      type="button"
                      onClick={() => handleSelectChefProfile(chef)}
                      disabled={isSigningIn}
                      className="p-3 rounded-2xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/50 hover:bg-amber-50/50 dark:hover:bg-slate-900 text-left transition-all cursor-pointer group shadow-sm flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="text-2xl p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:border-amber-400 shrink-0">
                          {chef.avatar}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 truncate">
                              {chef.name}
                            </h4>
                          </div>
                          <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-800/60 inline-block mt-0.5">
                            {chef.badge}
                          </span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {chef.bio}
                      </p>
                      <div className="pt-1.5 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 font-semibold">
                        <span>{chef.cuisine}</span>
                        <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <span>1-Click Log In</span>
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: SOCIAL LOGINS (GITHUB & APPLE) */}
            {authMethod === "social" && (
              <div className="space-y-2.5 pt-1 animate-in fade-in-50">
                <button
                  id="btn-login-github"
                  type="button"
                  onClick={() => handleSocialSignIn("github")}
                  disabled={isSigningIn}
                  className="w-full py-3 px-4 bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-white font-semibold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-md"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span>Continue with GitHub Developer Account</span>
                </button>

                <button
                  id="btn-login-apple"
                  type="button"
                  onClick={() => handleSocialSignIn("apple")}
                  disabled={isSigningIn}
                  className="w-full py-3 px-4 bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-white font-semibold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-md"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.63-.77 1.06-1.85.94-2.92-.91.04-2.02.61-2.67 1.37-.58.67-.99 1.77-.85 2.82 1.02.08 2.05-.53 2.58-1.27z" />
                  </svg>
                  <span>Continue with Apple ID</span>
                </button>
              </div>
            )}

            {/* TAB 6: GUEST CHEF MODE */}
            {authMethod === "guest" && (
              <div className="space-y-3 pt-1 animate-in fade-in-50">
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl text-xs text-emerald-200/90 leading-relaxed">
                  Instant frictionless access with a full executive chef toolkit. No password or email needed!
                </div>
                <button
                  id="btn-login-guest"
                  type="button"
                  onClick={handleGuestChefEntry}
                  disabled={isSigningIn}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-900/50"
                >
                  <ChefHat className="w-4 h-4 text-white" />
                  <span>Start Instant Guest Session</span>
                  <ArrowRight className="w-4 h-4 ml-1 opacity-80" />
                </button>
              </div>
            )}

            {/* Micro badges */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> Firestore Cloud Persistence
              </span>
              <button
                type="button"
                onClick={onOpenTour}
                className="text-sky-400 hover:text-sky-300 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3" /> How It Works
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 max-w-lg pt-1">
            <div className="bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 rounded-2xl p-3 text-center backdrop-blur-xl shadow-sm">
              <span className="block text-base sm:text-lg font-mono font-extrabold text-slate-900 dark:text-white">1,200+</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Recipes Made</span>
            </div>
            <div className="bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 rounded-2xl p-3 text-center backdrop-blur-xl shadow-sm">
              <span className="block text-base sm:text-lg font-mono font-extrabold text-emerald-700 dark:text-emerald-400">3,450 kg</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Food Rescued</span>
            </div>
            <div className="bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 rounded-2xl p-3 text-center backdrop-blur-xl shadow-sm">
              <span className="block text-base sm:text-lg font-mono font-extrabold text-sky-700 dark:text-sky-400">14</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Languages</span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Fridge Simulator Sandbox */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-2xl relative overflow-hidden ring-1 ring-black/5 dark:ring-white/5">
            {/* Ambient inner soft highlight */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10 relative z-10">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    Interactive Kitchen Preview
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tap ingredients to see real-time AI recipe generation:
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-emerald-800 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 shadow-xs">
                LIVE DEMO
              </span>
            </div>

            {/* Interactive Ingredient Chips */}
            <div className="py-4 space-y-2 relative z-10">
              <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                Select Your Refrigerator Items ({selectedIngredients.length} active)
              </label>
              <div className="flex flex-wrap gap-2">
                {sampleIngredients.map((item) => {
                  const isSelected = selectedIngredients.includes(item.name);
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleIngredient(item.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? `${item.color} shadow-sm scale-105 ring-1 ring-white/20`
                          : "border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200"
                      }`}
                    >
                      <span>{item.icon}</span>
                      <span>{item.name}</span>
                      {isSelected && <Check className="w-3 h-3 ml-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Generated Recipe Preview Card */}
            <div className="bg-slate-50/90 dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-inner relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-sky-800 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/80 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800">
                      {Math.min(100, Math.round((selectedIngredients.length / 4) * 100))}% Match
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <Leaf className="w-2.5 h-2.5" /> Saves {previewRecipe.estimatedWasteSavedKg} kg
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-1.5">
                    {previewRecipe.title}
                  </h4>
                </div>
                <span className="text-xs font-mono text-slate-700 dark:text-slate-300 font-bold bg-white dark:bg-slate-900 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 shrink-0">
                  {previewRecipe.totalTimeMinutes} min
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {previewRecipe.description}
              </p>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1 text-[11px]">
                  <Flame className="w-3.5 h-3.5 text-amber-500" /> {previewRecipe.nutritionPerServing.calories} kcal/serving
                </span>
                
                <div className="flex items-center gap-1.5">
                  <button
                    id="btn-login-view-recipe-steps"
                    type="button"
                    onClick={() => setActiveModalRecipe(previewRecipe)}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/80 dark:hover:bg-sky-900 border border-sky-200 dark:border-sky-800/80 text-sky-800 dark:text-sky-300 font-semibold text-xs flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                    title="View full step-by-step cooking guide and instructions"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>View Steps</span>
                  </button>

                  <button
                    id="btn-login-export-pdf"
                    type="button"
                    onClick={() => generateRecipePDF(previewRecipe)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/80 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 font-semibold text-xs flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                    title="Export recipe step-by-step PDF document"
                  >
                    <FileDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGuestChefEntry}
                    className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1 transition-all cursor-pointer shadow-xs shadow-sky-900/40 ml-1"
                  >
                    <span>Cook in App</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Feature bullets */}
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 relative z-10">
              <div className="flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-sky-500" />
                <span>Camera Optical Scan</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-500" />
                <span>Freshness Alerting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-purple-500" />
                <span>7-Day Meal Calendar</span>
              </div>
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                <span>Food Waste Analytics</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          Fridge to Feast AI © {new Date().getFullYear()} • Powered by Gemini Vision & Firebase
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenTour}
            className="hover:text-slate-300 transition-colors cursor-pointer"
          >
            How it Works
          </button>
          <button
            type="button"
            onClick={handleGuestChefEntry}
            className="hover:text-slate-300 transition-colors cursor-pointer"
          >
            Guest Chef Mode
          </button>
        </div>
      </footer>

      {/* Interactive Step-by-Step & PDF Recipe Detail Modal */}
      {activeModalRecipe && (
        <RecipeDetailModal
          isOpen={!!activeModalRecipe}
          recipe={activeModalRecipe}
          onClose={() => setActiveModalRecipe(null)}
          onStartCooking={() => {
            setActiveModalRecipe(null);
            handleGuestChefEntry();
          }}
        />
      )}
    </div>
  );
};
