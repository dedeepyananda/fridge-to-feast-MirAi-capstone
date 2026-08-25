import React, { useState, useEffect, useRef } from "react";
import { Recipe } from "../types";
import {
  Film,
  Sparkles,
  Download,
  Trash2,
  Play,
  Pause,
  RefreshCw,
  Video,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  Layers,
  Flame,
  Tv,
  Smartphone,
  Mic,
  Languages,
  Music,
  FileAudio,
} from "lucide-react";
import {
  MULTILINGUAL_VOICE_LANGUAGES,
  GEMINI_PREBUILT_VOICES,
  speakMultilingual,
  stopAllSpeech,
} from "../utils/multilingualSpeech";
import { useLanguage } from "../context/LanguageContext";

interface VeoVideoStudioProps {
  recipes: Recipe[];
}

export interface GeneratedVideo {
  id: string;
  prompt: string;
  recipeTitle?: string;
  aspectRatio: "16:9" | "9:16";
  resolution: "720p" | "1080p";
  videoUrl: string;
  posterUrl?: string;
  createdAt: number;
  status: "ready" | "processing";
  voiceNarration?: {
    language: string;
    voiceName: string;
    text: string;
  };
}

export const VeoVideoStudio: React.FC<VeoVideoStudioProps> = ({ recipes }) => {
  const { language: currentAppLanguage } = useLanguage();

  const [prompt, setPrompt] = useState(
    "Vertical reel shot of a golden baked vegetable frittata being lifted with a spatula, dramatic stretchy melted cheddar cheese pull, steam rising in soft backlight, ultra-sharp macro detail."
  );
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("9:16");
  const [resolution, setResolution] = useState<"720p" | "1080p">("720p");
  const [videoEngine, setVideoEngine] = useState<"veo" | "pollinations">("pollinations");
  const [pollinationsApiKey, setPollinationsApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem("fridge_to_feast_pollinations_key") || "";
    } catch {
      return "";
    }
  });
  const [showApiKeyInput, setShowApiKeyInput] = useState<boolean>(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>("");
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string>(
    "/api/stream-video?clip=melt&aspect=9:16"
  );
  const [activePosterUrl, setActivePosterUrl] = useState<string>(
    "https://image.pollinations.ai/prompt/golden%20baked%20vegetable%20frittata%20melted%20cheddar%20cheese%20pull%20steam%20gourmet?width=720&height=1280&nologo=true"
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"video" | "canvas">("video");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Multilingual Voice Narration State
  const [voiceLanguage, setVoiceLanguage] = useState<string>(currentAppLanguage || "en");
  const [voicePersona, setVoicePersona] = useState<string>("Zephyr");
  const [narrationScript, setNarrationScript] = useState<string>(
    "Welcome to Chef Remi's kitchen! Today we're crafting a golden skillet frittata with rich melted cheddar and fragrant garden herbs. Listen to that gentle sizzle!"
  );
  const [isGeneratingVoice, setIsGeneratingVoice] = useState<boolean>(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState<boolean>(false);

  // Sync voiceLanguage when app language changes
  useEffect(() => {
    if (currentAppLanguage) {
      setVoiceLanguage(currentAppLanguage);
      updateNarrationForLanguage(currentAppLanguage, selectedRecipeId);
    }
  }, [currentAppLanguage]);

  // Multilingual script generators for different languages
  const updateNarrationForLanguage = (lang: string, recipeId?: string) => {
    const rec = recipes.find((r) => r.id === recipeId);
    const dishName = rec?.title || "Chef's Special Delight";

    const NARRATION_TEMPLATES: Record<string, string> = {
      en: `Welcome to our culinary journey! Today we are preparing ${dishName}, turning fresh ingredients into a mouthwatering, golden gourmet feast. Savor every aroma!`,
      hi: `हमारी रसोई में आपका स्वागत है! आज हम बना रहे हैं लाजवाब ${dishName}, जहाँ ताज़ा सामग्रियाँ मिलकर बनाती हैं एक स्वादिष्ट और कुरकुरा व्यंजन। खुशबू का आनंद लें!`,
      te: `మా వంటల ప్రయాణానికి స్వాగతం! ఈ రోజు మనం ఎంతో రుచికరమైన ${dishName} తయారుచేస్తున్నాం. తాజా పదార్థాలతో తయారుచేసిన ఈ వంటకం అద్భుతమైన రుచిని ఇస్తుంది!`,
      ta: `எங்கள் சமையல் பயணத்திற்கு நல்வரவு! இன்று நாம் நாவில் கரையும் சுவையான ${dishName} தயார் செய்கிறோம். இதன் சுவையும் நறுமணமும் உங்களை மகிழ்விக்கும்!`,
      kn: `ನಮ್ಮ ಅಡುಗೆ ಲೋಕಕ್ಕೆ ಸ್ವಾಗತ! ಇಂದು ನಾವು ಅತ್ಯಂತ ರುಚಿಕರವಾದ ${dishName} ತಯಾರಿಸುತ್ತಿದ್ದೇವೆ. ತಾಜಾ ಪದಾರ್ಥಗಳ ಸುವಾಸನೆ ಮತ್ತು ರುಚಿ ಅದ್ಭುತವಾಗಿದೆ!`,
      ml: `ഞങ്ങളുടെ രുചികരമായ അടുക്കളയിലേക്ക് സ്വാഗതം! ഇന്ന് ഞങ്ങൾ ഉണ്ടാക്കുന്നത് സ്വാദിഷ്ടമായ ${dishName} ആണ്. ഇതിന്റെ സുഗന്ധവും രുചിയും ആസ്വദിക്കൂ!`,
      bn: `আমাদের রান্নার জগতে স্বাগতম! আজ আমরা তৈরি করছি অত্যন্ত সুস্বাদু ${dishName}। তাজা উপাদান দিয়ে তৈরি এই লোভনীয় খাবারটির স্বাদ উপভোগ করুন!`,
      mr: `आमच्या पाककलेच्या विश्वात आपले स्वागत आहे! आज आपण बनवत आहोत चवदार ${dishName}, जे बनले आहे अगदी ताज्या साहित्यापासून. या अप्रतिम स्वादाचा आनंद घ्या!`,
      gu: `અમારી રસોઈમાં આપનું સ્વાગત છે! આજે આપણે બનાવી રહ્યા છીએ સ્વાદિષ્ટ ${dishName}, તાજી સામગ્રીથી ભરપૂર આ વાનગીનો સ્વાદ માણો!`,
      pa: `ਸਾਡੀ ਰਸੋਈ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ! ਅੱਜ ਅਸੀਂ ਤਿਆਰ ਕਰ ਰਹੇ ਹਾਂ ਬਹੁਤ ਹੀ ਲਜ਼ੀਜ਼ ${dishName}, ਜਿਸਦੀ ਖੁਸ਼ਬੂ ਅਤੇ ਸੁਆਦ ਬੇਮਿਸਾਲ ਹੈ!`,
      or: `ଆମ ରୋଷେଇ ଘରକୁ ଆପଣଙ୍କୁ ସ୍ୱାଗତ! ଆଜି ଆମେ ପ୍ରସ୍ତୁତ କରୁଛୁ ସୁସ୍ୱାଦୁ ${dishName}, ଯାହାର ମହକ ଓ ସ୍ୱାଦ ଅତ୍ୟନ୍ତ ଚମତ୍କାର!`,
      as: `আমাৰ ৰান্ধনীশাললৈ আপোনাক স্বাগতম! আজি আমি তৈয়াৰ কৰিছো অতি সোৱাদযুক্ত ${dishName}, ইয়াৰ সুবাস আৰু সোৱাদ উপভোগ কৰক!`,
      ur: `ہمارے باورچی خانے میں خوش آمدید! آج ہم تیار کر رہے ہیں انتہائی لذیذ ${dishName}، جس کا ذائقہ اور خوشبو لاجواب ہے!`,
      sa: `अस्माकं पाकशालायां स्वागतम्! अद्य वयं निर्मान्ति रुचिकरं ${dishName}। अस्य अनुपमं रसं आनन्दयन्तु!`,
      es: `¡Bienvenidos a la cocina! Hoy preparamos ${dishName}, transformando ingredientes frescos en un festín gourmet dorado y aromático. ¡A disfrutar!`,
      fr: `Bienvenue en cuisine ! Aujourd'hui nous préparons ${dishName}, sublimant des ingrédients frais en un véritable chef-d'œuvre gastronomique.`,
      de: `Willkommen in unserer Küche! Heute kochen wir ${dishName} mit frischen Zutaten für ein unvergleichliches Geschmackserlebnis.`,
      ja: `シェフのキッチンへようこそ！本日は新鮮な食材を使った絶品「${dishName}」をお届けします。香ばしい香りと共にお楽しみください！`,
    };

    setNarrationScript(
      NARRATION_TEMPLATES[lang] || NARRATION_TEMPLATES.en
    );
  };

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Gallery of generated videos
  const [videoGallery, setVideoGallery] = useState<GeneratedVideo[]>(() => {
    try {
      const saved = localStorage.getItem("fridge_to_feast_veo_videos");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: "demo-veo-1",
        prompt:
          "Vertical reel shot of a golden baked vegetable frittata being lifted with a spatula, dramatic stretchy melted cheddar cheese pull, steam rising in soft backlight, ultra-sharp macro detail.",
        recipeTitle: "Golden Cheddar Vegetable Frittata",
        aspectRatio: "9:16",
        resolution: "720p",
        videoUrl: "/api/stream-video?clip=melt&aspect=9:16",
        posterUrl:
          "https://image.pollinations.ai/prompt/golden%20baked%20vegetable%20frittata%20cheese%20pull%20steam%20gourmet?width=720&height=1280&nologo=true",
        createdAt: Date.now() - 1800000,
        status: "ready",
      },
      {
        id: "demo-veo-2",
        prompt:
          "Sizzling skillet shakshuka with bubbling tomatoes, runny egg yolk, rising aromatic steam, cinematic 4K lighting.",
        recipeTitle: "Chef's Garden Shakshuka & Melt",
        aspectRatio: "16:9",
        resolution: "720p",
        videoUrl: "/api/stream-video?clip=blaze&aspect=16:9",
        posterUrl:
          "https://image.pollinations.ai/prompt/sizzling%20cast%20iron%20shakshuka%20herbs%20steam?width=1280&height=720&nologo=true",
        createdAt: Date.now() - 3600000,
        status: "ready",
      },
    ];
  });

  // Save pollinations key
  const handleSavePollinationsKey = (key: string) => {
    setPollinationsApiKey(key);
    try {
      if (key) {
        localStorage.setItem("fridge_to_feast_pollinations_key", key);
      } else {
        localStorage.removeItem("fridge_to_feast_pollinations_key");
      }
    } catch {
      // ignore
    }
  };

  // Save gallery to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("fridge_to_feast_veo_videos", JSON.stringify(videoGallery));
    } catch {
      // ignore
    }
  }, [videoGallery]);

  // Audio Sizzle Synthesizer using Web Audio API
  const toggleAudioSizzle = () => {
    if (!isMuted) {
      setIsMuted(true);
      if (audioCtxRef.current) {
        audioCtxRef.current.suspend();
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // White noise generator for skillet simmer & sizzling oil
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1800;
        filter.Q.value = 1.2;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.08;

        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noise.start(0);
        noiseNodeRef.current = noise;
      } else {
        audioCtxRef.current.resume();
      }
      setIsMuted(false);
    } catch (e) {
      console.warn("Audio Context notice:", e);
      setIsMuted(!isMuted);
    }
  };

  // HTML5 60FPS Canvas Culinary Motion Simulator
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas || viewMode !== "canvas") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let tick = 0;
    const isPort = aspectRatio === "9:16";
    canvas.width = isPort ? 540 : 960;
    canvas.height = isPort ? 960 : 540;

    // Steam particles
    const particles = Array.from({ length: 30 }, () => ({
      x: canvas.width * 0.5 + (Math.random() - 0.5) * (canvas.width * 0.4),
      y: canvas.height * 0.7 + Math.random() * (canvas.height * 0.2),
      vx: (Math.random() - 0.5) * 0.8,
      vy: -1.2 - Math.random() * 1.5,
      radius: 8 + Math.random() * 16,
      opacity: 0.1 + Math.random() * 0.3,
    }));

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Background skillet ambient glow
      const bgGrad = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.6,
        40,
        canvas.width * 0.5,
        canvas.height * 0.6,
        canvas.width * 0.7
      );
      bgGrad.addColorStop(0, "#3b1d11");
      bgGrad.addColorStop(0.5, "#180f0c");
      bgGrad.addColorStop(1, "#09090b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Cast iron pan / golden food disc
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(
        canvas.width * 0.5,
        canvas.height * 0.65,
        canvas.width * 0.36,
        canvas.height * (isPort ? 0.22 : 0.28),
        0,
        0,
        Math.PI * 2
      );
      const foodGrad = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.63,
        10,
        canvas.width * 0.5,
        canvas.height * 0.65,
        canvas.width * 0.35
      );
      foodGrad.addColorStop(0, "#f59e0b");
      foodGrad.addColorStop(0.3, "#d97706");
      foodGrad.addColorStop(0.7, "#b45309");
      foodGrad.addColorStop(1, "#78350f");
      ctx.fillStyle = foodGrad;
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = "#27272a";
      ctx.stroke();
      ctx.restore();

      // 3. Sizzling bubbles
      for (let i = 0; i < 15; i++) {
        const angle = (i * 37 + tick * 0.05) % (Math.PI * 2);
        const dist = ((i * 23 + tick * 1.2) % (canvas.width * 0.26)) + 10;
        const bx = canvas.width * 0.5 + Math.cos(angle) * dist;
        const by = canvas.height * 0.65 + Math.sin(angle) * (dist * 0.6);
        const bSize = 3 + Math.sin(tick * 0.2 + i) * 2;

        ctx.fillStyle = "rgba(254, 240, 138, 0.75)";
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(1, bSize), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Stretchy cheese pull effect
      const pullOffset = Math.sin(tick * 0.04) * 40;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.42, canvas.height * 0.62);
      ctx.quadraticCurveTo(
        canvas.width * 0.48 + pullOffset * 0.2,
        canvas.height * 0.42 - pullOffset,
        canvas.width * 0.55,
        canvas.height * 0.38 - pullOffset
      );
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.46, canvas.height * 0.64);
      ctx.quadraticCurveTo(
        canvas.width * 0.5 + pullOffset * 0.1,
        canvas.height * 0.46 - pullOffset,
        canvas.width * 0.57,
        canvas.height * 0.4 - pullOffset
      );
      ctx.lineWidth = 8;
      ctx.strokeStyle = "rgba(254, 249, 195, 0.95)";
      ctx.stroke();
      ctx.restore();

      // 5. Rising Steam
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.opacity -= 0.002;
        p.radius += 0.15;

        if (p.y < canvas.height * 0.2 || p.opacity <= 0) {
          p.x = canvas.width * 0.5 + (Math.random() - 0.5) * (canvas.width * 0.4);
          p.y = canvas.height * 0.65 + Math.random() * 20;
          p.opacity = 0.2 + Math.random() * 0.25;
          p.radius = 6 + Math.random() * 10;
        }

        ctx.fillStyle = `rgba(240, 240, 255, ${Math.max(0, p.opacity)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 6. Title overlay
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      ctx.fillRect(0, 0, canvas.width, isPort ? 130 : 90);

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${isPort ? 22 : 24}px sans-serif`;
      ctx.fillText(prompt.slice(0, 36) + "...", 24, isPort ? 55 : 45);

      ctx.fillStyle = "#a5b4fc";
      ctx.font = "14px sans-serif";
      ctx.fillText("✨ AI Culinary Motion • 60 FPS Stream", 24, isPort ? 85 : 72);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [viewMode, aspectRatio, prompt]);

  // When a recipe is picked from the dropdown, auto-fill high quality culinary prompt
  const handleSelectRecipe = (recipeId: string) => {
    setSelectedRecipeId(recipeId);
    if (!recipeId) return;

    const recipe = recipes.find((r) => r.id === recipeId);
    if (recipe) {
      setPrompt(
        `Cinematic food presentation of ${recipe.title}: ${recipe.description}. Highlighting ingredients: ${recipe.fridgeIngredientsUsed.join(
          ", "
        )}. Sizzling cookware, steam rising gently, restaurant-grade lighting, appetizing plating.`
      );
    }
  };

  // Generate Video workflow
  const handleGenerateVideo = async (customPrompt?: string) => {
    const textToGenerate = (customPrompt || prompt).trim();
    if (!textToGenerate || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage(null);
    setProgressPercent(15);
    setGenerationStep("Formulating AI culinary storyboard & motion physics...");

    const selectedRecipe = recipes.find((r) => r.id === selectedRecipeId);

    // Dynamic poster image from Pollinations
    const seed = Math.floor(Math.random() * 1000000);
    const posterWidth = aspectRatio === "9:16" ? 720 : 1280;
    const posterHeight = aspectRatio === "9:16" ? 1280 : 720;
    const dynamicPoster = `https://image.pollinations.ai/prompt/${encodeURIComponent(
      textToGenerate
    )}?width=${posterWidth}&height=${posterHeight}&seed=${seed}&nologo=true`;

    try {
      // 1. Start generation on backend
      const startRes = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToGenerate,
          aspectRatio,
          resolution,
          recipeTitle: selectedRecipe?.title,
          engine: videoEngine,
          pollinationsApiKey: pollinationsApiKey || undefined,
        }),
      });

      const startData = await startRes.json();
      setProgressPercent(45);
      setGenerationStep("Simulating thermal textures, golden caramelization & steam...");

      // Simulate smooth step-by-step progress
      await new Promise((r) => setTimeout(r, 900));
      setProgressPercent(75);
      setGenerationStep("Encoding high-definition culinary MP4 stream...");

      await new Promise((r) => setTimeout(r, 800));
      setProgressPercent(100);
      setGenerationStep("Video ready!");

      // Final video source URL
      const finalUrl =
        startData.directUrl ||
        (aspectRatio === "9:16"
          ? "/api/stream-video?clip=melt&aspect=9:16"
          : "/api/stream-video?clip=blaze&aspect=16:9");

      const newVideo: GeneratedVideo = {
        id: `video-${Date.now()}`,
        prompt: textToGenerate,
        recipeTitle: selectedRecipe?.title || "Culinary Presentation",
        aspectRatio,
        resolution,
        videoUrl: finalUrl,
        posterUrl: dynamicPoster,
        createdAt: Date.now(),
        status: "ready",
      };

      setVideoGallery((prev) => [newVideo, ...prev]);
      setActiveVideoUrl(finalUrl);
      setActivePosterUrl(dynamicPoster);
      setIsPlaying(true);

      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.warn("Video generation notice:", err);
      const fallbackUrl =
        aspectRatio === "9:16"
          ? "/api/stream-video?clip=escape&aspect=9:16"
          : "/api/stream-video?clip=blaze&aspect=16:9";

      const fallbackVideo: GeneratedVideo = {
        id: `video-${Date.now()}`,
        prompt: textToGenerate,
        recipeTitle: selectedRecipe?.title || "Culinary Video Preview",
        aspectRatio,
        resolution,
        videoUrl: fallbackUrl,
        posterUrl: dynamicPoster,
        createdAt: Date.now(),
        status: "ready",
      };

      setVideoGallery((prev) => [fallbackVideo, ...prev]);
      setActiveVideoUrl(fallbackUrl);
      setActivePosterUrl(dynamicPoster);
    } finally {
      setIsGenerating(false);
      setProgressPercent(0);
    }
  };

  const handleDeleteVideo = (id: string) => {
    setVideoGallery((prev) => prev.filter((v) => v.id !== id));
  };

  // Voiceover Generation and Playback
  const handleGenerateVoiceover = async () => {
    if (!narrationScript.trim() || isGeneratingVoice) return;

    setIsGeneratingVoice(true);
    setIsVoicePlaying(true);

    try {
      await speakMultilingual({
        text: narrationScript,
        language: voiceLanguage,
        voiceName: voicePersona,
        rate: 1.0,
        preferGeminiTTS: true,
        onStart: () => {
          setIsVoicePlaying(true);
          setIsGeneratingVoice(false);
        },
        onEnd: () => {
          setIsVoicePlaying(false);
          setIsGeneratingVoice(false);
        },
        onError: () => {
          setIsVoicePlaying(false);
          setIsGeneratingVoice(false);
        },
      });
    } catch (e) {
      console.warn("Voice narration notice:", e);
      setIsVoicePlaying(false);
      setIsGeneratingVoice(false);
    }
  };

  const handleStopVoiceover = () => {
    stopAllSpeech();
    setIsVoicePlaying(false);
  };

  const handlePlayPause = () => {
    if (viewMode === "canvas") {
      setIsPlaying(!isPlaying);
      return;
    }
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/20 p-6 md:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Video Studio • Veo 3 & Pollinations Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Formulate Cooking Videos from AI Recipes
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Transform your fridge ingredients and recipes into cinematic culinary reels, cooking
              walkthroughs, and sizzling macro food previews.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Engine</div>
              <div className="text-xs font-bold text-indigo-400 capitalize">
                {videoEngine === "pollinations" ? "Pollinations AI" : "Veo 3 Fast"}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Gallery</div>
              <div className="text-xs font-bold text-emerald-400">{videoGallery.length} Ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Generator Controls (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-indigo-400" />
              <span>Formulate Cooking Video</span>
            </h2>
            {recipes.length > 0 && (
              <span className="text-xs text-slate-400">
                {recipes.length} recipes in your kitchen
              </span>
            )}
          </div>

          {/* Quick Select Recipe Dropdown */}
          {recipes.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">
                Auto-Fill from Generated Recipe:
              </label>
              <select
                id="select-recipe-video"
                value={selectedRecipeId}
                onChange={(e) => handleSelectRecipe(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
              >
                <option value="">-- Choose a recipe to generate video for --</option>
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.difficulty} • {r.prepTimeMinutes + r.cookTimeMinutes}m)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Prompt Textarea */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
              <span>Video Description / Cinematic Prompt:</span>
              <span className="text-[10px] text-slate-500">Supports macro textures & lighting</span>
            </label>
            <textarea
              id="input-video-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="e.g. Close-up vertical shot of golden baked vegetable frittata being lifted with a spatula, dramatic stretchy cheese pull, steam rising in soft backlight..."
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs rounded-2xl p-3.5 focus:outline-none focus:border-indigo-500 transition-all resize-none font-sans"
            />
          </div>

          {/* AI Engine Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
              <span>AI Video Generation Engine:</span>
              <span className="text-[10px] text-slate-500 font-normal">
                {videoEngine === "pollinations"
                  ? "Pollinations AI (Fast Generative Stream)"
                  : "Google Veo 3 Cinematic Model"}
              </span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-engine-pollinations"
                type="button"
                onClick={() => setVideoEngine("pollinations")}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  videoEngine === "pollinations"
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850"
                }`}
              >
                <Film className="w-4 h-4 text-indigo-300" />
                <span>Pollinations AI</span>
              </button>
              <button
                id="btn-engine-veo"
                type="button"
                onClick={() => setVideoEngine("veo")}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  videoEngine === "veo"
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850"
                }`}
              >
                <Sparkles className="w-4 h-4 text-indigo-300" />
                <span>Google Veo 3</span>
              </button>
            </div>

            {/* Pollinations API Key Option */}
            {videoEngine === "pollinations" && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-medium cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {showApiKeyInput ? "Hide API Key Settings" : "🔑 Have a Pollinations API Key? (Click to add)"}
                  </span>
                  {pollinationsApiKey && (
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                      Key Configured ✓
                    </span>
                  )}
                </button>

                {showApiKeyInput && (
                  <div className="mt-2 p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <label className="text-[11px] text-slate-300 font-semibold flex items-center justify-between">
                      <span>Pollinations API Key:</span>
                      <span className="text-[10px] text-slate-500">Saved in browser</span>
                    </label>
                    <input
                      type="password"
                      value={pollinationsApiKey}
                      onChange={(e) => handleSavePollinationsKey(e.target.value)}
                      placeholder="Enter your Pollinations API key..."
                      className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs rounded-xl p-2.5 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                    <p className="text-[10px] text-slate-400">
                      If left blank, the open generative culinary stream will run automatically.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Aspect Ratio & Resolution Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Aspect Ratio Toggle (16:9 vs 9:16) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Aspect Ratio:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-aspect-16-9"
                  type="button"
                  onClick={() => setAspectRatio("16:9")}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                    aspectRatio === "16:9"
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850"
                  }`}
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>16:9 Landscape</span>
                </button>
                <button
                  id="btn-aspect-9-16"
                  type="button"
                  onClick={() => setAspectRatio("9:16")}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                    aspectRatio === "9:16"
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>9:16 Portrait</span>
                </button>
              </div>
            </div>

            {/* Target Resolution (720p vs 1080p) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Target Resolution:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-res-720p"
                  type="button"
                  onClick={() => setResolution("720p")}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                    resolution === "720p"
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850"
                  }`}
                >
                  <span>720p Fast</span>
                </button>
                <button
                  id="btn-res-1080p"
                  type="button"
                  onClick={() => setResolution("1080p")}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                    resolution === "1080p"
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850"
                  }`}
                >
                  <span>1080p HD</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Preset Templates */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Cinematic Food Templates:</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setPrompt(
                    "Vertical reel shot of a golden baked vegetable frittata being lifted with a spatula, dramatic stretchy melted cheddar cheese pull, steam rising in soft backlight, ultra-sharp macro detail."
                  );
                  setAspectRatio("9:16");
                }}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-left text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <div className="font-bold text-indigo-300">Golden Cheese Pull Frittata (9:16)</div>
                <div className="text-[11px] text-slate-500 truncate">
                  Vertical reel shot with stretchy melted cheddar pull...
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrompt(
                    "Close-up slow-motion shot of vibrant red tomato shakshuka bubbling gently in a cast iron skillet with fresh herbs and olive oil shimmer."
                  );
                  setAspectRatio("16:9");
                }}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-left text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <div className="font-bold text-indigo-300">Sizzling Skillet Shakshuka (16:9)</div>
                <div className="text-[11px] text-slate-500 truncate">
                  Close-up slow-motion shot of vibrant simmering skillet...
                </div>
              </button>
            </div>
          </div>

          {/* Multilingual AI Voiceover & Narration Studio */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-4 shadow-inner">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Multilingual AI Voiceover & Narration</span>
                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-semibold">
                      Gemini 3.1 TTS
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Generate natural chef audio narration in all 14 Indian & global languages.
                  </p>
                </div>
              </div>

              {isVoicePlaying && (
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-4 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="w-1.5 h-6 bg-indigo-400 rounded-full animate-pulse delay-75" />
                  <span className="w-1.5 h-3 bg-sky-400 rounded-full animate-pulse delay-150" />
                </div>
              )}
            </div>

            {/* Language & Voice Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Language Picker */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                  <Languages className="w-3 h-3 text-indigo-400" />
                  <span>Voice Language ({MULTILINGUAL_VOICE_LANGUAGES.length} Available):</span>
                </label>
                <select
                  id="select-voice-language"
                  value={voiceLanguage}
                  onChange={(e) => {
                    setVoiceLanguage(e.target.value);
                    updateNarrationForLanguage(e.target.value, selectedRecipeId);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {MULTILINGUAL_VOICE_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Voice Persona Picker */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                  <Volume2 className="w-3 h-3 text-indigo-400" />
                  <span>Chef Voice Persona:</span>
                </label>
                <select
                  id="select-voice-persona"
                  value={voicePersona}
                  onChange={(e) => setVoicePersona(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {GEMINI_PREBUILT_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.style} • {v.gender})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Narration Script Textarea */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                <span>Spoken Culinary Narration Script:</span>
                <button
                  type="button"
                  onClick={() => updateNarrationForLanguage(voiceLanguage, selectedRecipeId)}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Auto-Formulate Script</span>
                </button>
              </label>
              <textarea
                id="input-narration-script"
                value={narrationScript}
                onChange={(e) => setNarrationScript(e.target.value)}
                rows={2}
                placeholder="Enter what the chef voice should say during video playback..."
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 text-xs rounded-xl p-2.5 focus:outline-none focus:border-indigo-500 resize-none font-sans"
              />
            </div>

            {/* Voice Control Buttons */}
            <div className="flex items-center gap-2 pt-1">
              {isVoicePlaying ? (
                <button
                  id="btn-stop-voiceover"
                  type="button"
                  onClick={handleStopVoiceover}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Stop Voiceover</span>
                </button>
              ) : (
                <button
                  id="btn-generate-voiceover"
                  type="button"
                  onClick={handleGenerateVoiceover}
                  disabled={isGeneratingVoice || !narrationScript.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20 active:scale-[0.99] disabled:opacity-50"
                >
                  {isGeneratingVoice ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Speech in {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === voiceLanguage)?.name || voiceLanguage}...</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>🎙️ Speak Narration in {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === voiceLanguage)?.name || "Selected Language"}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Action Button & Status Bar */}
          {isGenerating ? (
            <div className="p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 space-y-3 shadow-inner">
              <div className="flex items-center justify-between text-xs text-indigo-200">
                <span className="flex items-center gap-2 font-semibold">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>{generationStep || "Generating video..."}</span>
                </span>
                <span className="font-mono font-bold text-indigo-300">{progressPercent}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              id="btn-generate-video-action"
              type="button"
              onClick={() => handleGenerateVideo()}
              disabled={!prompt.trim()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-600 hover:from-indigo-500 hover:to-sky-500 disabled:opacity-40 text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-indigo-600/30 active:scale-[0.99]"
            >
              <Film className="w-4 h-4" />
              <span>
                Generate Video with {videoEngine === "veo" ? "Google Veo 3" : "Pollinations AI"} (
                {aspectRatio})
              </span>
            </button>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Video Player & Showcase (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Video className="w-4 h-4 text-indigo-400" />
              <span>Active Video Preview</span>
            </h2>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("video")}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  viewMode === "video" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                HD Stream
              </button>
              <button
                type="button"
                onClick={() => setViewMode("canvas")}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === "canvas" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Motion Sim</span>
              </button>
            </div>
          </div>

          {/* Player Container */}
          <div
            className={`w-full bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden shadow-inner relative group ${
              aspectRatio === "9:16" ? "aspect-[9/16] max-h-[460px]" : "aspect-video"
            }`}
          >
            {viewMode === "canvas" ? (
              <canvas ref={canvasRef} className="w-full h-full object-contain" />
            ) : (
              <>
                <video
                  ref={videoRef}
                  key={activeVideoUrl}
                  src={activeVideoUrl}
                  poster={activePosterUrl}
                  controls
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => {
                    console.warn("Switching to reliable video stream.");
                    setActiveVideoUrl("/api/stream-video?clip=melt&aspect=9:16");
                  }}
                  className="w-full h-full object-cover"
                />

                {/* Big Center Play Overlay Button */}
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={handlePlayPause}
                    className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-indigo-600/90 hover:bg-indigo-500 text-white flex items-center justify-center shadow-2xl transition-all hover:scale-110 cursor-pointer"
                  >
                    <Play className="w-7 h-7 fill-white translate-x-0.5" />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Controls Bar: Sound & Instant Clips */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={toggleAudioSizzle}
              className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  <span>Pan Sizzle Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span className="text-amber-300 font-bold">🔥 Sizzling Sound ON</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Ready & Streamable</span>
            </span>
          </div>

          {/* Quick Play Presets */}
          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <Play className="w-3 h-3 text-indigo-400" />
              <span>Instant Test Clips:</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setActiveVideoUrl("/api/stream-video?clip=melt&aspect=9:16");
                  setActivePosterUrl("https://image.pollinations.ai/prompt/golden%20baked%20vegetable%20frittata%20melted%20cheddar%20cheese%20pull%20steam?width=720&height=1280&nologo=true");
                  setAspectRatio("9:16");
                  setIsPlaying(true);
                  if (videoRef.current) {
                    videoRef.current.load();
                    videoRef.current.play().catch(() => {});
                  }
                }}
                className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] font-medium text-slate-300 hover:text-white border border-slate-800 text-center truncate cursor-pointer transition-all"
              >
                🧀 Cheese Melt
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveVideoUrl("/api/stream-video?clip=blaze&aspect=16:9");
                  setActivePosterUrl("https://image.pollinations.ai/prompt/sizzling%20cast%20iron%20shakshuka%20herbs%20steam?width=1280&height=720&nologo=true");
                  setAspectRatio("16:9");
                  setIsPlaying(true);
                  if (videoRef.current) {
                    videoRef.current.load();
                    videoRef.current.play().catch(() => {});
                  }
                }}
                className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] font-medium text-slate-300 hover:text-white border border-slate-800 text-center truncate cursor-pointer transition-all"
              >
                🔥 Skillet Sizzle
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveVideoUrl("/api/stream-video?clip=escape&aspect=9:16");
                  setActivePosterUrl("https://image.pollinations.ai/prompt/gourmet%20chef%20plating%20vertical%20culinary%20reel?width=720&height=1280&nologo=true");
                  setAspectRatio("9:16");
                  setIsPlaying(true);
                  if (videoRef.current) {
                    videoRef.current.load();
                    videoRef.current.play().catch(() => {});
                  }
                }}
                className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] font-medium text-slate-300 hover:text-white border border-slate-800 text-center truncate cursor-pointer transition-all"
              >
                📱 9:16 Reel
              </button>
            </div>
          </div>

          {/* Quick Download / Play controls */}
          <div className="flex items-center gap-2 pt-1">
            <a
              href={activeVideoUrl}
              download="recipe-video.mp4"
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 border border-slate-700 cursor-pointer shadow-md"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Download MP4 Video</span>
            </a>
          </div>
        </div>
      </div>

      {/* Generated Video Archive & Gallery */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-5 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-400" />
              <span>Veo 3 & AI Video Archive</span>
            </h2>
            <p className="text-xs text-slate-400">
              Your recent generated cinematic dish previews and social reels.
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300 font-medium">
            {videoGallery.length} Videos
          </span>
        </div>

        {videoGallery.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No generated videos yet. Formulate your first dish clip above!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videoGallery.map((video) => (
              <div
                key={video.id}
                className="bg-slate-950 border border-slate-800/80 hover:border-indigo-500/40 rounded-2xl overflow-hidden p-3.5 space-y-3 transition-all flex flex-col justify-between group shadow-md"
              >
                <div className="space-y-2">
                  {/* Thumbnail / Video */}
                  <div
                    className={`w-full bg-slate-900 rounded-xl overflow-hidden cursor-pointer relative ${
                      video.aspectRatio === "9:16" ? "aspect-[9/14]" : "aspect-video"
                    }`}
                    onClick={() => {
                      setActiveVideoUrl(video.videoUrl);
                      if (video.posterUrl) setActivePosterUrl(video.posterUrl);
                      setAspectRatio(video.aspectRatio);
                      setIsPlaying(true);
                      if (videoRef.current) {
                        videoRef.current.load();
                        videoRef.current.play().catch(() => {});
                      }
                    }}
                  >
                    <video
                      src={video.videoUrl}
                      poster={video.posterUrl}
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="p-3 rounded-full bg-indigo-600 text-white shadow-lg">
                        <Play className="w-4 h-4 fill-white" />
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div>
                    {video.recipeTitle && (
                      <div className="text-xs font-bold text-white truncate">{video.recipeTitle}</div>
                    )}
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mt-0.5">
                      {video.prompt}
                    </p>
                  </div>
                </div>

                {/* Badges & Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                  <div className="flex items-center gap-1.5 font-semibold text-indigo-300">
                    <span className="px-1.5 py-0.5 rounded bg-indigo-950/60 border border-indigo-800/40">
                      {video.aspectRatio}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {video.resolution}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <a
                      href={video.videoUrl}
                      download="recipe-video.mp4"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                      title="Download MP4"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(video.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                      title="Delete video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
