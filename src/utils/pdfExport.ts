import { jsPDF } from "jspdf";
import { Recipe } from "../types";

/**
 * Generates a clean, print-friendly PDF for a given recipe
 * containing full step-by-step instructions, ingredients breakdown,
 * and quick nutrition summary.
 */
export function generateRecipePDF(recipe: Recipe): void {
  if (!recipe) {
    console.warn("generateRecipePDF called with null recipe");
    return;
  }

  const safeTitle = recipe.title || "SmartFridge Chef Recipe";
  const safeCuisine = recipe.cuisine || "Chef Special";
  const safeDifficulty = recipe.difficulty || "Quick & Easy";
  const safeWasteSaved = typeof recipe.estimatedWasteSavedKg === "number" ? recipe.estimatedWasteSavedKg : 0.35;
  const safeDesc = recipe.description || "A zero-waste home-cooked culinary creation.";
  const safePrep = typeof recipe.prepTimeMinutes === "number" ? recipe.prepTimeMinutes : 10;
  const safeCook = typeof recipe.cookTimeMinutes === "number" ? recipe.cookTimeMinutes : 15;
  const safeTotal = typeof recipe.totalTimeMinutes === "number" ? recipe.totalTimeMinutes : (safePrep + safeCook);
  const safeServings = typeof recipe.servings === "number" ? recipe.servings : 2;

  const rawNut = (recipe.nutritionPerServing || {}) as {
    calories?: number;
    proteinGrams?: number;
    carbsGrams?: number;
    fatGrams?: number;
  };
  const safeNut = {
    calories: typeof rawNut.calories === "number" ? rawNut.calories : 285,
    proteinGrams: typeof rawNut.proteinGrams === "number" ? rawNut.proteinGrams : 16,
    carbsGrams: typeof rawNut.carbsGrams === "number" ? rawNut.carbsGrams : 28,
    fatGrams: typeof rawNut.fatGrams === "number" ? rawNut.fatGrams : 11,
  };

  const safeFridge = Array.isArray(recipe.fridgeIngredientsUsed) && recipe.fridgeIngredientsUsed.length > 0
    ? recipe.fridgeIngredientsUsed
    : ["Fresh Seasonal Ingredients", "Refrigerated Staples"];

  const safePantry = Array.isArray(recipe.additionalPantryItems) && recipe.additionalPantryItems.length > 0
    ? recipe.additionalPantryItems
    : ["Olive Oil", "Salt & Black Pepper", "Herbs & Seasoning"];

  const safeInstructions = Array.isArray(recipe.instructions) && recipe.instructions.length > 0
    ? recipe.instructions
    : [
        "Prepare, wash, and dice all fresh vegetables and protein components.",
        "Heat skillet or cooking pot over medium heat with cooking oil or ghee.",
        "Sauté aromatics and rescued ingredients until fragrant and golden.",
        "Layer in seasonings and cook gently until flavors meld together.",
        "Plate warm, garnish with fresh herbs, and enjoy your zero-waste meal!"
      ];

  const safeImpact = recipe.foodWasteReductionExplanation ||
    "Rescuing refrigerated ingredients prevents household food waste, saves grocery budget, and reduces carbon footprint.";

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // Helper for checking page overflow and adding new page
  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin - 10) {
      doc.addPage();
      y = margin;
      renderPageHeader();
    }
  };

  const renderPageHeader = () => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("SmartFridge Chef • Zero Food Waste Recipe Guide", margin, y);
    doc.text(new Date().toLocaleDateString(), pageWidth - margin, y, { align: "right" });
    y += 5;
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  };

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(margin, y, contentWidth, 22, 3, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(52, 211, 153); // emerald-400
  doc.text("SMARTFRIDGE CHEF • RECIPE & NUTRITION GUIDE", margin + 6, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text(
    `Cuisine: ${safeCuisine}  |  Difficulty: ${safeDifficulty}  |  Rescued: ~${safeWasteSaved} kg waste`,
    margin + 6,
    y + 15
  );

  y += 28;

  // Recipe Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(safeTitle, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 2;

  // Description
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const descLines = doc.splitTextToSize(safeDesc, contentWidth);
  doc.text(descLines, margin, y);
  y += descLines.length * 4.5 + 4;

  // Key Meta Metrics Box (Prep, Cook, Total, Servings)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 14, 2, 2, "FD");

  const colW = contentWidth / 4;
  const metrics = [
    { label: "Prep Time", val: `${safePrep} mins` },
    { label: "Cook Time", val: `${safeCook} mins` },
    { label: "Total Time", val: `${safeTotal} mins` },
    { label: "Yield", val: `${safeServings} servings` },
  ];

  metrics.forEach((m, idx) => {
    const colX = margin + idx * colW;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label.toUpperCase(), colX + colW / 2, y + 4.5, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(m.val, colX + colW / 2, y + 10.5, { align: "center" });

    if (idx < 3) {
      doc.setDrawColor(226, 232, 240);
      doc.line(colX + colW, y + 2, colX + colW, y + 12);
    }
  });

  y += 18;

  // Quick Nutrition Summary Card
  ensureSpace(34);
  doc.setFillColor(240, 253, 244); // emerald-50
  doc.setDrawColor(187, 247, 208); // emerald-200
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 95, 70); // emerald-800
  doc.text("QUICK NUTRITION SUMMARY (PER SERVING)", margin + 4, y + 5.5);

  const nutBoxes = [
    { label: "Calories", value: `${safeNut.calories} kcal`, note: `~${Math.round(safeNut.calories * safeServings)} total` },
    { label: "Protein", value: `${safeNut.proteinGrams} g`, note: "Muscle support" },
    { label: "Carbs", value: `${safeNut.carbsGrams} g`, note: "Energy source" },
    { label: "Fat", value: `${safeNut.fatGrams} g`, note: "Healthy fats" },
  ];

  const nutColW = (contentWidth - 8) / 4;
  nutBoxes.forEach((item, i) => {
    const boxX = margin + 4 + i * nutColW;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(209, 250, 229);
    doc.roundedRect(boxX, y + 8, nutColW - 2, 14, 1.5, 1.5, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(item.label, boxX + 3, y + 12);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(item.value, boxX + 3, y + 16.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184);
    doc.text(item.note, boxX + 3, y + 20);
  });

  y += 30;

  // Ingredients Section
  ensureSpace(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("INGREDIENTS & PREPARATION", margin, y);
  y += 5;

  // Fridge vs Pantry split
  const halfW = (contentWidth - 4) / 2;

  // Rescued Fridge Items box
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(226, 232, 240);
  const fridgeH = 8 + safeFridge.length * 5;
  doc.roundedRect(margin, y, halfW, fridgeH, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text("🌱 Rescued From Fridge:", margin + 3, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  safeFridge.forEach((item, i) => {
    doc.text(`• ${item}`, margin + 5, y + 9 + i * 5);
  });

  // Pantry & Additional Ingredients box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  const pantryBoxH = 8 + safePantry.length * 5;
  doc.roundedRect(margin + halfW + 4, y, halfW, pantryBoxH, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(59, 130, 246); // sky-500
  doc.text("🛒 Pantry & Seasonings:", margin + halfW + 7, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  safePantry.forEach((item, i) => {
    doc.text(`• ${item}`, margin + halfW + 9, y + 9 + i * 5);
  });

  const ingHeight = Math.max(fridgeH, pantryBoxH);
  y += ingHeight + 7;

  // Step-by-Step Cooking Instructions
  ensureSpace(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("STEP-BY-STEP COOKING DIRECTIONS", margin, y);
  y += 6;

  safeInstructions.forEach((instruction, idx) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    const stepLines = doc.splitTextToSize(instruction, contentWidth - 14);
    const stepHeight = Math.max(10, stepLines.length * 4.2 + 4);

    ensureSpace(stepHeight + 2);

    // Step Number Badge
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin, y - 0.5, 6, 6, 1, 1, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(`${idx + 1}`, margin + 3, y + 3.8, { align: "center" });

    // Checkbox for printed kitchen use
    doc.setDrawColor(148, 163, 184);
    doc.rect(pageWidth - margin - 5, y, 4, 4);

    // Instruction Text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(stepLines, margin + 9, y + 3.5);

    y += stepHeight;
  });

  // Food Waste Reduction Impact Note
  ensureSpace(20);
  y += 2;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, y, contentWidth, 14, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(5, 150, 105);
  doc.text("🌱 SUSTAINABILITY & FOOD WASTE IMPACT", margin + 4, y + 4.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(6, 95, 70);
  const impactLines = doc.splitTextToSize(safeImpact, contentWidth - 8);
  doc.text(impactLines, margin + 4, y + 8.5);

  y += 18;

  // Bottom Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `SmartFridge Chef • Page ${i} of ${totalPages} • Generated with AI-powered Zero-Waste Engine`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }

  // Trigger download with sanitized filename
  const cleanName = safeTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  doc.save(`${cleanName || "recipe"}-instructions.pdf`);
}
