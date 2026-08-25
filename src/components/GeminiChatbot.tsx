import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Zap,
  Brain,
  Trash2,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  Volume1,
  ChefHat,
  Leaf,
  HeartPulse,
  Flame,
  ArrowRight,
  RefreshCw,
  Globe,
  Radio,
  Mic,
  Square,
  AlertTriangle,
  Settings2,
  Sliders,
  Play,
  Pause,
} from "lucide-react";
import { ChatMessage, ChatRoleType, GeminiChatModel, Ingredient } from "../types";
import { useLanguage } from "../context/LanguageContext";
import {
  speakMultilingual,
  speakWithWebSpeechAPI,
  stopAllSpeech,
  cleanTextForSpeech,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  isWebSpeechSynthesisSupported,
  getAvailableSpeechSynthesisVoices,
  getVoicesForLanguage,
  testSpeakerAudio,
  unlockAudioContext,
  MULTILINGUAL_VOICE_LANGUAGES,
  GEMINI_PREBUILT_VOICES,
} from "../utils/multilingualSpeech";

interface GeminiChatbotProps {
  ingredients: Ingredient[];
  onNavigateToRecipes?: () => void;
}

type SpeechEngineType = "web_speech" | "gemini_tts";

const ROLES: {
  id: ChatRoleType;
  name: string;
  badge: string;
  description: string;
  icon: typeof ChefHat;
  color: string;
  bgGradient: string;
}[] = [
  {
    id: "chef",
    name: "Executive Chef Remi",
    badge: "Michelin Mentor",
    description: "Gourmet plating, flavor harmonization, and restaurant-quality techniques.",
    icon: ChefHat,
    color: "text-amber-400",
    bgGradient: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
  },
  {
    id: "waste_master",
    name: "Zero-Waste Specialist",
    badge: "Pantry Rescuer",
    description: "Preservation tricks, scrap stocks, pickling, and extending food freshness.",
    icon: Leaf,
    color: "text-emerald-400",
    bgGradient: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30",
  },
  {
    id: "nutritionist",
    name: "Clinical Nutritionist",
    badge: "Diet & Macros",
    description: "Calorie density, macro ratios, keto/vegan swaps, and allergen safety.",
    icon: HeartPulse,
    color: "text-rose-400",
    bgGradient: "from-rose-500/20 to-pink-500/10 border-rose-500/30",
  },
  {
    id: "speed_cook",
    name: "15-Min Speed Chef",
    badge: "Rapid Prep",
    description: "One-pan efficiencies, microwave shortcuts, and minimal cleanup meals.",
    icon: Flame,
    color: "text-sky-400",
    bgGradient: "from-sky-500/20 to-blue-500/10 border-sky-500/30",
  },
];

const MODELS: {
  id: GeminiChatModel;
  name: string;
  tier: string;
  description: string;
  icon: typeof Brain;
}[] = [
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    tier: "Deep Reasoning & Chemistry",
    description: "Best for complex culinary science, multi-course planning, and intricate dietary cross-checks.",
    icon: Brain,
  },
  {
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    tier: "General Culinary Tasks",
    description: "Fast, balanced, high-fidelity recipe ideation and step-by-step cooking advice.",
    icon: Sparkles,
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    tier: "Ultra-Fast Speed",
    description: "Optimized for instant measurement conversions, rapid substitutions, and quick Q&A.",
    icon: Zap,
  },
];

