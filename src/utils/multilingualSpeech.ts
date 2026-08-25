// Utility for generating and playing natural AI voice and speech across all Indian and global languages

export interface LanguageVoiceOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  bcp47: string;
}

export const MULTILINGUAL_VOICE_LANGUAGES: LanguageVoiceOption[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🌐", bcp47: "en-US" },
  { code: "hi", name: "Hindi", nativeName: "हिंदी", flag: "🇮🇳", bcp47: "hi-IN" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳", bcp47: "te-IN" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳", bcp47: "ta-IN" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳", bcp47: "kn-IN" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳", bcp47: "ml-IN" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇮🇳", bcp47: "bn-IN" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", flag: "🇮🇳", bcp47: "mr-IN" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳", bcp47: "gu-IN" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳", bcp47: "pa-IN" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", flag: "🇮🇳", bcp47: "or-IN" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া", flag: "🇮🇳", bcp47: "as-IN" },
  { code: "ur", name: "Urdu", nativeName: "اردو", flag: "🇮🇳", bcp47: "ur-IN" },
  { code: "sa", name: "Sanskrit", nativeName: "संस्कृतम्", flag: "🇮🇳", bcp47: "sa-IN" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸", bcp47: "es-ES" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", bcp47: "fr-FR" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", bcp47: "de-DE" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", bcp47: "ja-JP" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦", bcp47: "ar-SA" },
  { code: "zh", name: "Mandarin Chinese", nativeName: "中文", flag: "🇨🇳", bcp47: "zh-CN" },
  { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹", bcp47: "it-IT" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇧🇷", bcp47: "pt-BR" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷", bcp47: "ko-KR" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺", bcp47: "ru-RU" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", flag: "🇹🇷", bcp47: "tr-TR" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳", bcp47: "vi-VN" },
  { code: "th", name: "Thai", nativeName: "ไทย", flag: "🇹🇭", bcp47: "th-TH" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", flag: "🇮🇩", bcp47: "id-ID" },
];

export const GEMINI_PREBUILT_VOICES = [
  { id: "Zephyr", name: "Zephyr", style: "Warm & Natural", gender: "Gender Neutral / Balanced" },
  { id: "Kore", name: "Kore", style: "Crisp & Professional", gender: "Female" },
  { id: "Puck", name: "Puck", style: "Energetic & Cheerful", gender: "Male" },
  { id: "Fenrir", name: "Fenrir", style: "Deep & Authoritative", gender: "Male" },
  { id: "Aoede", name: "Aoede", style: "Melodic & Elegant", gender: "Female" },
  { id: "Charon", name: "Charon", style: "Calm & Resonant", gender: "Male" },
];

// Clean text for speech synthesis (strips emojis, markdown, suggestion metadata)
export function cleanTextForSpeech(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\[SUGGESTIONS:.*?\]/gis, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*#_~>[\]()]/g, " ")
    .replace(/[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Audio Context Singleton for 24kHz Gemini PCM playback & volume control
let sharedAudioCtx: AudioContext | null = null;
let activeSourceNodes: AudioBufferSourceNode[] = [];
let speechKeepAliveInterval: any = null;
const activeUtterances = new Set<SpeechSynthesisUtterance>();

export function getAudioContext(): AudioContext {
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;
    sharedAudioCtx = new AudioContextClass({ sampleRate: 24000 });
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Proactively unlock audio on user click/tap to bypass browser autoplay restrictions
 */
export function unlockAudioContext(): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    // Play a tiny silent buffer to warm up audio subsystem
    const buffer = ctx.createBuffer(1, 1, 24000);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);

    // Warm up Web Speech API
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
    }
  } catch {
    // ignore
  }
}

// Decode base64 16-bit PCM (24kHz) to AudioBuffer
export function decodePcmBase64ToAudioBuffer(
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

export function stopAllSpeech(): void {
  // 1. Clear keepalive timer
  if (speechKeepAliveInterval) {
    clearInterval(speechKeepAliveInterval);
    speechKeepAliveInterval = null;
  }

  // 2. Stop Web Audio API sources
  activeSourceNodes.forEach((node) => {
    try {
      node.stop();
      node.disconnect();
    } catch {
      // ignore
    }
  });
  activeSourceNodes = [];

  // 3. Stop browser speechSynthesis and clear references
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch {
      // ignore
    }
  }
  activeUtterances.clear();
}

export interface SpeakOptions {
  text: string;
  language?: string; // e.g. "hi", "te", "en"
  voiceName?: string; // "Zephyr", "Kore", etc.
  rate?: number; // 0.8 - 1.5
  volume?: number; // 0.1 - 2.0 (volume multiplier/gain)
  preferGeminiTTS?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

/**
 * Generate and speak audio in any language with amplified, crystal-clear output
 * using Gemini 3.1 Flash TTS with automatic fallback to Web Speech API.
 */
export async function speakMultilingual(options: SpeakOptions): Promise<void> {
  const {
    text,
    language = "en",
    voiceName = "Zephyr",
    rate = 1.0,
    volume = 1.2, // Default boosted volume for crisp audibility
    preferGeminiTTS = true,
    onStart,
    onEnd,
    onError,
  } = options;

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return;
  }

  stopAllSpeech();
  unlockAudioContext();

  const langMeta =
    MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === language) ||
    MULTILINGUAL_VOICE_LANGUAGES[0];

  // Try Gemini 3.1 Flash TTS API first if requested
  if (preferGeminiTTS) {
    try {
      const response = await fetch("/api/generate-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: cleaned,
          language,
          voiceName,
          speed: rate,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.audioBase64) {
          const ctx = getAudioContext();
          if (ctx.state === "suspended") {
            try {
              await ctx.resume();
            } catch (e) {
              console.warn("AudioContext resume error:", e);
            }
          }

          const audioBuffer = decodePcmBase64ToAudioBuffer(
            data.audioBase64,
            ctx,
            data.sampleRate || 24000
          );

          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;
          source.playbackRate.value = rate;

          // Gain Node for high-clarity amplified volume output
          const gainNode = ctx.createGain();
          gainNode.gain.value = Math.max(0.1, Math.min(2.0, volume * 1.3));

          source.connect(gainNode);
          gainNode.connect(ctx.destination);

          activeSourceNodes.push(source);

          onStart?.();

          source.onended = () => {
            activeSourceNodes = activeSourceNodes.filter((s) => s !== source);
            try {
              source.disconnect();
              gainNode.disconnect();
            } catch {}
            onEnd?.();
          };

          source.start(0);
          return;
        }
      }
    } catch (err) {
      console.warn("Gemini TTS API notice, falling back to Web Speech API:", err);
    }
  }

  // Web Speech API Fallback with Chrome keep-alive & garbage-collection protection
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.rate = Math.max(0.7, Math.min(1.4, rate));
      utterance.pitch = 1.0;
      utterance.volume = Math.max(0.1, Math.min(1.0, volume));
      utterance.lang = langMeta.bcp47;

      // Find matching voice for selected language
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === langMeta.bcp47.toLowerCase() ||
          v.lang.toLowerCase().startsWith(language.toLowerCase()) ||
          v.name.toLowerCase().includes(langMeta.name.toLowerCase())
      );

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      // Pin utterance to Set to avoid Chrome garbage collection bug
      activeUtterances.add(utterance);

      // Keepalive timer for long utterances in Chrome
      if (speechKeepAliveInterval) clearInterval(speechKeepAliveInterval);
      speechKeepAliveInterval = setInterval(() => {
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        } else {
          clearInterval(speechKeepAliveInterval);
          speechKeepAliveInterval = null;
        }
      }, 4000);

      utterance.onstart = () => {
        onStart?.();
      };

      utterance.onend = () => {
        activeUtterances.delete(utterance);
        if (speechKeepAliveInterval) {
          clearInterval(speechKeepAliveInterval);
          speechKeepAliveInterval = null;
        }
        onEnd?.();
      };

      utterance.onerror = (e) => {
        console.warn("Web Speech synthesis notice:", e);
        activeUtterances.delete(utterance);
        if (speechKeepAliveInterval) {
          clearInterval(speechKeepAliveInterval);
          speechKeepAliveInterval = null;
        }
        onError?.(e);
        onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
      return;
    } catch (fallbackErr) {
      console.error("Speech playback error:", fallbackErr);
      onError?.(fallbackErr);
      onEnd?.();
    }
  } else {
    onEnd?.();
  }
}

