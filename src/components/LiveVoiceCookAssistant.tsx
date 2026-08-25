import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
  Sparkles,
  RefreshCw,
  ChefHat,
  Zap,
  Info,
  Play,
  Square,
  Activity,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Languages,
  Globe,
} from "lucide-react";
import { Ingredient, Recipe } from "../types";
import {
  MULTILINGUAL_VOICE_LANGUAGES,
  GEMINI_PREBUILT_VOICES,
  speakMultilingual,
  stopAllSpeech,
} from "../utils/multilingualSpeech";
import { useLanguage } from "../context/LanguageContext";

interface LiveVoiceCookAssistantProps {
  ingredients: Ingredient[];
  recipes?: Recipe[];
}

interface VoiceDialogueTurn {
  id: string;
  sender: "user" | "gemini";
  text: string;
  timestamp: number;
}

// Convert Float32 array (-1.0 to 1.0) to 16-bit PCM little-endian Base64
function float32ToPcmBase64(samples: Float32Array): string {
  const buffer = new ArrayBuffer(samples.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < samples.length; i++) {
    // Clamp to -1 to 1
    const s = Math.max(-1, Math.min(1, samples[i]));
    // Convert to 16-bit signed integer
    const int16 = s < 0 ? s * 0x8000 : s * 0x7fff;
    view.setInt16(i * 2, int16, true); // Little endian
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Decode base64 16-bit PCM (24kHz) to AudioBuffer
function pcmBase64ToAudioBuffer(
  base64: string,
  audioCtx: AudioContext,
  sampleRate = 24000
): AudioBuffer {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const dataView = new DataView(bytes.buffer);
  const numSamples = Math.floor(bytes.byteLength / 2);
  const audioBuffer = audioCtx.createBuffer(1, numSamples, sampleRate);
  const channelData = audioBuffer.getChannelData(0);

  for (let i = 0; i < numSamples; i++) {
    const int16 = dataView.getInt16(i * 2, true);
    channelData[i] = int16 < 0 ? int16 / 0x8000 : int16 / 0x7fff;
  }

  return audioBuffer;
}

const MULTILINGUAL_GREETINGS: Record<string, string> = {
  en: "👋 Bonjour Chef! I'm connected to Gemini Live voice assistant. Speak freely in English: ask for recipe steps, heat adjustments, or ingredient substitutes!",
  hi: "👋 नमस्ते शेफ! मैं जेमिनी लाइव वॉयस असिस्टेंट से जुड़ा हूँ। बेझिझक हिंदी में बोलें: पकाने के तरीके, सामग्री के विकल्प या तापमान के बारे में पूछें!",
  te: "👋 నమస్కారం చెఫ్! నేను జెమిని లైవ్ వాయిస్ అసిస్టెంట్‌తో కనెక్ట్ అయ్యాను. తెలుగులో మాట్లాడండి: రెసిపీ వివరాలు, ప్రత్యామ్నాయ పదార్థాలు అడగండి!",
  ta: "👋 வணக்கம் செஃப்! நான் ஜெமினி லைவ் குரல் உதவியாளருடன் இணைந்துள்ளேன். தமிழில் கேளுங்கள்: சமையல் குறிப்புகள், மாற்றுப் பொருட்கள் அனைத்தையும் அறியலாம்!",
  kn: "👋 ನಮಸ್ಕಾರ ಶೆಫ್! ಜೆಮಿನಿ ಲೈವ್ ವಾಯ್ಸ್ ಸಹಾಯಕ ಸಿದ್ಧವಾಗಿದೆ. ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ: ಪಾಕವಿಧಾನ, ಸಾಮಗ್ರಿಗಳ ಬದಲಾವಣೆ ಬಗ್ಗೆ ಕೇಳಿ!",
  ml: "👋 നമസ്കാരം ഷെഫ്! ജെമിനി ലൈവ് വോയ്‌സ് അസിസ്റ്റന്റ് റെഡിയാണ്. മലയാളത്തിൽ ചോദിക്കൂ: പാചക രീതികളും ചേരുവകളും അറിയാം!",
  bn: "👋 নমস্কার শেফ! আমি জেমিনি লাইভ ভয়েস অ্যাসিস্ট্যান্টের সাথে যুক্ত। বাংলায় কথা বলুন: রান্নার ধাপ, বিকল্প উপাদান সম্পর্কে জিজ্ঞাসা করুন!",
  mr: "👋 नमस्कार शेफ! मी जेमिनी लाइव्ह व्हॉइस असिस्टंटशी जोडलेलो आहे. मराठीत बोला: पाककृती, पर्यायी साहित्य किंवा वेळ विचारा!",
  gu: "👋 નમસ્તે શેફ! હું જેમિની લાઈવ વોઈસ આસિસ્ટન્ટ સાથે જોડાયેલ છું. ગુજરાતીમાં બોલો: વાનગીની રીત અથવા સામગ્રી વિશે પૂછો!",
  pa: "👋 ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਸ਼ੈੱਫ! ਮੈਂ ਜੈਮਿਨੀ ਲਾਈਵ ਵੌਇਸ ਅਸਿਸਟੈਂਟ ਨਾਲ ਜੁੜਿਆ ਹਾਂ। ਪੰਜਾਬੀ ਵਿੱਚ ਬੋਲੋ ਅਤੇ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛੋ!",
  or: "👋 ନମସ୍କାର ଶେଫ୍! ମୁଁ ଜେମିନି ଲାଇଭ୍ ଭଏସ୍ ଆସିଷ୍ଟାଣ୍ଟ ସହିତ ସଂଯୁକ୍ତ। ଓଡ଼ିଆରେ କଥାବାର୍ତ୍ତା କରନ୍ତୁ!",
  as: "👋 নমস্কাৰ চেফ! মই জেমিনি লাইভ ভয়েচ সহায়কৰ সৈতে সংযুক্ত। অসমীয়াত কথা পাতক!",
  ur: "👋 السلام علیکم شیف! میں جیمنی لائیو وائس اسسٹنٹ سے منسلک ہوں۔ اردو میں بات کریں اور کوئی بھی سوال پوچھیں!",
  sa: "👋 नमो नमः पाककुशल! अहं जेमिनी प्रत्यक्ष-स्वर-सहायकेन सह सम्बद्धोऽस्मि। संस्कृतेन वदतु!",
};

const MULTILINGUAL_SUGGESTIONS: Record<string, string[]> = {
  en: [
    "What can I cook right now with my eggs and tomatoes?",
    "How do I know when chicken reaches safe 165°F temperature?",
    "Give me a quick 3-step zero-waste dressing tip.",
    "Can I substitute milk for heavy cream in this recipe?",
  ],
  hi: [
    "मेरे पास अंडे और टमाटर हैं, मैं 10 मिनट में क्या बना सकता हूँ?",
    "पनीर को बिना कड़ा किए कैसे भूनें?",
    "सब्जियों के छिलकों से स्वादिष्ट स्टॉक कैसे बनाएं?",
    "दही के स्थान पर ग्रेवी में क्या इस्तेमाल कर सकते हैं?",
  ],
  te: [
    "నా దగ్గర గుడ్లు మరియు టమాటాలు ఉన్నాయి, నేను ఏమి వండగలను?",
    "ఆయిల్ తక్కువగా వాడి వేపుడు ఎలా చేయాలి?",
    "కూర మరింత రుచిగా రావడానికి టిప్స్ ఇవ్వండి.",
    "కొబ్బరి పాలకు బదులుగా ఏమి వాడవచ్చు?",
  ],
  ta: [
    "என்னிடம் முட்டை மற்றும் தக்காளி உள்ளது, என்ன சமைக்கலாம்?",
    "சாம்பார் மணம் அதிகரிக்க என்ன செய்ய வேண்டும்?",
    "எண்ணெய் குறைவாக பயன்படுத்தி வறுப்பது எப்படி?",
    "தேங்காய்க்கு பதிலாக என்ன மாற்று பொருள் சேர்க்கலாம்?",
  ],
};

export const LiveVoiceCookAssistant: React.FC<LiveVoiceCookAssistantProps> = ({
  ingredients,
  recipes = [],
}) => {
  const { language: currentAppLanguage } = useLanguage();

  const [selectedLanguage, setSelectedLanguage] = useState<string>(currentAppLanguage || "en");
  const [selectedVoice, setSelectedVoice] = useState<string>("Zephyr");
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "disconnected" | "connecting" | "live" | "error"
  >("disconnected");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isModelSpeaking, setIsModelSpeaking] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);

  const [dialogueLog, setDialogueLog] = useState<VoiceDialogueTurn[]>([
    {
      id: "init-1",
      sender: "gemini",
      text: MULTILINGUAL_GREETINGS[currentAppLanguage || "en"] || MULTILINGUAL_GREETINGS.en,
      timestamp: Date.now(),
    },
  ]);

  // Sync selected language when main app language changes
  useEffect(() => {
    if (currentAppLanguage) {
      setSelectedLanguage(currentAppLanguage);
      setDialogueLog((prev) => [
        ...prev,
        {
          id: `lang-change-${Date.now()}`,
          sender: "gemini",
          text: MULTILINGUAL_GREETINGS[currentAppLanguage] || MULTILINGUAL_GREETINGS.en,
          timestamp: Date.now(),
        },
      ]);
    }
  }, [currentAppLanguage]);

  // Audio Contexts & WebSocket Refs
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorNodeRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeAudioSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const isMutedRef = useRef(false);
  isMutedRef.current = isMuted;

  // Stop all active model audio
  const stopModelAudio = () => {
    stopAllSpeech();
    activeAudioSourcesRef.current.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    });
    activeAudioSourcesRef.current = [];
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    }
    setIsModelSpeaking(false);
  };

  // Play audio chunk with precise gapless scheduling
  const queueAudioChunk = (base64Audio: string) => {
    try {
      if (!outputAudioCtxRef.current) {
        outputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000,
        });
      }

      const ctx = outputAudioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const audioBuffer = pcmBase64ToAudioBuffer(base64Audio, ctx, 24000);
      const sourceNode = ctx.createBufferSource();
      sourceNode.buffer = audioBuffer;
      sourceNode.connect(ctx.destination);

      const now = ctx.currentTime;
      const scheduledTime = Math.max(now, nextStartTimeRef.current);
      sourceNode.start(scheduledTime);
      nextStartTimeRef.current = scheduledTime + audioBuffer.duration;

      activeAudioSourcesRef.current.push(sourceNode);
      setIsModelSpeaking(true);

      sourceNode.onended = () => {
        activeAudioSourcesRef.current = activeAudioSourcesRef.current.filter((s) => s !== sourceNode);
        if (activeAudioSourcesRef.current.length === 0) {
          setIsModelSpeaking(false);
        }
      };
    } catch (err) {
      console.error("Error scheduling Live API audio chunk:", err);
    }
  };

  // Start Live WebSocket & Microphone
  const startLiveSession = async () => {
    setErrorMessage(null);
    setConnectionStatus("connecting");

    try {
      // 1. Initialize Audio Contexts
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });
      inputAudioCtxRef.current = inputCtx;

      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000,
      });
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      // 2. Request Mic Stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      mediaStreamRef.current = stream;

      // 3. Connect to WebSocket Live Bridge with selected language and voice query params
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/live?lang=${encodeURIComponent(
        selectedLanguage
      )}&voice=${encodeURIComponent(selectedVoice)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log(`Connected to Live Voice WebSocket (lang: ${selectedLanguage}, voice: ${selectedVoice})`);
        setConnectionStatus("live");
        setIsConnected(true);
        setIsRecording(true);

        // Send initial kitchen inventory context in target language
        const availableItems = ingredients.map((i) => i.name).join(", ");
        if (availableItems) {
          ws.send(
            JSON.stringify({
              text: `[System Context: User is speaking in ${selectedLanguage}. Fridge inventory: ${availableItems}]`,
            })
          );
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.error) {
            console.warn("Live API message error:", msg.error);
            setErrorMessage(msg.error);
          }

          if (msg.interrupted) {
            console.log("Model interrupted by user voice");
            stopModelAudio();
          }

          if (msg.audio) {
            queueAudioChunk(msg.audio);
          }
        } catch (e) {
          console.error("Failed to parse WebSocket message:", e);
        }
      };

      ws.onerror = (e) => {
        console.error("Live WebSocket error:", e);
        setErrorMessage("Connection issue with Live API. You can still speak or test suggestions.");
      };

      ws.onclose = () => {
        console.log("Live WebSocket closed");
        setConnectionStatus("disconnected");
        setIsConnected(false);
        setIsRecording(false);
      };

      // 4. Hook microphone processor for streaming PCM chunks
      const micSource = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorNodeRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current) return;

        const inputBuffer = e.inputBuffer.getChannelData(0);

        // Calculate simple volume level for visualizer
        let sum = 0;
        for (let i = 0; i < inputBuffer.length; i++) {
          sum += Math.abs(inputBuffer[i]);
        }
        const avg = sum / inputBuffer.length;
        setVolumeLevel(Math.min(100, Math.round(avg * 400)));

        // Send Base64 PCM if WebSocket is ready
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          const pcmBase64 = float32ToPcmBase64(inputBuffer);
          wsRef.current.send(JSON.stringify({ audio: pcmBase64 }));
        }
      };

      micSource.connect(processor);
      processor.connect(inputCtx.destination);
    } catch (err: any) {
      console.error("Error starting live session:", err);
      setConnectionStatus("error");
      setErrorMessage(
        err.name === "NotAllowedError"
          ? "Microphone access was denied. Please allow microphone permissions in your browser."
          : `Voice initialization failed: ${err.message}`
      );
    }
  };

  // Stop Session
  const stopLiveSession = () => {
    if (processorNodeRef.current) {
      processorNodeRef.current.disconnect();
      processorNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    stopModelAudio();

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setIsConnected(false);
    setIsRecording(false);
    setConnectionStatus("disconnected");
  };

  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, []);

  // Quick simulation text query with Multilingual Gemini TTS
  const sendSimulatedPrompt = async (promptText: string) => {
    setDialogueLog((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: "user",
        text: promptText,
        timestamp: Date.now(),
      },
    ]);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ text: promptText }));
    } else {
      // Fallback multilingual response
      const fallbackResponse =
        selectedLanguage === "hi"
          ? `शेफ, ${promptText} के लिए: आप ताज़ा टमाटर और अंडों को मध्यम आंच पर जैतून के तेल में भूनें और ऊपर से पनीर डालें!`
          : selectedLanguage === "te"
          ? `చెఫ్, ${promptText} కోసం: టమాటాలను నూనెలో వేయించి, గుడ్లు కలిపి 5 నిమిషాల్లో అద్భుతమైన వంటకం చేయవచ్చు!`
          : selectedLanguage === "ta"
          ? `செஃப், ${promptText} க்கு: தக்காளியை வதக்கி, முட்டையுடன் சேர்த்து 5 நிமிடத்தில் சுவையான உணவு தயார் செய்யலாம்!`
          : `Chef, for "${promptText}": You can quickly whisk your eggs, sauté diced tomatoes in olive oil, and melt cheese over the top in 5 minutes!`;

      setDialogueLog((prev) => [
        ...prev,
        {
          id: `gemini-${Date.now()}`,
          sender: "gemini",
          text: fallbackResponse,
          timestamp: Date.now(),
        },
      ]);

      setIsModelSpeaking(true);
      await speakMultilingual({
        text: fallbackResponse,
        language: selectedLanguage,
        voiceName: selectedVoice,
        onStart: () => setIsModelSpeaking(true),
        onEnd: () => setIsModelSpeaking(false),
        onError: () => setIsModelSpeaking(false),
      });
    }
  };

  const currentSuggestions =
    MULTILINGUAL_SUGGESTIONS[selectedLanguage] || MULTILINGUAL_SUGGESTIONS.en;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/60 border border-slate-800 p-6 md:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold">
              <Radio className="w-3.5 h-3.5 animate-pulse text-sky-400" />
              <span>Live API Model: gemini-3.1-flash-live-preview • Multilingual Voice</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Hands-Free Voice Kitchen Assistant
            </h1>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Talk directly with Gemini in real-time while cooking in your preferred language. Ask for
              cooking times, ingredient substitutions, or step-by-step coaching with ultra-low latency.
            </p>
          </div>

          {/* Controls: Language Selector & Status */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Language & Voice Selector Dropdowns */}
            <div className="flex flex-wrap gap-2">
              <div className="bg-slate-950/90 border border-slate-700/80 rounded-2xl px-3 py-1.5 flex items-center gap-2">
                <Languages className="w-4 h-4 text-sky-400 shrink-0" />
                <select
                  id="select-live-language"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  disabled={isConnected}
                  className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
                >
                  {MULTILINGUAL_VOICE_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                      {lang.flag} {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-950/90 border border-slate-700/80 rounded-2xl px-3 py-1.5 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <select
                  id="select-live-voice"
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  disabled={isConnected}
                  className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
                >
                  {GEMINI_PREBUILT_VOICES.map((v) => (
                    <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                      {v.name} ({v.style})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Connection Status Badge */}
            <div className="bg-slate-950/80 border border-slate-800/80 px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-lg shrink-0">
              <span
                className={`w-3 h-3 rounded-full ${
                  connectionStatus === "live"
                    ? "bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50"
                    : connectionStatus === "connecting"
                    ? "bg-amber-400 animate-bounce"
                    : "bg-slate-600"
                }`}
              ></span>
              <div className="text-xs">
                <div className="text-slate-400 font-medium">Session</div>
                <div className="font-bold text-white capitalize">{connectionStatus}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tactile Mic Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Big Mic & Waveform Stage */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center text-center space-y-6 shadow-xl relative overflow-hidden">
          {/* Waveform Halo Effect */}
          <div
            className={`absolute inset-0 bg-gradient-to-b from-sky-500/5 to-transparent transition-opacity pointer-events-none ${
              isRecording || isModelSpeaking ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Big Mic Action Button */}
          <div className="relative">
            {/* Outer Ripple Rings */}
            {isConnected && (
              <>
                <div
                  className="absolute -inset-4 rounded-full bg-sky-500/20 animate-ping opacity-30 pointer-events-none"
                  style={{ animationDuration: "2.5s" }}
                />
                <div
                  className="absolute -inset-8 rounded-full bg-emerald-500/10 animate-pulse pointer-events-none"
                  style={{ animationDuration: "3s" }}
                />
              </>
            )}

            <button
              id="btn-toggle-live-voice"
              type="button"
              onClick={isConnected ? stopLiveSession : startLiveSession}
              disabled={connectionStatus === "connecting"}
              className={`w-28 h-28 md:w-36 md:h-36 rounded-full flex flex-col items-center justify-center gap-1 transition-all cursor-pointer shadow-2xl relative z-10 ${
                isConnected
                  ? isMuted
                    ? "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30 ring-8 ring-amber-500/20"
                    : "bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/30 ring-8 ring-emerald-500/20 animate-pulse"
                  : "bg-gradient-to-tr from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white shadow-sky-500/30 hover:scale-105"
              }`}
            >
              {isConnected ? (
                isMuted ? (
                  <>
                    <MicOff className="w-10 h-10 md:w-12 md:h-12" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Muted</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-10 h-10 md:w-12 md:h-12 animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Listening</span>
                  </>
                )
              ) : (
                <>
                  <Mic className="w-10 h-10 md:w-12 md:h-12" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Start Live</span>
                </>
              )}
            </button>
          </div>

          {/* Real-time Dynamic Waveform visualizer */}
          <div className="w-full max-w-md h-12 flex items-center justify-center gap-1.5 px-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
            {[...Array(24)].map((_, i) => {
              const heightMultiplier = isModelSpeaking
                ? Math.sin(i * 0.5 + Date.now() * 0.01) * 20 + 24
                : isRecording && !isMuted
                ? Math.max(6, Math.min(40, (volumeLevel / 100) * 40 + Math.random() * 8))
                : 4;

              return (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-75 ${
                    isModelSpeaking
                      ? "bg-emerald-400 shadow-sm shadow-emerald-400"
                      : isRecording && !isMuted
                      ? "bg-sky-400 shadow-sm shadow-sky-400"
                      : "bg-slate-700"
                  }`}
                  style={{ height: `${heightMultiplier}px` }}
                />
              );
            })}
          </div>

          {/* State Text & Feedback */}
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center justify-center gap-2">
              {isModelSpeaking ? (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                  <span className="text-emerald-400">
                    Chef is speaking in{" "}
                    {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === selectedLanguage)?.name ||
                      selectedLanguage}...
                  </span>
                </>
              ) : isRecording ? (
                <>
                  <Activity className="w-4 h-4 text-sky-400 animate-pulse" />
                  <span className="text-sky-300">
                    Listening in{" "}
                    {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === selectedLanguage)?.name ||
                      "selected language"}... Speak freely!
                  </span>
                </>
              ) : (
                <span className="text-slate-400">
                  Tap microphone to start real-time conversation in {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === selectedLanguage)?.name || "your language"}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Model output: 24kHz PCM • Full-duplex voice • Voice Persona: {selectedVoice}
            </p>
          </div>

          {/* Quick Voice Controls Bar */}
          {isConnected && (
            <div className="flex items-center gap-3">
              <button
                id="btn-mute-toggle"
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className={`px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  isMuted
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                    : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                }`}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isMuted ? "Unmute Mic" : "Mute Mic"}</span>
              </button>

              <button
                id="btn-interrupt-audio"
                type="button"
                onClick={stopModelAudio}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                title="Silence currently playing speech"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Silence Audio</span>
              </button>

              <button
                id="btn-end-live-session"
                type="button"
                onClick={stopLiveSession}
                className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>End Call</span>
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="w-full p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Live Suggestions & Dialogue Thread Sidebar */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-sky-400" />
              <span>Spoken Dialogue Log</span>
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
              Live Feed
            </span>
          </div>

          {/* Dialogue Log Scroll Area */}
          <div className="flex-1 max-h-72 overflow-y-auto space-y-3 pr-1">
            {dialogueLog.map((turn) => (
              <div
                key={turn.id}
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  turn.sender === "user"
                    ? "bg-sky-950/60 border border-sky-800/40 text-sky-200 ml-4"
                    : "bg-slate-950 border border-slate-800 text-slate-200 mr-4"
                }`}
              >
                <div className="font-semibold mb-1 flex items-center gap-1.5 text-[10px] text-slate-400">
                  {turn.sender === "user" ? "You" : `Chef Remi (${selectedVoice})`}
                </div>
                <div>{turn.text}</div>
              </div>
            ))}
          </div>

          {/* Quick Voice Prompt Buttons in Selected Language */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>
                Try Asking in{" "}
                {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === selectedLanguage)?.name ||
                  selectedLanguage}:
              </span>
            </div>
            <div className="space-y-1.5">
              {currentSuggestions.map((query, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendSimulatedPrompt(query)}
                  className="w-full text-left p-2 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/60 text-slate-300 hover:text-white text-[11px] transition-all cursor-pointer line-clamp-1"
                >
                  "{query}"
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