const MULTILINGUAL_STARTER_PROMPTS: Record<string, string[]> = {
  en: [
    "What gourmet dinner can I make right now with my available fridge items?",
    "How can I rescue slightly wrinkled tomatoes and prevent them from spoiling?",
    "Give me a 15-minute high-protein recipe using eggs and cheese.",
    "What is the best dairy-free substitute for heavy cream in sauces?",
  ],
  hi: [
    "मेरे फ्रिज में मौजूद सामग्री से मैं अभी कौन सा स्वादिष्ट भोजन बना सकता हूँ?",
    "हल्के सिकुड़े हुए टमाटरों को खराब होने से कैसे बचाएं और इस्तेमाल करें?",
    "अंडे और पनीर का उपयोग करके 15 मिनट की प्रोटीन युक्त रेसिपी बताएं।",
    "सॉस और ग्रेवी में भारी क्रीम (Heavy Cream) का सबसे अच्छा विकल्प क्या है?",
  ],
  te: [
    "నా ఫ్రిజ్‌లో ఉన్న పదార్థాలతో ఇప్పుడే ఏ రుచికరమైన వంటకం చేయవచ్చు?",
    "కాస్త వాడిపోయిన టమోటాలను పాడవకుండా ఎలా కాపాడాలి మరియు వాడాలి?",
    "గుడ్లు మరియు పనీర్‌తో 15 నిమిషాల్లో తయారయ్యే ప్రోటీన్ రెసిపీ చెప్పండి.",
    "గ్రేవీలలో హెవీ క్రీమ్‌కు ఉత్తమ ప్రత్యామ్నాయం ఏమిటి?",
  ],
  ta: [
    "என் பிரிட்ஜில் உள்ள பொருட்களை வைத்து இப்போது என்ன சுவையான உணவு செய்யலாம்?",
    "சற்று வாடிய தக்காளிகளை வீணாக்காமல் எப்படி பாதுகாத்து சமைக்கலாம்?",
    "முட்டை மற்றும் பன்னீர் வைத்து 15 நிமிட புரத சமையல் குறிப்பு தாருங்கள்.",
    "கிரேவிகளில் ஹெவி க்ரீமிற்கு சிறந்த மாற்று எது?",
  ],
  kn: [
    "ನನ್ನ ಫ್ರಿಡ್ಜ್‌ನಲ್ಲಿರುವ ಪದಾರ್ಥಗಳಿಂದ ಈಗ ಯಾವ ರುಚಿಕರವಾದ ಅಡುಗೆ ಮಾಡಬಹುದು?",
    "ಸ್ವಲ್ಪ ಒಣಗಿದ ಟೊಮೆಟೊಗಳನ್ನು ಹಾಳಾಗದಂತೆ ಹೇಗೆ ಸಂರಕ್ಷಿಸಿ ಬಳಸಬಹುದು?",
    "ಮೊಟ್ಟೆ ಮತ್ತು ಪನೀರ್ ಬಳಸಿ 15 ನಿಮಿಷಗಳಲ್ಲಿ ತಯಾರಾಗುವ ಪ್ರೋಟೀನ್ ರೆಸಿಪಿ ನೀಡಿ.",
    "ಸಾಸ್ ಮತ್ತು ಗ್ರೇವಿಗಳಲ್ಲಿ ಹೆವಿ ಕ್ರೀಮ್‌ಗೆ ಉತ್ತಮ ಪರ್ಯಾಯ ಯಾವುದು?",
  ],
  ml: [
    "എന്റെ ഫ്രിഡ്ജിലുള്ള സാധനങ്ങൾ വെച്ച് ഇപ്പോൾ ഉണ്ടാക്കാൻ പറ്റിയ സ്വാദിഷ്ടമായ വിഭവം ഏതാണ്?",
    "വാടിയ തക്കാളി കേടാകാതെ എങ്ങനെ സൂക്ഷിക്കാം, ഉപയോഗിക്കാം?",
    "മുട്ടയും പനീറും ഉപയോഗിച്ച് 15 മിനിറ്റിൽ ഉണ്ടാക്കാവുന്ന പ്രോട്ടീൻ റെസിപ്പി പറയൂ.",
    "ഗ്രേവിയിൽ ഹെവി ക്രീമിന് പകരമായി ഉപയോഗിക്കാൻ പറ്റിയ ഏറ്റവും നല്ല സാധനം ഏതാണ്?",
  ],
  bn: [
    "আমার ফ্রিজে থাকা উপাদানগুলো দিয়ে এখনই কী সুস্বাদু খাবার তৈরি করা যায়?",
    "একটু কুঁচকে যাওয়া টমেটো নষ্ট হওয়া থেকে বাঁচাতে কীভাবে ব্যবহার করব?",
    "ডিম ও পনির দিয়ে ১৫ মিনিটের একটি প্রোটিন-সমৃদ্ধ রেসিপি দিন।",
    "গ্রেভিতে হেভি ক্রিমের সেরা বিকল্প কী হতে পারে?",
  ],
  mr: [
    "माझ्या फ्रिजमधील साहित्यापासून मी आत्ता कोणता चवदार पदार्थ बनवू शकतो?",
    "सुकलेले टोमॅटो वाया जाऊ नयेत म्हणून ते कसे वापरावेत?",
    "अंडी आणि पनीर वापरून १५ मिनिटांची प्रोटीनयुक्त रेसिपी सांगा.",
    "ग्रेव्हीत हेवी क्रीमसाठी उत्तम पर्याय कोणता आहे?",
  ],
  gu: [
    "મારા ફ્રિજમાં ઉપલબ્ધ સામગ્રીમાંથી હું અત્યારે કઈ સ્વાદિષ્ટ વાનગી બનાવી શકું?",
    "થોડા સુકાઈ ગયેલા ટામેટાંને બગડતા કેવી રીતે બચાવવા અને વાપરવા?",
    "ઈંડા અને પનીરનો ઉપયોગ કરીને 15 મિનિટની પ્રોટીન યુક્ત રેસિપી આપો.",
    "ગ્રેવીમાં હેવી ક્રીમનો સૌથી શ્રેષ્ઠ વિકલ્પ કયો છે?",
  ],
  pa: [
    "ਮੇਰੇ ਫਰਿੱਜ ਵਿਚਲੇ ਸਾਮਾਨ ਨਾਲ ਮੈਂ ਹੁਣੇ ਕਿਹੜਾ ਸੁਆਦੀ ਖਾਣਾ ਬਣਾ ਸਕਦਾ ਹਾਂ?",
    "ਥੋੜ੍ਹੇ ਸੁੱਕੇ ਹੋਏ ਟਮਾਟਰਾਂ ਨੂੰ ਖ਼ਰਾਬ ਹੋਣ ਤੋਂ ਕਿਵੇਂ ਬਚਾਈਏ ਅਤੇ ਵਰਤੀਏ?",
    "ਆਂਡੇ ਅਤੇ ਪਨੀਰ ਨਾਲ 15 ਮਿੰਟ ਵਿੱਚ ਬਣਨ ਵਾਲੀ ਪ੍ਰੋਟੀਨ ਰੈਸਿਪੀ ਦੱਸੋ।",
    "ਗ੍ਰੇਵੀ ਵਿੱਚ ਹੈਵੀ ਕਰੀਮ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਬਦਲ ਕੀ ਹੈ?",
  ],
  es: [
    "¿Qué cena gourmet puedo preparar ahora mismo con los ingredientes de mi refrigerador?",
    "¿Cómo puedo rescatar tomates maduros y evitar el desperdicio de comida?",
    "Dame una receta rica en proteínas de 15 minutos con huevos y queso.",
    "¿Cuál es el mejor sustituto sin lácteos para la crema de leche en salsas?",
  ],
  fr: [
    "Quel dîner gastronomique puis-je préparer maintenant avec le contenu de mon réfrigérateur ?",
    "Comment puis-je sauver des tomates un peu flétries et éviter le gaspillage alimentaire ?",
    "Donnez-moi une recette protéinée en 15 minutes avec des œufs et du fromage.",
    "Quel est le meilleur substitut sans produits laitiers à la crème liquide ?",
  ],
  de: [
    "Welches Gourmet-Abendessen kann ich mit meinen Kühlschrankzutaten zubereiten?",
    "Wie kann ich reife Tomaten vor dem Verderben retten und zero-waste kochen?",
    "Gib mir ein 15-Minuten-Proteinrezept mit Eiern und Käse.",
    "Was ist der beste milchfreie Ersatz für Sahne in Saucen?",
  ],
  it: [
    "Quale cena gourmet posso preparare adesso con gli ingredienti del mio frigorifero?",
    "Come posso recuperare pomodori maturi evitando sprechi alimentari?",
    "Dammi una ricetta ricca di proteine da 15 minuti con uova e formaggio.",
    "Qual è il miglior sostituto vegetale per la panna da cucina?",
  ],
  ja: [
    "冷蔵庫にある食材で今すぐ作れる美味しいディナーは何ですか？",
    "少し熟れすぎたトマトを無駄にせず活用する方法は？",
    "卵とチーズを使った15分の高タンパク質レシピを教えてください。",
    "ソースに使う生クリームの最適な乳製品不使用の代替品は何ですか？",
  ],
  ar: [
    "ما هي الوجبة الشهية التي يمكنني إعدادها بمكونات ثلاجتي الآن؟",
    "كيف يمكنني إنقاذ الطماطم الناضجة ومنع تلفها؟",
    "أعطني وصفة غنية بالبروتين في 15 دقيقة باستخدام البيض والجبن.",
    "ما هو أفضل بديل خالي من الألبان لكريمة الطبخ؟",
  ],
  zh: [
    "用冰箱现有的食材我现在可以做什么美味晚餐？",
    "如何利用熟透的番茄防止食物浪费？",
    "提供一个用鸡蛋和奶酪制作的15分钟高蛋白食谱。",
    "在酱汁中代替重奶油的最佳非乳制品是什么？",
  ],
};