// Quick Audio Speaker Tester function
export async function testSpeakerAudio(
  language = "en",
  voiceName = "Zephyr",
  volume = 1.2
): Promise<void> {
  const TEST_PHRASES: Record<string, string> = {
    en: "Hello Chef! Audio output is loud and crystal clear. Ready to cook!",
    hi: "नमस्ते शेफ! आवाज बिल्कुल साफ और स्पष्ट सुनाई दे रही है।",
    te: "నమస్కారం చెఫ్! ఆడియో చాలా స్పష్టంగా వినిపిస్తోంది.",
    ta: "வணக்கம் செஃப்! ஒலி மிகவும் தெளிவாக கேட்கிறது.",
    kn: "ನಮಸ್ಕಾರ ಶೆಫ್! ಧ್ವನಿ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸುತ್ತಿದೆ.",
    ml: "നമസ്കാരം ഷെഫ്! ശബ്ദം വളരെ വ്യക്തമായി കേൾക്കുന്നുണ്ട്.",
    bn: "নমস্কার শেফ! অডিও একদম পরিষ্কার শোনা যাচ্ছে।",
    mr: "नमस्कार शेफ! आवाज एकदम स्पष्ट ऐकू येत आहे.",
    gu: "નમસ્તે શેફ! અવાજ એકદમ સ્પષ્ટ સંભળાય છે.",
    pa: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਸ਼ੈੱਫ! ਆਵਾਜ਼ ਬਿਲਕੁਲ ਸਾਫ਼ ਸੁਣਾਈ ਦੇ ਰਹੀ ਹੈ।",
    es: "¡Hola Chef! El audio se escucha alto y claro.",
    fr: "Bonjour Chef! La sortie audio est parfaitement audible.",
    de: "Hallo Chef! Die Audioausgabe ist laut und deutlich.",
    ja: "シェフ、音声出力は非常にクリアに聞こえています。",
    zh: "你好，大厨！语音播放非常清晰响亮。",
    ar: "مرحبًا أيها الشيف! الصوت واضح وعالي تمامًا.",
  };

  const phrase = TEST_PHRASES[language] || TEST_PHRASES.en;
  return speakMultilingual({
    text: phrase,
    language,
    voiceName,
    volume,
    preferGeminiTTS: true,
  });
}

