import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Camera,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  StopCircle,
} from "lucide-react";
import { KPICards } from "./KPICards";
import { Ingredient, Recipe, NavigationPage } from "../types";

interface UploadCaptureViewProps {
  ingredients: Ingredient[];
  recipes: Recipe[];
  onIngredientsDetected: (ingredients: Ingredient[], imageBase64: string) => void;
  onNavigate: (page: NavigationPage) => void;
  onLoadSampleData: () => void;
}

export const UploadCaptureView: React.FC<UploadCaptureViewProps> = ({
  ingredients,
  recipes,
  onIngredientsDetected,
  onNavigate,
  onLoadSampleData,
}) => {
  const [activeTab, setActiveTab] = useState<"upload" | "camera" | "presets">("upload");
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Camera stream refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(
        "Could not access camera. Please allow camera permissions or use the File Upload tab."
      );
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setSelectedImageBase64(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMsg("File size too large. Please select an image under 15MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setSelectedImageBase64(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  // Preset fridge images
  const samplePresets = [
    {
      title: "Fresh Produce & Dairy Shelf",
      desc: "Tomatoes, Capsicum, Eggs, Milk, Cheese, and Greens",
      url: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&auto=format&fit=crop&q=80",
    },
    {
      title: "Pantry & Vegetable Basket",
      desc: "Onions, Garlic, Potatoes, Carrots, and Herbs",
      url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80",
    },
    {
      title: "Open Fridge Leftovers",
      desc: "Yogurt, Cooked Rice, Bell Peppers, and Sauces",
      url: "https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=600&auto=format&fit=crop&q=80",
    },
  ];

  const handleSelectPreset = async (url: string) => {
    setErrorMsg(null);
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImageBase64(reader.result as string);
      };
      reader.readAsDataURL(blob);
    } catch {
      // Direct sample load if external image fails CORS
      onLoadSampleData();
    }
  };

  const runGeminiDetection = async () => {
    if (!selectedImageBase64) {
      setErrorMsg("Please upload or capture an image first.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await fetch("/api/detect-ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: selectedImageBase64,
          mimeType: "image/jpeg",
        }),
      });

      const data = await response.json();
      if (data.ingredients && data.ingredients.length > 0) {
        onIngredientsDetected(data.ingredients, selectedImageBase64);
        setSuccessMsg(`Identified ${data.ingredients.length} ingredients successfully!`);
      } else {
        setErrorMsg("No ingredients clearly identified. Using default pantry dataset.");
        onLoadSampleData();
      }
    } catch (err: any) {
      console.error("Gemini Vision API Call failed:", err);
      setErrorMsg("Error connecting to Gemini Vision API. Loaded sample ingredients.");
      onLoadSampleData();
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          📷 Image Input & AI Vision Scanner
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Upload a refrigerator photo or use your device camera. Gemini Vision AI detects produce, dairy, and proteins automatically.
        </p>
      </div>

      <KPICards ingredients={ingredients} recipes={recipes} />

      {/* Main Tabs */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 gap-2">
          <button
            id="tab-upload"
            onClick={() => {
              setActiveTab("upload");
              stopCamera();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "upload"
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Upload Photo</span>
          </button>
          <button
            id="tab-camera"
            onClick={() => {
              setActiveTab("camera");
              startCamera();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "camera"
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Camera className="w-4 h-4 text-sky-400" />
            <span>Live Camera</span>
          </button>
          <button
            id="tab-presets"
            onClick={() => {
              setActiveTab("presets");
              stopCamera();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "presets"
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Demo Fridge Presets</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* TAB 1: File Upload */}
          {activeTab === "upload" && (
            <div className="space-y-4">
              <label
                htmlFor="fridge-file-input"
                className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-950/50 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all group text-center"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  Choose a refrigerator or pantry photo
                </h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Drag and drop or browse from your computer. Supports{" "}
                  <span className="text-emerald-400 font-semibold">JPG, JPEG, PNG, WEBP</span> (up to 15MB).
                </p>
                <input
                  id="fridge-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* TAB 2: Live Camera */}
          {activeTab === "camera" && (
            <div className="space-y-4">
              <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 aspect-video max-h-[380px] flex items-center justify-center mx-auto">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${!isCameraActive ? "hidden" : ""}`}
                />
                <canvas ref={canvasRef} className="hidden" />

                {!isCameraActive && !cameraError && (
                  <div className="text-center p-6 text-slate-400">
                    <Camera className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                    <p className="text-sm font-medium">Camera is initializing or stopped</p>
                    <button
                      onClick={startCamera}
                      className="mt-3 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg"
                    >
                      Start Camera
                    </button>
                  </div>
                )}

                {cameraError && (
                  <div className="text-center p-6 text-red-400 max-w-md">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-400" />
                    <p className="text-xs leading-relaxed">{cameraError}</p>
                    <button
                      onClick={startCamera}
                      className="mt-3 px-3 py-1.5 bg-slate-800 text-slate-200 text-xs rounded-lg hover:bg-slate-700"
                    >
                      Retry Permissions
                    </button>
                  </div>
                )}
              </div>

              {isCameraActive && (
                <div className="flex justify-center gap-3">
                  <button
                    id="btn-capture-photo"
                    onClick={capturePhoto}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Take Snapshot</span>
                  </button>
                  <button
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-sm"
                  >
                    <StopCircle className="w-4 h-4 text-red-400" />
                    <span>Stop Camera</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Presets */}
          {activeTab === "presets" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400 mb-2">
                Click any preset fridge photo below to load and run AI Vision recognition immediately:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {samplePresets.map((preset, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectPreset(preset.url)}
                    className="group relative rounded-xl overflow-hidden border border-slate-800 hover:border-emerald-500/60 cursor-pointer bg-slate-950 transition-all"
                  >
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={preset.url}
                        alt={preset.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3">
                      <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                        {preset.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                        {preset.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Image Preview & Gemini Analysis Trigger */}
          {selectedImageBase64 && (
            <div className="mt-6 pt-6 border-t border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4">
                  <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 aspect-video max-h-48">
                    <img
                      src={selectedImageBase64}
                      alt="Selected Fridge"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-semibold text-emerald-400 border border-slate-800">
                      Ready for AI
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>Ready to Detect Ingredients</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Gemini 3.7 Flash multimodal vision will inspect visible produce, dairy, proteins, and condiments.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-red-950/30 border border-red-800/40 rounded-lg text-xs text-red-300 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div className="p-3 bg-emerald-950/30 border border-emerald-800/40 rounded-lg text-xs text-emerald-300 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        {successMsg}
                      </span>
                      <button
                        onClick={() => onNavigate("ingredients")}
                        className="text-xs font-bold text-emerald-400 underline ml-2"
                      >
                        View DataFrame →
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      id="btn-run-gemini-vision"
                      onClick={runGeminiDetection}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 transition-all text-sm cursor-pointer"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Gemini Vision Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Detect Ingredients with Gemini Vision</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setSelectedImageBase64(null)}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs"
                    >
                      Clear Image
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