function getWelcomeMessage(lang: string, ingredientList: string): string {
  switch (lang) {
    case "hi":
      return `👨‍🍳 **नमस्ते! मैं आपका जेमिनी स्मार्ट किचन वॉइस सहायक हूँ।**\n\nमैंने आपके फ्रिज की सामग्री देखी है (${
        ingredientList || "अभी कोई सामग्री स्कैन नहीं है"
      })।\n\nमुझसे कोई भी प्रश्न पूछें या माइक दबाकर बोलें — मैं हिंदी में वेब स्पीच और एआई वॉइस के साथ बोलकर उत्तर दूंगा!`;
    case "te":
      return `👨‍🍳 **నమస్కారం! నేను మీ జెమిని స్మార్ట్ కిచెన్ వాయిస్ అసిస్టెంట్‌ని.**\n\nమీ ఫ్రిజ్ లోని పదార్థాలు చూశాను (${
        ingredientList || "పదార్థాలు ఇంకా స్కాన్ కాలేదు"
      }).\n\nఏ వంటకమైనా అడగండి లేదా మాట్లాడండి — నేను తెలుగు వెబ్ స్పీచ్ వాయిస్‌తో స్పష్టంగా సమాధానం ఇస్తాను!`;
    case "ta":
      return `👨‍🍳 **வணக்கம்! நான் உங்கள் ஜெமினி ஸ்மார்ட் சமையல் குரல் உதவியாளர்.**\n\nஉங்கள் பிரிட்ஜ் பொருட்களை பார்த்தேன் (${
        ingredientList || "பொருட்கள் எதுவும் சேர்க்கப்படவில்லை"
      }).\n\nஎன்ன உணவு செய்ய வேண்டும் என்று கேளுங்கள், தமிழில் குரல் வடிவில் பதிலளிக்கிறேன்!`;
    case "kn":
      return `👨‍🍳 **ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಜೆಮಿನಿ ಸ್ಮಾರ್ಟ್ ಕಿಚನ್ ವಾಯ್ಸ್ ಸಹಾಯಕ.**\n\nನಿಮ್ಮ ಫ್ರಿಡ್ಜ್‌ನಲ್ಲಿರುವ ಸಾಮಗ್ರಿಗಳನ್ನು ಗಮನಿಸಿದ್ದೇನೆ (${
        ingredientList || "ಇನ್ನೂ ವಸ್ತುಗಳನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿಲ್ಲ"
      }).\n\nಯಾವುದೇ ಅಡುಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ, ಕನ್ನಡದಲ್ಲಿ ಸ್ಪಷ್ಟ ಧ್ವನಿಯಲ್ಲಿ ಉತ್ತರಿಸುವೆ!`;
    case "ml":
      return `👨‍🍳 **നമസ്കാരം! ഞാൻ നിങ്ങളുടെ ജെമിനി സ്മാർട്ട് കിച്ചൻ വോയ്‌സ് അസിസ്റ്റന്റാണ്.**\n\nഫ്രിഡ്ജിലെ സാധനങ്ങൾ മനസ്സിലാക്കി (${
        ingredientList || "ഇതുവരെ സാധനങ്ങൾ സ്കാൻ ചെയ്തിട്ടില്ല"
      }).\n\nഎന്ത് വിഭവവും ചോദിക്കൂ, ഞാൻ മലയാളത്തിൽ സംസാരിച്ച് സഹായിക്കാം!`;
    case "bn":
      return `👨‍🍳 **নমস্কার! আমি আপনার জেমিনি স্মার্ট কিচেন ভয়েস অ্যাসিস্ট্যান্ট।**\n\nআপনার ফ্রিজের উপকরণগুলি দেখেছি (${
        ingredientList || "এখনও কোনো উপকরণ স্ক্যান করা হয়নি"
      })।\n\nযেকোনো রান্নার প্রশ্ন জিজ্ঞেস করুন বা বলুন — আমি বাংলায় স্পষ্ট কণ্ঠে উত্তর দেব!`;
    case "es":
      return `👨‍🍳 **¡Hola Chef! Soy tu asistente culinario por voz de Gemini.**\n\nHe detectado tus ingredientes (${
        ingredientList || "aún no has escaneado ingredientes"
      }).\n\nPregúntame o habla por micrófono y te responderé con síntesis de voz natural en español mediante la Web Speech API.`;
    case "fr":
      return `👨‍🍳 **Bonjour Chef ! Je suis votre assistant culinaire vocal Gemini.**\n\nJ'ai noté vos ingrédients (${
        ingredientList || "aucun ingrédient scanné pour le moment"
      }).\n\nPosez-moi vos questions, je vous répondrai à voix haute en français via la Web Speech API !`;
    default:
      return `👨‍🍳 **Hello Chef! I am your Gemini Kitchen AI Voice Assistant.**\n\nI have loaded your active smart-fridge inventory (${
        ingredientList || "No ingredients scanned yet"
      }).\n\nAsk me any cooking question, tap the mic to speak, or tap **Speak Voice** to hear responses read aloud via the **Web Speech API** in your selected language!`;
  }
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  ingredients,
  onNavigateToRecipes,
}) => {
  const { language, setLanguage } = useLanguage();
  const [selectedVoiceLanguage, setSelectedVoiceLanguage] = useState<string>(language || "en");
  const [speechEngine, setSpeechEngine] = useState<SpeechEngineType>("web_speech");
  const [selectedBrowserVoiceURI, setSelectedBrowserVoiceURI] = useState<string>("");
  const [availableBrowserVoices, setAvailableBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedGeminiVoiceName, setSelectedGeminiVoiceName] = useState<string>("Zephyr");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [speechVolume, setSpeechVolume] = useState<number>(1.0);
  const [isTestingVoice, setIsTestingVoice] = useState<boolean>(false);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [showVoiceSettings, setShowVoiceSettings] = useState<boolean>(false);
  const [clearToast, setClearToast] = useState<string | null>(null);

  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("fridge_to_feast_auto_speak");
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const ingredientString = ingredients.length > 0
    ? ingredients.map((i) => i.name).join(", ")
    : "";

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem("fridge_to_feast_chat_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return [
      {
        id: "welcome-1",
        role: "model",
        text: getWelcomeMessage(language || "en", ingredientString),
        timestamp: Date.now(),
        modelUsed: "gemini-3.5-flash",
        roleType: "chef",
        suggestedActions: [
          language === "hi" ? "स्वादिष्ट रेसिपी बताएं" : language === "te" ? "రుచికరమైన రెసిపీ చెప్పండి" : "Suggest recipe with fridge ingredients",
          language === "hi" ? "ज़ीरो-वेस्ट स्टोरेज टिप्स" : language === "te" ? "ఆహార నిల్వ చిట్కాలు" : "Zero-waste storage tips",
          language === "hi" ? "पोषण और कैलोरी की जानकारी" : language === "te" ? "పోషకాల వివరాలు" : "Check nutritional breakdown",
        ],
      },
    ];
  });

  const [inputMessage, setInputMessage] = useState("");
  const [selectedRole, setSelectedRole] = useState<ChatRoleType>("chef");
  const [selectedModel, setSelectedModel] = useState<GeminiChatModel>("gemini-3.5-flash");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechRecognitionError, setSpeechRecognitionError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any | null>(null);

  // Sync voice language when global language changes
  useEffect(() => {
    if (language) {
      setSelectedVoiceLanguage(language);
    }
  }, [language]);

  // Load and subscribe to Web Speech API browser voices
  useEffect(() => {
    const updateVoices = () => {
      const voices = getAvailableSpeechSynthesisVoices();
      setAvailableBrowserVoices(voices);
    };

    updateVoices();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Update selected browser voice whenever voice language changes
  useEffect(() => {
    const matchingVoices = getVoicesForLanguage(selectedVoiceLanguage);
    if (matchingVoices.length > 0) {
      const defaultV = matchingVoices.find((v) => v.default) || matchingVoices[0];
      setSelectedBrowserVoiceURI(defaultV.voiceURI);
    } else {
      setSelectedBrowserVoiceURI("");
    }
  }, [selectedVoiceLanguage, availableBrowserVoices]);

  // Auto-scroll to bottom of thread
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Persist messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("fridge_to_feast_chat_history", JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  // Persist auto-speak setting
  useEffect(() => {
    try {
      localStorage.setItem("fridge_to_feast_auto_speak", JSON.stringify(autoSpeak));
    } catch {
      // ignore
    }
  }, [autoSpeak]);

  // Cleanup active audio/speech when unmounting
  useEffect(() => {
    return () => {
      stopAllSpeech();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  // Text-to-Speech Playback Trigger using Web Speech API or Cloud TTS
  const handleSpeak = (textToSpeak: string, id: string) => {
    unlockAudioContext();
    if (speakingMessageId === id) {
      stopAllSpeech();
      setSpeakingMessageId(null);
      return;
    }

    stopAllSpeech();
    const text = cleanTextForSpeech(textToSpeak);
    const activeLang = selectedVoiceLanguage || language || "en";

    setSpeakingMessageId(id);

    if (speechEngine === "web_speech" || !isWebSpeechSynthesisSupported()) {
      // Direct Web Speech API text-to-speech
      speakWithWebSpeechAPI({
        text,
        language: activeLang,
        voiceURI: selectedBrowserVoiceURI || undefined,
        rate: speechRate,
        pitch: speechPitch,
        volume: speechVolume,
        onStart: () => {
          setSpeakingMessageId(id);
        },
        onEnd: () => {
          setSpeakingMessageId(null);
        },
        onError: (err) => {
          console.warn("Web Speech API playback notice:", err);
          setSpeakingMessageId(null);
        },
      });
    } else {
      // Gemini AI Cloud Speech
      speakMultilingual({
        text,
        language: activeLang,
        voiceName: selectedGeminiVoiceName,
        rate: speechRate,
        volume: speechVolume,
        preferGeminiTTS: true,
        onStart: () => {
          setSpeakingMessageId(id);
        },
        onEnd: () => {
          setSpeakingMessageId(null);
        },
        onError: (err) => {
          console.warn("Cloud TTS playback error, trying Web Speech API fallback:", err);
          // Fallback to Web Speech API immediately
          speakWithWebSpeechAPI({
            text,
            language: activeLang,
            voiceURI: selectedBrowserVoiceURI || undefined,
            rate: speechRate,
            pitch: speechPitch,
            volume: speechVolume,
            onStart: () => setSpeakingMessageId(id),
            onEnd: () => setSpeakingMessageId(null),
            onError: () => setSpeakingMessageId(null),
          });
        },
      });
    }
  };

  const handleTestAudio = () => {
    if (isTestingVoice) {
      stopAllSpeech();
      setIsTestingVoice(false);
      setSpeakingMessageId(null);
      return;
    }
    stopAllSpeech();
    unlockAudioContext();
    setIsTestingVoice(true);
    setSpeakingMessageId("test-voice");

    const activeLang = selectedVoiceLanguage || language || "en";
    const TEST_PHRASES: Record<string, string> = {
      en: "Hello Chef! Web Speech API is ready to read your cooking recipes aloud in English.",
      hi: "नमस्ते शेफ! वेब स्पीच एपीआई हिंदी में आपकी सभी रेसिपी और सुझाव बोलकर सुनाने के लिए तैयार है।",
      te: "నమస్కారం చెఫ్! వెబ్ స్పీచ్ API మీ వంటకాలను తెలుగులో స్పష్టంగా చదివి వినిపిస్తుంది.",
      ta: "வணக்கம் செஃப்! வெப் ஸ்பீச் ஏபிஐ உங்கள் சமையல் குறிப்புகளை தமிழில் வாசிக்க தயாராக உள்ளது.",
      kn: "ನಮಸ್ಕಾರ ಶೆಫ್! ವೆಬ್ ಸ್ಪೀಚ್ ಎಪಿಐ ನಿಮ್ಮ ಅಡುಗೆ ಪಾಕವಿಧಾನಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಓದಲು ಸಿದ್ಧವಾಗಿದೆ.",
      ml: "നമസ്കാരം ഷെഫ്! വെബ് സ്പീച്ച് എപിഐ നിങ്ങളുടെ പാചകക്കുറിപ്പുകൾ മലയാളത്തിൽ വായിക്കാൻ തയ്യാറാണ്.",
      bn: "নমস্কার শেফ! ওয়েব স্পিচ এপিআই বাংলায় আপনার রান্নার রেসিপি পড়ে শোনাতে সম্পূর্ণ প্রস্তুত।",
      mr: "नमस्कार शेफ! वेब स्पीच एपीआय मराठीत तुमच्या सर्व रेसिपी वाचून दाखवण्यासाठी सज्ज आहे.",
      gu: "નમસ્તે શેફ! વેબ સ્પીચ એપીઆઈ ગુજરાતીમાં તમારી રેસિપી વાંચવા તૈયાર છે.",
      pa: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਸ਼ੈੱਫ! ਵੈੱਬ ਸਪੀਚ ਏਪੀਆਈ ਪੰਜਾਬੀ ਵਿੱਚ ਤੁਹਾਡੀਆਂ ਰੈਸਿਪੀਆਂ ਪੜ੍ਹਨ ਲਈ ਤਿਆਰ ਹੈ।",
      es: "¡Hola Chef! La Web Speech API está lista para leer tus recetas en español en voz alta.",
      fr: "Bonjour Chef ! La Web Speech API est prête à lire vos recettes à voix haute en français.",
      de: "Hallo Chef! Die Web Speech API ist bereit, Ihre Rezepte auf Deutsch laut vorzulesen.",
      ja: "シェフ、Web Speech APIが日本語でレシピを読み上げる準備が整いました。",
      zh: "你好大厨！Web Speech API 已经准备就绪，可以用中文朗读您的菜谱。",
      ar: "مرحبًا أيها الشيف! واجهة Web Speech API جاهزة لقراءة وصفاتك بصوت عالٍ باللغة العربية.",
    };

    const phrase = TEST_PHRASES[activeLang] || TEST_PHRASES.en;

    if (speechEngine === "web_speech" || !isWebSpeechSynthesisSupported()) {
      speakWithWebSpeechAPI({
        text: phrase,
        language: activeLang,
        voiceURI: selectedBrowserVoiceURI || undefined,
        rate: speechRate,
        pitch: speechPitch,
        volume: speechVolume,
        onStart: () => setIsTestingVoice(true),
        onEnd: () => {
          setIsTestingVoice(false);
          setSpeakingMessageId(null);
        },
        onError: () => {
          setIsTestingVoice(false);
          setSpeakingMessageId(null);
        },
      });
    } else {
      testSpeakerAudio(activeLang, selectedGeminiVoiceName, speechVolume)
        .then(() => {
          setIsTestingVoice(false);
          setSpeakingMessageId(null);
        })
        .catch(() => {
          setIsTestingVoice(false);
          setSpeakingMessageId(null);
        });
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    unlockAudioContext();

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    stopAllSpeech();
    setSpeakingMessageId(null);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: Date.now(),
      modelUsed: selectedModel,
      roleType: selectedRole,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const activeLang = selectedVoiceLanguage || language || "en";

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: historyPayload,
          model: selectedModel,
          roleType: selectedRole,
          fridgeIngredients: ingredients,
          language: activeLang,
        }),
      });

      const data = await res.json();
      const newId = `model-${Date.now()}`;

      const assistantMessage: ChatMessage = {
        id: newId,
        role: "model",
        text: data.text || "Here is what I recommend for your kitchen.",
        timestamp: Date.now(),
        modelUsed: data.modelUsed || selectedModel,
        roleType: data.roleType || selectedRole,
        suggestedActions: data.suggestedActions || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (autoSpeak && assistantMessage.text) {
        setTimeout(() => {
          handleSpeak(assistantMessage.text, newId);
        }, 150);
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      const newId = `model-error-${Date.now()}`;
      const activeLang = selectedVoiceLanguage || language || "en";
      const errorText = activeLang === "hi"
        ? `शेफ, सर्वर से संपर्क करने में थोड़ा समय लगा। अपने बचे हुए टमाटर और पनीर को हल्के जैतून के तेल और मसालों के साथ भूनकर एक स्वादिष्ट त्वरित भोजन तैयार करें!`
        : activeLang === "te"
        ? `షెఫ్, కనెక్షన్‌లో చిన్న అంతరాయం ఏర్పడింది. అందుబాటులో ఉన్న టమోటా మరియు పనీర్‌ను వేయించి రుచికరమైన వంటకం చేయండి!`
        : `Chef, I noticed a slight connection delay. Try a quick one-pan recipe: sauté your available ingredients with olive oil, salt, and black pepper for a delicious meal!`;

      const errorMessage: ChatMessage = {
        id: newId,
        role: "model",
        text: errorText,
        timestamp: Date.now(),
        modelUsed: selectedModel,
        roleType: selectedRole,
        suggestedActions: ["Quick frittata", "Ingredient substitution"],
      };
      setMessages((prev) => [...prev, errorMessage]);

      if (autoSpeak) {
        setTimeout(() => {
          handleSpeak(errorText, newId);
        }, 150);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle Voice Input / Microphone Dictation via Web Speech Recognition API
  const handleToggleListening = () => {
    unlockAudioContext();
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      alert("Speech recognition is not supported in this browser. Please type your query.");
      return;
    }

    stopAllSpeech();
    setSpeakingMessageId(null);
    setSpeechRecognitionError(null);

    const activeLang = selectedVoiceLanguage || language || "en";
    const recognition = createSpeechRecognition(activeLang);

    if (!recognition) {
      alert("Could not initialize microphone recognition.");
      return;
    }

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      const text = final || interim;
      if (text) {
        setInputMessage(text);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setIsListening(false);
      if (event.error !== "no-speech") {
        setSpeechRecognitionError(`Mic notice: ${event.error}`);
        setTimeout(() => setSpeechRecognitionError(null), 4000);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Failed to start speech recognition:", e);
      setIsListening(false);
    }
  };

  // 100% Reliable Clear Chat without blocked window.confirm()
  const handleConfirmClearChat = () => {
    stopAllSpeech();
    setSpeakingMessageId(null);
    setShowClearConfirm(false);

    const activeLang = selectedVoiceLanguage || language || "en";
    const resetMsg: ChatMessage = {
      id: `welcome-${Date.now()}`,
      role: "model",
      text: getWelcomeMessage(activeLang, ingredientString),
      timestamp: Date.now(),
      modelUsed: selectedModel,
      roleType: selectedRole,
      suggestedActions: [
        activeLang === "hi" ? "स्वादिष्ट रेसिपी बताएं" : activeLang === "te" ? "రుచికరమైన రెసిపీ చెప్పండి" : "Suggest recipe with fridge ingredients",
        activeLang === "hi" ? "भोजन संरक्षण के उपाय" : activeLang === "te" ? "ఆహార నిల్వ సూచనలు" : "Zero-waste storage tips",
        activeLang === "hi" ? "पोषण और कैलोरी की जानकारी" : activeLang === "te" ? "పోషకాల వివరాలు" : "Check nutritional breakdown",
      ],
    };

    setMessages([resetMsg]);
    try {
      localStorage.removeItem("fridge_to_feast_chat_history");
    } catch {
      // ignore
    }
    setClearToast("Conversation history cleared. Ready for a new kitchen session!");
    setTimeout(() => setClearToast(null), 3500);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const currentRoleObj = ROLES.find((r) => r.id === selectedRole) || ROLES[0];
  const currentModelObj = MODELS.find((m) => m.id === selectedModel) || MODELS[1];
  const currentLangCode = selectedVoiceLanguage || language || "en";
  const activeStarterPrompts = MULTILINGUAL_STARTER_PROMPTS[currentLangCode] || MULTILINGUAL_STARTER_PROMPTS.en;
  const currentVoiceLangMeta = MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === currentLangCode) || MULTILINGUAL_VOICE_LANGUAGES[0];

  // Voices available for current language
  const languageBrowserVoices = getVoicesForLanguage(currentLangCode);

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-6xl mx-auto space-y-3 relative">
      {/* Toast Notification when chat cleared */}
      {clearToast && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 px-4 py-2 rounded-xl font-bold text-xs shadow-2xl flex items-center gap-2 border border-emerald-300 animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>{clearToast}</span>
        </div>
      )}

      {/* Clear Chat Inline Modal Dialog (Iframe & Popup-Blocker Safe) */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
                <Trash2 className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Clear Conversation History?</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  This will reset all messages and start a fresh culinary assistant thread.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-clear-chat"
                type="button"
                onClick={handleConfirmClearChat}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer shadow-lg shadow-rose-600/30 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Clear Chat</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Multilingual Web Speech API Controls Bar */}
      <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3.5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Brand & Status */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-sky-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight">
                  Gemini Kitchen Voice Assistant
                </h1>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold flex items-center gap-1">
                  <Volume2 className="w-3 h-3 animate-pulse" />
                  Web Speech API Active • {currentVoiceLangMeta.name}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Text-to-speech feedback in {currentVoiceLangMeta.name} ({currentVoiceLangMeta.nativeName}) with natural browser speech synthesis.
              </p>
            </div>
          </div>

          {/* Voice & Auto-Speak Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Auto-Voice Speak Mode Toggle */}
            <button
              id="btn-toggle-auto-speak"
              type="button"
              onClick={() => {
                unlockAudioContext();
                const next = !autoSpeak;
                setAutoSpeak(next);
                if (!next) {
                  stopAllSpeech();
                  setSpeakingMessageId(null);
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                autoSpeak
                  ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30"
                  : "bg-slate-950/80 text-slate-400 hover:text-slate-200 border-slate-800"
              }`}
              title="Automatically speak out every response from the AI assistant"
            >
              {autoSpeak ? (
                <>
                  <Volume2 className="w-4 h-4 text-slate-950 animate-bounce" />
                  <span>Auto-Voice: ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  <span>Auto-Voice: OFF</span>
                </>
              )}
            </button>

            {/* Test Voice Button */}
            <button
              id="btn-test-speaker"
              type="button"
              onClick={handleTestAudio}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                isTestingVoice
                  ? "bg-amber-500 text-slate-950 border-amber-400 animate-pulse shadow-md shadow-amber-500/20"
                  : "bg-slate-950/80 hover:bg-slate-800 text-amber-300 border-amber-500/30"
              }`}
              title="Test speaker and Web Speech API playback output in current language"
            >
              <Volume1 className="w-3.5 h-3.5 text-amber-400" />
              <span>{isTestingVoice ? "Testing..." : "Test Voice"}</span>
            </button>

            {/* Language Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-700/80 rounded-xl px-2.5 py-1.5 shadow-sm text-xs">
              <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <select
                id="chatbot-language-select"
                value={selectedVoiceLanguage}
                onChange={(e) => {
                  unlockAudioContext();
                  const newLang = e.target.value;
                  setSelectedVoiceLanguage(newLang);
                  setLanguage(newLang as any);
                  stopAllSpeech();
                  setSpeakingMessageId(null);
                  if (messages.length === 1 && messages[0].id.startsWith("welcome")) {
                    setMessages([
                      {
                        ...messages[0],
                        text: getWelcomeMessage(newLang, ingredientString),
                      },
                    ]);
                  }
                }}
                className="bg-transparent text-emerald-200 font-bold text-xs focus:outline-none cursor-pointer pr-1"
                title="Select Voice & Conversation Language"
              >
                {MULTILINGUAL_VOICE_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.flag} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {/* Speech Settings Drawer Toggle */}
            <button
              id="btn-voice-settings-toggle"
              type="button"
              onClick={() => setShowVoiceSettings(!showVoiceSettings)}
              className={`p-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border cursor-pointer ${
                showVoiceSettings
                  ? "bg-sky-500 text-slate-950 border-sky-400 shadow-md shadow-sky-500/20"
                  : "bg-slate-950/80 hover:bg-slate-800 text-sky-400 border-slate-800"
              }`}
              title="Configure Web Speech API rate, pitch, volume, and browser voices"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Voice Controls</span>
            </button>

            {/* Clear Chat Button */}
            <button
              id="btn-clear-chat"
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 transition-all cursor-pointer flex items-center gap-1"
              title="Clear conversation history and start fresh"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span className="text-[11px] hidden sm:inline text-slate-300">Clear</span>
            </button>
          </div>
        </div>

        {/* Detailed Web Speech API Controls Settings Popover / Panel */}
        {showVoiceSettings && (
          <div className="mt-3 pt-3 border-t border-slate-800 bg-slate-950/60 rounded-xl p-3 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            {/* Speech Engine Selector */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                <Radio className="w-3 h-3 text-emerald-400" />
                <span>Speech Synthesis Engine</span>
              </label>
              <select
                value={speechEngine}
                onChange={(e) => {
                  stopAllSpeech();
                  setSpeechEngine(e.target.value as SpeechEngineType);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-medium focus:outline-none focus:border-emerald-500"
              >
                <option value="web_speech">Web Speech API (Browser Native)</option>
                <option value="gemini_tts">Gemini AI TTS (Cloud Natural)</option>
              </select>
            </div>

            {/* Browser Voice / Cloud Persona Selector */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                <ChefHat className="w-3 h-3 text-amber-400" />
                <span>{speechEngine === "web_speech" ? `Browser Voice (${currentVoiceLangMeta.code})` : "AI Voice Persona"}</span>
              </label>
              {speechEngine === "web_speech" ? (
                <select
                  value={selectedBrowserVoiceURI}
                  onChange={(e) => {
                    stopAllSpeech();
                    setSelectedBrowserVoiceURI(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-medium focus:outline-none focus:border-emerald-500"
                >
                  {languageBrowserVoices.length > 0 ? (
                    languageBrowserVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} {v.default ? "(Default)" : ""}
                      </option>
                    ))
                  ) : (
                    <option value="">System Default ({currentVoiceLangMeta.bcp47})</option>
                  )}
                </select>
              ) : (
                <select
                  value={selectedGeminiVoiceName}
                  onChange={(e) => {
                    stopAllSpeech();
                    setSelectedGeminiVoiceName(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-medium focus:outline-none focus:border-emerald-500"
                >
                  {GEMINI_PREBUILT_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.style})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Speech Rate / Speed */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px] text-slate-300">
                <span className="font-semibold">Speech Rate (Speed)</span>
                <span className="font-mono text-emerald-400">{speechRate}x</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.5}
                step={0.05}
                value={speechRate}
                onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>

            {/* Speech Pitch & Volume */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px] text-slate-300">
                <span className="font-semibold">Pitch & Volume</span>
                <span className="font-mono text-amber-400">P:{speechPitch} • V:{Math.round(speechVolume * 100)}%</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={speechPitch}
                  onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none"
                  title="Speech Pitch"
                >
                  <option value={0.85}>Deep Pitch (0.85x)</option>
                  <option value={1.0}>Normal Pitch (1.0x)</option>
                  <option value={1.15}>High Pitch (1.15x)</option>
                </select>
                <select
                  value={speechVolume}
                  onChange={(e) => setSpeechVolume(parseFloat(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none"
                  title="Speech Volume"
                >
                  <option value={1.0}>100% Vol</option>
                  <option value={0.8}>80% Vol</option>
                  <option value={0.6}>60% Vol</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Roles Selector Pills */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800/60">
          {ROLES.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            return (
              <button
                key={role.id}
                id={`btn-role-${role.id}`}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? `bg-slate-800/90 ${role.bgGradient} shadow-md`
                    : "bg-slate-950/40 border-slate-800/60 hover:bg-slate-800/40 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isSelected ? "bg-slate-900/80" : "bg-slate-900/40"
                  } ${role.color}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{role.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{role.badge}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Live Audio Narration Banner */}
      {speakingMessageId && (
        <div className="bg-gradient-to-r from-emerald-950/90 via-teal-950/90 to-slate-900/90 border border-emerald-500/40 rounded-xl p-2.5 px-4 flex items-center justify-between shadow-lg shadow-emerald-500/10">
          <div className="flex items-center gap-3">
            <div className="flex items-end gap-1 h-5">
              <span className="w-1 bg-emerald-400 rounded-full animate-pulse h-3"></span>
              <span className="w-1 bg-emerald-400 rounded-full animate-pulse h-5" style={{ animationDelay: "150ms" }}></span>
              <span className="w-1 bg-emerald-400 rounded-full animate-pulse h-4" style={{ animationDelay: "300ms" }}></span>
              <span className="w-1 bg-emerald-400 rounded-full animate-pulse h-5" style={{ animationDelay: "75ms" }}></span>
              <span className="w-1 bg-emerald-400 rounded-full animate-pulse h-2" style={{ animationDelay: "225ms" }}></span>
            </div>
            <div className="text-xs">
              <span className="font-bold text-emerald-300">
                Web Speech Synthesis: Speaking in {currentVoiceLangMeta.name} ({currentVoiceLangMeta.nativeName})
              </span>
              <span className="text-slate-400 ml-1.5 text-[11px] hidden sm:inline">
                Engine: {speechEngine === "web_speech" ? "Web Speech API" : "Gemini TTS"} • Rate: {speechRate}x
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAllSpeech();
              setSpeakingMessageId(null);
            }}
            className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shrink-0"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop Speech</span>
          </button>
        </div>
      )}

      {/* Messages Thread Container */}
      <div className="flex-1 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 md:p-6 overflow-y-auto space-y-4 shadow-inner">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isThisSpeaking = speakingMessageId === msg.id;
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser
                    ? "bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-500/20"
                    : "bg-gradient-to-tr from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className="space-y-1.5 max-w-[85%]">
                <div
                  className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    isUser
                      ? "bg-sky-600 text-white rounded-tr-none shadow-md"
                      : "bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-md"
                  }`}
                >
                  {/* Model & Role Badge if assistant */}
                  {!isUser && (
                    <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800/80 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-emerald-400 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {ROLES.find((r) => r.id === msg.roleType)?.name || "Gemini Chef"}
                        </span>
                        <span>•</span>
                        <span className="text-slate-500">{msg.modelUsed}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400/90 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/50">
                        <span>{currentVoiceLangMeta.flag}</span>
                        <span>{currentVoiceLangMeta.nativeName}</span>
                      </div>
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="whitespace-pre-wrap font-sans">{msg.text}</div>
                </div>

                {/* Suggestions & Message Actions */}
                {!isUser && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {/* Speak in Multilingual Web Speech API Voice Button */}
                    <button
                      type="button"
                      onClick={() => handleSpeak(msg.text, msg.id)}
                      className={`p-1.5 px-2.5 rounded-lg transition-all cursor-pointer text-xs flex items-center gap-1.5 ${
                        isThisSpeaking
                          ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20"
                          : "text-emerald-300 hover:text-white bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-800/50"
                      }`}
                      title={`Listen with Web Speech API in ${currentVoiceLangMeta.name} (${currentVoiceLangMeta.nativeName})`}
                    >
                      {isThisSpeaking ? (
                        <>
                          <Radio className="w-3.5 h-3.5 animate-pulse text-slate-950" />
                          <span className="text-[11px]">Reading Aloud ({currentVoiceLangMeta.nativeName})...</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-[11px] font-semibold">Read Aloud ({currentVoiceLangMeta.nativeName})</span>
                        </>
                      )}
                    </button>

                    {/* Copy Button */}
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.text, msg.id)}
                      className="p-1.5 px-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer text-xs flex items-center gap-1 border border-slate-800"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span className="text-[10px]">{copiedId === msg.id ? "Copied" : "Copy"}</span>
                    </button>

                    {/* Suggested follow-up prompt chips */}
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="w-full flex flex-wrap gap-1.5 mt-2">
                        {msg.suggestedActions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendMessage(suggestion)}
                            className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-950 hover:bg-emerald-950/60 text-slate-300 hover:text-emerald-300 border border-slate-800 hover:border-emerald-700/60 transition-all cursor-pointer flex items-center gap-1"
                          >
                            <span>{suggestion}</span>
                            <ArrowRight className="w-3 h-3 opacity-60" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 max-w-3xl mr-auto">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-2xl rounded-tl-none p-4 shadow-md flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {currentRoleObj.name} is preparing culinary voice response in {currentVoiceLangMeta.name} ({currentVoiceLangMeta.nativeName})...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Starter Prompts (if only 1 welcome message) */}
      {messages.length <= 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {activeStarterPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 text-left text-xs text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-between group"
            >
              <span className="line-clamp-1">{prompt}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </button>
          ))}
        </div>
      )}

      {/* Voice Recognition Listening Banner */}
      {isListening && (
        <div className="bg-amber-950/80 border border-amber-500/50 rounded-xl p-2.5 px-4 flex items-center justify-between shadow-lg text-xs animate-pulse">
          <div className="flex items-center gap-2 text-amber-200">
            <Mic className="w-4 h-4 text-amber-400 animate-ping" />
            <span className="font-bold">Listening via Web Speech API in {currentVoiceLangMeta.name} ({currentVoiceLangMeta.nativeName})... Speak your recipe or question!</span>
          </div>
          <button
            type="button"
            onClick={handleToggleListening}
            className="px-2.5 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs cursor-pointer"
          >
            Done Speaking
          </button>
        </div>
      )}

      {speechRecognitionError && (
        <div className="text-xs text-rose-400 px-3 py-1 bg-rose-950/40 border border-rose-900/50 rounded-xl">
          {speechRecognitionError}
        </div>
      )}

      {/* Input Form Bar with Speech-to-Text Microphone */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="bg-slate-900/95 border border-slate-800 rounded-2xl p-2 flex items-center gap-2 shadow-xl"
      >
        {/* Voice Input Microphone Button */}
        <button
          id="btn-mic-dictation"
          type="button"
          onClick={handleToggleListening}
          className={`p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer shrink-0 ${
            isListening
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30 animate-pulse"
              : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 border border-slate-700/60"
          }`}
          title={`Speak your query via Web Speech Recognition in ${currentVoiceLangMeta.name} (${currentVoiceLangMeta.nativeName})`}
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          id="input-chat-query"
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={
            currentLangCode === "hi"
              ? `${currentRoleObj.name} से हिंदी में पूछें या बोलें (Mic दबाएं)...`
              : currentLangCode === "te"
              ? `${currentRoleObj.name} ని తెలుగులో అడగండి లేదా మాట్లాడండి...`
              : currentLangCode === "ta"
              ? `${currentRoleObj.name} இடம் தமிழில் கேட்கவும் அல்லது பேசவும்...`
              : `Ask or speak to ${currentRoleObj.name} in ${currentVoiceLangMeta.nativeName}...`
          }
          className="flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
          disabled={isLoading}
        />

        <button
          id="btn-submit-chat"
          type="submit"
          disabled={!inputMessage.trim() || isLoading}
          className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-slate-950 font-bold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