// Helper to check if browser supports Web Speech Synthesis API
export function isWebSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

// Get all voices loaded in browser
export function getAvailableSpeechSynthesisVoices(): SpeechSynthesisVoice[] {
  if (!isWebSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices() || [];
}

// Get voices filtered for a specific language
export function getVoicesForLanguage(languageCode: string): SpeechSynthesisVoice[] {
  const allVoices = getAvailableSpeechSynthesisVoices();
  const langMeta =
    MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === languageCode) ||
    MULTILINGUAL_VOICE_LANGUAGES[0];

  const targetLangLower = langMeta.bcp47.toLowerCase();
  const shortCodeLower = languageCode.toLowerCase();

  return allVoices.filter((v) => {
    const vLang = v.lang.toLowerCase();
    return (
      vLang === targetLangLower ||
      vLang.startsWith(shortCodeLower + "-") ||
      vLang.startsWith(shortCodeLower + "_") ||
      vLang === shortCodeLower ||
      v.name.toLowerCase().includes(langMeta.name.toLowerCase())
    );
  });
}

/**
 * Split text into sentences for reliable multi-language Web Speech API playback
 * preventing browser utterance timeouts on long responses.
 */
function splitTextIntoSentences(text: string): string[] {
  if (!text) return [];
  // Match punctuation boundary across Latin and Indic scripts (., !, ?, ।, etc.)
  const regex = /[^.!?।\n]+[.!?।\n]+|[^.!?।\n]+$/g;
  const matches = text.match(regex);
  if (!matches || matches.length === 0) {
    return [text];
  }
  return matches.map((s) => s.trim()).filter((s) => s.length > 0);
}

export interface WebSpeechSynthesisOptions {
  text: string;
  language?: string; // e.g. "hi", "te", "en"
  voiceURI?: string; // Specific browser voice URI
  rate?: number; // 0.5 - 2.0
  pitch?: number; // 0.5 - 1.5
  volume?: number; // 0.1 - 1.0
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  onBoundary?: (charIndex: number) => void;
}

