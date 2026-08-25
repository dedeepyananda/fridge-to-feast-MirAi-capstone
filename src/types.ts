export interface Ingredient {
  id?: string;
  name: string;
  category: "Vegetables" | "Fruits" | "Dairy" | "Protein" | "Grains & Bakery" | "Condiments & Spices" | "Beverages" | "Other";
  confidence: number;
  quantity: string;
}

export interface NutritionInfo {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  servings: number;
  fridgeIngredientsUsed: string[];
  additionalPantryItems: string[];
  allIngredientsWithAmounts: string[];
  instructions: string[];
  nutritionPerServing: NutritionInfo;
  foodWasteReductionExplanation: string;
  estimatedWasteSavedKg: number;
  isFavorite?: boolean;
}

export interface UserPreferences {
  diet: string;
  cuisine: string;
  difficulty: "Quick & Easy" | "Intermediate" | "Gourmet" | "Any";
  maxCookingTime: number;
  servings: number;
  avoidIngredients: string;
}

export interface FoodWasteScoreData {
  score: number;
  usedCount: number;
  totalCount: number;
  status: string;
  message: string;
  waterSavedLitres: number;
  co2SavedKg: number;
}

export type MealSlotType = "breakfast" | "lunch" | "dinner" | "snack";

export interface PlannedMeal {
  id: string;
  recipeId: string;
  recipeTitle: string;
  recipe: Recipe;
  day: string; // e.g. "monday", "tuesday", etc.
  mealType: MealSlotType;
  servings?: number;
  notes?: string;
  completed?: boolean;
}

export interface WeeklyMealPlan {
  [dayKey: string]: {
    [slotKey in MealSlotType]?: PlannedMeal | null;
  };
}

export type NavigationPage =
  | "dashboard"
  | "upload"
  | "ingredients"
  | "recipes"
  | "planner"
  | "chat"
  | "voice"
  | "video"
  | "analytics"
  | "sustainability"
  | "streamlit"
  | "settings"
  | "about";

export type ChatRoleType = "chef" | "waste_master" | "nutritionist" | "speed_cook";

export type GeminiChatModel =
  | "gemini-3.1-pro-preview"
  | "gemini-3.5-flash"
  | "gemini-3.1-flash-lite";

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  text: string;
  timestamp: number;
  modelUsed?: GeminiChatModel;
  roleType?: ChatRoleType;
  suggestedActions?: string[];
}

export interface GeneratedVideo {
  id: string;
  prompt: string;
  recipeTitle?: string;
  aspectRatio: "16:9" | "9:16";
  resolution: "720p" | "1080p";
  videoUrl: string;
  createdAt: number;
  operationName?: string;
  status: "processing" | "ready" | "failed";
  error?: string;
}

