import React, { useState } from "react";
import {
  Carrot,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { Ingredient, Recipe, NavigationPage } from "../types";

interface IngredientsEditorViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  onSaveIngredients: (updated: Ingredient[]) => void;
  onNavigate: (page: NavigationPage) => void;
}

const CATEGORIES = [
  "Vegetables",
  "Fruits",
  "Dairy",
  "Protein",
  "Grains & Bakery",
  "Condiments & Spices",
  "Beverages",
  "Other",
] as const;

export const IngredientsEditorView: React.FC<IngredientsEditorViewProps> = ({
  ingredients,
  recipes,
  onSaveIngredients,
  onNavigate,
}) => {
  const [localList, setLocalList] = useState<Ingredient[]>(
    ingredients.length > 0
      ? ingredients
      : [
          { name: "Tomato", category: "Vegetables", confidence: 96, quantity: "3 pcs" },
          { name: "Eggs", category: "Protein", confidence: 95, quantity: "6 pcs" },
          { name: "Milk", category: "Dairy", confidence: 92, quantity: "500 ml" },
          { name: "Capsicum", category: "Vegetables", confidence: 90, quantity: "2 pcs" },
          { name: "Cheddar Cheese", category: "Dairy", confidence: 88, quantity: "150 g" },
          { name: "Onion", category: "Vegetables", confidence: 94, quantity: "2 pcs" },
        ]
  );

  const [savedNotification, setSavedNotification] = useState<boolean>(false);

  // Add new blank row
  const handleAddRow = () => {
    setLocalList((prev) => [
      ...prev,
      {
        name: "New Ingredient",
        category: "Vegetables",
        confidence: 90,
        quantity: "1 pcs",
      },
    ]);
  };

  // Delete row
  const handleDeleteRow = (index: number) => {
    setLocalList((prev) => prev.filter((_, i) => i !== index));
  };

  // Update field
  const handleUpdateField = (index: number, field: keyof Ingredient, value: any) => {
    setLocalList((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Save changes
  const handleSave = () => {
    const valid = localList.filter((item) => item.name.trim() !== "");
    onSaveIngredients(valid);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Carrot className="w-6 h-6 text-emerald-400" />
            <span>Fridge Ingredients Inventory</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review, edit quantities, remove items, or add missing pantry ingredients.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-add-ingredient"
            onClick={handleAddRow}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Row</span>
          </button>
          <button
            id="btn-save-dataframe"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow-md shadow-emerald-500/20 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save DataFrame</span>
          </button>
        </div>
      </div>

      <KPICards ingredients={localList} recipes={recipes} />

      {savedNotification && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center justify-between animate-fadeIn">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            DataFrame changes saved successfully to session state!
          </span>
          <button
            onClick={() => onNavigate("recipes")}
            className="font-bold underline text-emerald-400 hover:text-emerald-300"
          >
            Proceed to Recipe Generation →
          </button>
        </div>
      )}

      {/* Editable DataFrame Card */}
      <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-950/70 border-b border-slate-800/90 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-900/40">
              Inventory Table [ {localList.length} items × 4 attributes ]
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline font-medium">
              (Interactive inline editor)
            </span>
          </div>
          <span className="text-xs text-slate-300 font-semibold">
            {localList.length} ingredients ready for recipes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 w-12 text-center text-[10px]">#</th>
                <th className="py-3 px-4 text-[11px]">Ingredient Name</th>
                <th className="py-3 px-4 text-[11px]">Category</th>
                <th className="py-3 px-4 text-[11px]">Confidence</th>
                <th className="py-3 px-4 text-[11px]">Estimated Quantity</th>
                <th className="py-3 px-4 w-16 text-center text-[11px]">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {localList.map((item, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-slate-800/40 transition-colors group"
                >
                  <td className="py-2.5 px-4 text-center text-slate-500 font-mono font-medium">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleUpdateField(idx, "name", e.target.value)}
                      placeholder="e.g. Tomato"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-1.5 text-white text-xs outline-none transition-all"
                    />
                  </td>
                  <td className="py-2.5 px-4">
                    <select
                      value={item.category}
                      onChange={(e) => handleUpdateField(idx, "category", e.target.value)}
                      className="bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-1.5 text-slate-200 text-xs outline-none transition-all"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={50}
                        max={100}
                        value={item.confidence}
                        onChange={(e) =>
                          handleUpdateField(idx, "confidence", Number(e.target.value))
                        }
                        className="w-16 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl px-2 py-1.5 text-slate-200 text-xs outline-none text-center font-mono"
                      />
                      <span className="text-[11px] text-emerald-400 font-semibold">%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) => handleUpdateField(idx, "quantity", e.target.value)}
                      placeholder="e.g. 3 pcs"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-1.5 text-slate-200 text-xs outline-none transition-all"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <button
                      onClick={() => handleDeleteRow(idx)}
                      title="Remove ingredient"
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-950/70 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleAddRow}
            className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" /> Add another item
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-emerald-500/20 cursor-pointer transition-all"
            >
              Save Changes
            </button>
            <button
              onClick={() => {
                handleSave();
                onNavigate("recipes");
              }}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow-md shadow-sky-600/20 cursor-pointer transition-all"
            >
              <span>Next: Recipe Generator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