/**
 * Speak text directly using the Web Speech API with sentence queuing,
 * voice selection for Indian & global languages, and Chrome keep-alive protection.
 */
export function speakWithWebSpeechAPI(options: WebSpeechSynthesisOptions): void {
  const {
    text,
    language = "en",
    voiceURI,
    rate = 1.0,
    pitch = 1.0,
    volume = 1.0,
    onStart,
    onEnd,
    onError,
  } = options;

  if (!isWebSpeechSynthesisSupported()) {
    onError?.(new Error("Web Speech Synthesis is not supported in this browser environment."));
    onEnd?.();
    return;
  }

  stopAllSpeech();
  unlockAudioContext();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return;
  }

  const langMeta =
    MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === language) ||
    MULTILINGUAL_VOICE_LANGUAGES[0];

  const sentences = splitTextIntoSentences(cleaned);
  if (sentences.length === 0) {
    onEnd?.();
    return;
  }

  const voices = window.speechSynthesis.getVoices();
  let selectedVoice: SpeechSynthesisVoice | undefined;

  if (voiceURI) {
    selectedVoice = voices.find((v) => v.voiceURI === voiceURI);
  }

  if (!selectedVoice) {
    const langVoices = getVoicesForLanguage(language);
    selectedVoice =
      langVoices.find((v) => v.default) ||
      langVoices[0] ||
      voices.find(
        (v) =>
          v.lang.toLowerCase() === langMeta.bcp47.toLowerCase() ||
          v.lang.toLowerCase().startsWith(language.toLowerCase())
      );
  }

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    let currentIndex = 0;
    let hasStarted = false;

    const playNextSentence = () => {
      if (currentIndex >= sentences.length) {
        if (speechKeepAliveInterval) {
          clearInterval(speechKeepAliveInterval);
          speechKeepAliveInterval = null;
        }
        onEnd?.();
        return;
      }

      const sentenceText = sentences[currentIndex];
      const utterance = new SpeechSynthesisUtterance(sentenceText);

      utterance.lang = langMeta.bcp47;
      utterance.rate = Math.max(0.6, Math.min(1.6, rate));
      utterance.pitch = Math.max(0.6, Math.min(1.4, pitch));
      utterance.volume = Math.max(0.1, Math.min(1.0, volume));

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      activeUtterances.add(utterance);

      utterance.onstart = () => {
        if (!hasStarted) {
          hasStarted = true;
          onStart?.();
        }
      };

      utterance.onend = () => {
        activeUtterances.delete(utterance);
        currentIndex++;
        playNextSentence();
      };

      utterance.onerror = (e) => {
        console.warn("SpeechSynthesis utterance notice:", e);
        activeUtterances.delete(utterance);
        if (e.error !== "canceled" && e.error !== "interrupted") {
          currentIndex++;
          playNextSentence();
        } else {
          if (speechKeepAliveInterval) {
            clearInterval(speechKeepAliveInterval);
            speechKeepAliveInterval = null;
          }
          onEnd?.();
        }
      };

      window.speechSynthesis.speak(utterance);
    };

    // Keepalive loop for Chrome/Chromium background audio
    if (speechKeepAliveInterval) clearInterval(speechKeepAliveInterval);
    speechKeepAliveInterval = setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else {
        clearInterval(speechKeepAliveInterval);
        speechKeepAliveInterval = null;
      }
    }, 3500);

    playNextSentence();
  } catch (err) {
    console.error("Web Speech API execution error:", err);
    onError?.(err);
    onEnd?.();
  }
}

// Helper to check if browser supports Speech Recognition
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

// Create Speech Recognition instance for any language
export function createSpeechRecognition(languageCode = "en"): any | null {
  if (typeof window === "undefined") return null;
  const SpeechRecognitionClass =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognitionClass) return null;

  const recognition = new SpeechRecognitionClass();
  const langMeta =
    MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === languageCode) ||
    MULTILINGUAL_VOICE_LANGUAGES[0];

  recognition.lang = langMeta.bcp47;
  recognition.continuous = false;
  recognition.interimResults = true;
  return recognition;
}
