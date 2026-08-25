import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type IndianLanguageCode =
  | "en" // English
  | "hi" // Hindi (हिंदी)
  | "te" // Telugu (తెలుగు)
  | "ta" // Tamil (தமிழ்)
  | "kn" // Kannada (ಕನ್ನಡ)
  | "ml" // Malayalam (മലയാളം)
  | "bn" // Bengali (বাংলা)
  | "mr" // Marathi (मराठी)
  | "gu" // Gujarati (ગુજરાતી)
  | "pa" // Punjabi (ਪੰਜਾਬੀ)
  | "or" // Odia (ଓଡ଼ିଆ)
  | "as" // Assamese (অসমীয়া)
  | "ur" // Urdu (اردو)
  | "sa"; // Sanskrit (संस्कृतम्)

export interface LanguageMeta {
  code: IndianLanguageCode;
  name: string;
  nativeName: string;
  script: string;
  flag: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    script: "Latin",
    flag: "🌐",
    region: "Pan-India & Global",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिंदी",
    script: "Devanagari",
    flag: "🇮🇳",
    region: "Northern & Central India",
  },
  {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    flag: "🇮🇳",
    region: "Andhra Pradesh & Telangana",
  },
  {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    flag: "🇮🇳",
    region: "Tamil Nadu & Puducherry",
  },
  {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    flag: "🇮🇳",
    region: "Karnataka",
  },
  {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    flag: "🇮🇳",
    region: "Kerala & Lakshadweep",
  },
  {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali",
    flag: "🇮🇳",
    region: "West Bengal & Tripura",
  },
  {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari",
    flag: "🇮🇳",
    region: "Maharashtra & Goa",
  },
  {
    code: "gu",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    flag: "🇮🇳",
    region: "Gujarat",
  },
  {
    code: "pa",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    flag: "🇮🇳",
    region: "Punjab",
  },
  {
    code: "or",
    name: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    script: "Odia",
    flag: "🇮🇳",
    region: "Odisha",
  },
  {
    code: "as",
    name: "Assamese",
    nativeName: "অসমীয়া",
    script: "Bengali-Assamese",
    flag: "🇮🇳",
    region: "Assam",
  },
  {
    code: "ur",
    name: "Urdu",
    nativeName: "اردو",
    script: "Perso-Arabic",
    flag: "🇮🇳",
    region: "Jammu & Kashmir, Telangana, UP",
  },
  {
    code: "sa",
    name: "Sanskrit",
    nativeName: "संस्कृतम्",
    script: "Devanagari",
    flag: "🇮🇳",
    region: "Classical Heritage",
  },
];

export interface TranslationDictionary {
  appName: string;
  appSubtitle: string;
  dashboard: string;
  scanCapture: string;
  fridgeStock: string;
  chefRecipes: string;
  mealPlanner: string;
  geminiChatbot: string;
  liveVoiceAssistant: string;
  veoVideoStudio: string;
  nutritionAnalytics: string;
  foodWasteImpact: string;
  kitchenSettings: string;
  aboutDocs: string;
  generateRecipes: string;
  scanFridgeNow: string;
  addIngredient: string;
  itemsInFridge: string;
  wasteSaved: string;
  recipesReady: string;
  ecoScore: string;
  dietPreference: string;
  cuisineStyle: string;
  cookingTime: string;
  searchPlaceholder: string;
  saveChanges: string;
  quickAction: string;
  askChefAnything: string;
  startLiveVoice: string;
  generateVideo: string;
  aiPoweredBy: string;
}

export const TRANSLATIONS: Record<IndianLanguageCode, TranslationDictionary> = {
  en: {
    appName: "Fridge-to-Feast",
    appSubtitle: "AI Culinary Assistant & Zero-Waste Planner",
    dashboard: "Dashboard",
    scanCapture: "Scan & Capture",
    fridgeStock: "Fridge Stock",
    chefRecipes: "Chef Recipes",
    mealPlanner: "Meal Planner",
    geminiChatbot: "Gemini Chatbot",
    liveVoiceAssistant: "Live Voice Assistant",
    veoVideoStudio: "Veo 3 Video Studio",
    nutritionAnalytics: "Nutrition & Analytics",
    foodWasteImpact: "Food Waste Impact",
    kitchenSettings: "Kitchen Settings",
    aboutDocs: "About & Docs",
    generateRecipes: "Generate AI Recipes",
    scanFridgeNow: "Scan Fridge Now",
    addIngredient: "Add Ingredient",
    itemsInFridge: "Items in Fridge",
    wasteSaved: "Food Waste Saved",
    recipesReady: "Recipes Ready",
    ecoScore: "Eco Sustainability",
    dietPreference: "Diet Preference",
    cuisineStyle: "Cuisine Style",
    cookingTime: "Cooking Time",
    searchPlaceholder: "Search ingredients, recipes, spices...",
    saveChanges: "Save Changes",
    quickAction: "Quick Action",
    askChefAnything: "Ask Chef Remi anything...",
    startLiveVoice: "Start Live Voice Call",
    generateVideo: "Generate Cooking Video",
    aiPoweredBy: "Powered by Google Gemini 3.1 Pro & Veo 3",
  },
  hi: {
    appName: "फ्रिज-टू-फीस्ट",
    appSubtitle: "एआई कुकिंग असिस्टेंट और जीरो-वेस्ट प्लानर",
    dashboard: "डैशबोर्ड",
    scanCapture: "स्कैन और फोटो लें",
    fridgeStock: "फ्रिज सामग्री",
    chefRecipes: "शेफ रेसिपीज",
    mealPlanner: "मील प्लानर",
    geminiChatbot: "जेमिनी चैटबॉट",
    liveVoiceAssistant: "लाइव वॉयस असिस्टेंट",
    veoVideoStudio: "वियो 3 वीडियो स्टूडियो",
    nutritionAnalytics: "पोषण और आंकड़े",
    foodWasteImpact: "खाद्य अपशिष्ट बचत",
    kitchenSettings: "रसोई सेटिंग्स",
    aboutDocs: "जानकारी और डॉक्स",
    generateRecipes: "एआई रेसिपी बनाएं",
    scanFridgeNow: "फ्रिज अभी स्कैन करें",
    addIngredient: "सामग्री जोड़ें",
    itemsInFridge: "फ्रिज में कुल वस्तुएं",
    wasteSaved: "बचाया गया भोजन",
    recipesReady: "तैयार रेसिपी",
    ecoScore: "पर्यावरण स्कोर",
    dietPreference: "आहार प्राथमिकता",
    cuisineStyle: "व्यंजन शैली",
    cookingTime: "पकाने का समय",
    searchPlaceholder: "सामग्री, रेसिपी, मसाले खोजें...",
    saveChanges: "सेव करें",
    quickAction: "त्वरित कार्रवाई",
    askChefAnything: "शेफ से कुछ भी पूछें...",
    startLiveVoice: "लाइव वॉयस कॉल शुरू करें",
    generateVideo: "कुकिंग वीडियो बनाएं",
    aiPoweredBy: "गूगल जेमिनी 3.1 प्रो और वियो 3 द्वारा संचालित",
  },
  te: {
    appName: "ఫ్రిజ్-టు-ఫీస్ట్",
    appSubtitle: "AI వంట అసిస్టెంట్ & వేస్ట్ రహిత ప్లానర్",
    dashboard: "డాష్‌బోర్డ్",
    scanCapture: "స్కాన్ & ఫోటో తీయండి",
    fridgeStock: "ఫ్రిజ్ నిల్వలు",
    chefRecipes: "చెఫ్ వంటకాలు",
    mealPlanner: "మీల్ ప్లానర్",
    geminiChatbot: "జెమిని చాట్‌బాట్",
    liveVoiceAssistant: "లైవ్ వాయిస్ అసిస్టెంట్",
    veoVideoStudio: "వియో 3 వీడియో స్టూడియో",
    nutritionAnalytics: "పోషకాలు & విశ్లేషణ",
    foodWasteImpact: "ఆహార ఆదా ప్రభావం",
    kitchenSettings: "వంటగది సెట్టింగ్‌లు",
    aboutDocs: "వివరాలు & డాక్స్",
    generateRecipes: "AI వంటకాలు తయారుచేయి",
    scanFridgeNow: "ఇప్పుడే ఫ్రిజ్ స్కాన్ చేయండి",
    addIngredient: "పదార్థం జోడించండి",
    itemsInFridge: "ఫ్రిజ్‌లోని వస్తువులు",
    wasteSaved: "ఆదా చేసిన ఆహారం",
    recipesReady: "సిద్ధంగా ఉన్న వంటకాలు",
    ecoScore: "పర్యావరణ స్కోరు",
    dietPreference: "ఆహార ప్రాధాన్యత",
    cuisineStyle: "వంట శైలి",
    cookingTime: "వంట సమయం",
    searchPlaceholder: "పదార్థాలు, వంటకాలు, మసాలాలు వెతకండి...",
    saveChanges: "మార్పులను సేవ్ చేయండి",
    quickAction: "త్వరిత చర్య",
    askChefAnything: "చెఫ్‌ను ఏదైనా అడగండి...",
    startLiveVoice: "లైవ్ వాయిస్ కాల్ ప్రారంభించండి",
    generateVideo: "వంట వీడియో రూపొందించండి",
    aiPoweredBy: "గూగుల్ జెమిని 3.1 ప్రో & వియో 3 ఆధారితం",
  },
  ta: {
    appName: "பிரிட்ஜ்-டு-பீஸ்ட்",
    appSubtitle: "AI சமையல் உதவியாளர் & பூஜ்ஜிய கழிவு திட்டமிடுபவர்",
    dashboard: "முகப்பு",
    scanCapture: "ஸ்கேன் & படம் எடுக்கவும்",
    fridgeStock: "பிரிட்ஜ் பொருட்கள்",
    chefRecipes: "செஃப் சமையல் குறிப்புகள்",
    mealPlanner: "உணவு திட்டமிடல்",
    geminiChatbot: "ஜெமினி சாட்பாட்",
    liveVoiceAssistant: "நேரலை குரல் உதவியாளர்",
    veoVideoStudio: "வியோ 3 வீடியோ ஸ்டுடியோ",
    nutritionAnalytics: "ஊட்டச்சத்து & பகுப்பாய்வு",
    foodWasteImpact: "உணவு கழிவு சேமிப்பு",
    kitchenSettings: "சமையலறை அமைப்புகள்",
    aboutDocs: "பற்றி & ஆவணங்கள்",
    generateRecipes: "AI சமையல் உருவாக்கவும்",
    scanFridgeNow: "பிரிட்ஜை ஸ்கேன் செய்க",
    addIngredient: "பொருளைச் சேர்க்கவும்",
    itemsInFridge: "பிரிட்ஜில் உள்ளவை",
    wasteSaved: "சேமிக்கப்பட்ட உணவு",
    recipesReady: "தயாரான சமையல்கள்",
    ecoScore: "சுற்றுச்சூழல் மதிப்பீடு",
    dietPreference: "உணவு விருப்பம்",
    cuisineStyle: "சமையல் பாணி",
    cookingTime: "சமைக்கும் நேரம்",
    searchPlaceholder: "பொருட்கள், சமையல் குறிப்புகள் தேடவும்...",
    saveChanges: "சேமிக்க",
    quickAction: "விரைவு செயல்",
    askChefAnything: "செஃபிடம் எதையும் கேளுங்கள்...",
    startLiveVoice: "குரல் உரையாடலைத் தொடங்கவும்",
    generateVideo: "சமையல் வீடியோ உருவாக்கவும்",
    aiPoweredBy: "கூகிள் ஜெமினி 3.1 ப்ரோ & வியோ 3 மூலம் இயக்கப்படுகிறது",
  },
  kn: {
    appName: "ಫ್ರಿಡ್ಜ್-ಟು-ಫೀಸ್ಟ್",
    appSubtitle: "AI ಪಾಕಶಾಲೆ ಸಹಾಯಕ ಮತ್ತು ಶೂನ್ಯ-ತ್ಯಾಜ್ಯ ಪ್ಲಾನರ್",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    scanCapture: "ಸ್ಕ್ಯಾನ್ & ಫೋಟೋ ತೆಗೆಯಿರಿ",
    fridgeStock: "ಫ್ರಿಡ್ಜ್ ಸರಕುಗಳು",
    chefRecipes: "ಶೆಫ್ ಪಾಕವಿಧಾನಗಳು",
    mealPlanner: "ಊಟದ ಪ್ಲಾನರ್",
    geminiChatbot: "ಜೆಮಿನಿ ಚಾಟ್‌ಬಾಟ್",
    liveVoiceAssistant: "ಲೈವ್ ಧ್ವನಿ ಸಹಾಯಕ",
    veoVideoStudio: "ವಿಯೋ 3 ವೀಡಿಯೊ ಸ್ಟುಡಿಯೋ",
    nutritionAnalytics: "ಪೌಷ್ಟಿಕಾಂಶ ಮತ್ತು ಅಂಕಿಅಂಶ",
    foodWasteImpact: "ಆಹಾರ ಉಳಿತಾಯ ಪರಿಣಾಮ",
    kitchenSettings: "ಅಡುಗೆಮನೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    aboutDocs: "ಮಾಹಿತಿ ಮತ್ತು ದಾಖಲೆಗಳು",
    generateRecipes: "AI ರೆಸಿಪಿಗಳನ್ನು ರಚಿಸಿ",
    scanFridgeNow: "ಈಗಲೇ ಫ್ರಿಡ್ಜ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    addIngredient: "ಪದಾರ್ಥ ಸೇರಿಸಿ",
    itemsInFridge: "ಫ್ರಿಡ್ಜ್‌ನಲ್ಲಿರುವ ವಸ್ತುಗಳು",
    wasteSaved: "ಉಳಿಸಿದ ಆಹಾರ",
    recipesReady: "ಸಿದ್ಧವಿರುವ ರೆಸಿಪಿಗಳು",
    ecoScore: "ಪರಿಸರ ಸ್ಕೋರ್",
    dietPreference: "ಆಹಾರ ಆದ್ಯತೆ",
    cuisineStyle: "ಪಾಕಪದ್ಧತಿ ಶೈಲಿ",
    cookingTime: "ಅಡುಗೆ ಸಮಯ",
    searchPlaceholder: "ಪದಾರ್ಥಗಳು, ಪಾಕವಿಧಾನಗಳನ್ನು ಹುಡುಕಿ...",
    saveChanges: "ಉಳಿಸಿ",
    quickAction: "ತ್ವರಿತ ಕ್ರಿಯೆ",
    askChefAnything: "ಶೆಫ್‌ಗೆ ಏನಾದರೂ ಕೇಳಿ...",
    startLiveVoice: "ಲೈವ್ ಧ್ವನಿ ಕರೆ ಪ್ರಾರಂಭಿಸಿ",
    generateVideo: "ಅಡುಗೆ ವೀಡಿಯೊ ರಚಿಸಿ",
    aiPoweredBy: "ಗೂಗಲ್ ಜೆಮಿನಿ 3.1 ಪ್ರೊ ಮತ್ತು ವಿಯೋ 3 ಚಾಲಿತ",
  },
  ml: {
    appName: "ഫ്രിഡ്ജ്-ടു-ഫീസ്റ്റ്",
    appSubtitle: "AI പാചക സഹായി & സീറോ-വേസ്റ്റ് പ്ലാനർ",
    dashboard: "ഡാഷ്‌ബോർഡ്",
    scanCapture: "സ്കാൻ & ഫോട്ടോ എടുക്കുക",
    fridgeStock: "ഫ്രിഡ്ജ് സാധനങ്ങൾ",
    chefRecipes: "ഷെഫ് പാചകക്കുറിപ്പുകൾ",
    mealPlanner: "ഭക്ഷണ പ്ലാനർ",
    geminiChatbot: "ജെമിനി ചാറ്റ്ബോട്ട്",
    liveVoiceAssistant: "ലൈവ് വോയ്‌സ് അസിസ്റ്റന്റ്",
    veoVideoStudio: "വിയോ 3 വീഡിയോ സ്റ്റുഡിയോ",
    nutritionAnalytics: "പോഷകാഹാരം & വിശകലനം",
    foodWasteImpact: "ഭക്ഷ്യ മാലിന്യ സംരക്ഷണം",
    kitchenSettings: "അടുക്കള ക്രമീകരണങ്ങൾ",
    aboutDocs: "വിവരണം & രേഖകൾ",
    generateRecipes: "AI പാചകക്കുറിപ്പുകൾ ഉണ്ടാക്കുക",
    scanFridgeNow: "ഫ്രിഡ്ജ് ഇപ്പോൾ സ്കാൻ ചെയ്യുക",
    addIngredient: "സാധനം ചേർക്കുക",
    itemsInFridge: "ഫ്രിഡ്ജിലെ സാധനങ്ങൾ",
    wasteSaved: "ലാഭിച്ച ഭക്ഷണം",
    recipesReady: "തയ്യാറായ വിഭവങ്ങൾ",
    ecoScore: "പരിസ്ഥിതി സ്കോർ",
    dietPreference: "ഭക്ഷണ മുൻഗണന",
    cuisineStyle: "പാചക ശൈലി",
    cookingTime: "പാചക സമയം",
    searchPlaceholder: "സാധനങ്ങളും പാചകക്കുറിപ്പുകളും തിരയുക...",
    saveChanges: "സേവ് ചെയ്യുക",
    quickAction: "ദ്രുത പ്രവർത്തനം",
    askChefAnything: "ഷെഫിനോട് എന്തും ചോദിക്കാം...",
    startLiveVoice: "വോയ്‌സ് കോൾ ആരംഭിക്കുക",
    generateVideo: "പാചക വീഡിയോ തയ്യാറാക്കുക",
    aiPoweredBy: "ഗൂഗിൾ ജെമിനി 3.1 പ്രോ & വിയോ 3 പിന്തുണയോടെ",
  },
  bn: {
    appName: "ফ্রিজ-টু-ফিস্ট",
    appSubtitle: "এআই রন্ধন সহকারী এবং জিরো-ওয়েস্ট প্ল্যানার",
    dashboard: "ড্যাশবোর্ড",
    scanCapture: "স্ক্যান ও ছবি তুলুন",
    fridgeStock: "ফ্রিজের সামগ্রী",
    chefRecipes: "শেফ রেসিপি",
    mealPlanner: "মিল প্ল্যানার",
    geminiChatbot: "জেমিনি চ্যাটবট",
    liveVoiceAssistant: "লাইভ ভয়েস সহকারী",
    veoVideoStudio: "ভিও ৩ ভিডিও স্টুডিও",
    nutritionAnalytics: "পুষ্টি ও বিশ্লেষণ",
    foodWasteImpact: "খাদ্য অপচয় রোধ",
    kitchenSettings: "রান্নাঘরের সেটিংস",
    aboutDocs: "তথ্য ও ডক্স",
    generateRecipes: "এআই রেসিপি তৈরি করুন",
    scanFridgeNow: "ফ্রিজ স্ক্যান করুন",
    addIngredient: "উপকরণ যোগ করুন",
    itemsInFridge: "ফ্রিজে থাকা সামগ্রী",
    wasteSaved: "সংরক্ষিত খাদ্য",
    recipesReady: "প্রস্তুত রেসিপি",
    ecoScore: "পরিবেশ স্কোর",
    dietPreference: "খাদ্য পছন্দ",
    cuisineStyle: "রান্নার ধরন",
    cookingTime: "রান্নার সময়",
    searchPlaceholder: "উপকরণ, রেসিপি, মশলা খুঁজুন...",
    saveChanges: "সংরক্ষণ করুন",
    quickAction: "দ্রুত অ্যাকশন",
    askChefAnything: "শেফকে যেকোনো প্রশ্ন করুন...",
    startLiveVoice: "ভয়েস কল শুরু করুন",
    generateVideo: "রান্নার ভিডিও তৈরি করুন",
    aiPoweredBy: "গুগল জেমিনি ৩.১ প্রো এবং ভিও ৩ দ্বারা চালিত",
  },
  mr: {
    appName: "फ्रिज-टू-फीस्ट",
    appSubtitle: "AI पाककला सहाय्यक आणि शून्य-कचरा प्लॅनर",
    dashboard: "डॅशबोर्ड",
    scanCapture: "स्कॅन आणि फोटो घ्या",
    fridgeStock: "फ्रिजमधील वस्तू",
    chefRecipes: "शेफ रेसिपी",
    mealPlanner: "जेवणाचे नियोजन",
    geminiChatbot: "जेमिनी चॅटबॉट",
    liveVoiceAssistant: "लाइव्ह व्हॉइस असिस्टंट",
    veoVideoStudio: "व्हिओ ३ व्हिडिओ स्टुडिओ",
    nutritionAnalytics: "पोषण आणि विश्लेषण",
    foodWasteImpact: "अन्न बचत परिणाम",
    kitchenSettings: "स्वयंपाकघर सेटिंग्ज",
    aboutDocs: "माहिती व दस्तऐवज",
    generateRecipes: "AI रेसिपी तयार करा",
    scanFridgeNow: "आता फ्रिज स्कॅन करा",
    addIngredient: "साहित्य जोडा",
    itemsInFridge: "फ्रिजमधील एकूण वस्तू",
    wasteSaved: "वाचवलेले अन्न",
    recipesReady: "तयार रेसिपी",
    ecoScore: "पर्यावरण स्कोअर",
    dietPreference: "आहार प्राधान्य",
    cuisineStyle: "स्वयंपाक शैली",
    cookingTime: "स्वयंपाकाची वेळ",
    searchPlaceholder: "साहित्य, रेसिपी, मसाले शोधा...",
    saveChanges: "बदल जतन करा",
    quickAction: "जलद कृती",
    askChefAnything: "शेफला काहीही विचारा...",
    startLiveVoice: "व्हॉइस कॉल सुरू करा",
    generateVideo: "कुकिंग व्हिडिओ बनवा",
    aiPoweredBy: "गुगल जेमिनी ३.१ प्रो आणि व्हिओ ३ समर्थित",
  },
  gu: {
    appName: "ફ્રિજ-ટુ-ફીસ્ટ",
    appSubtitle: "AI રસોઈ સહાયક અને ઝીરો-વેસ્ટ પ્લાનર",
    dashboard: "ડેશબોર્ડ",
    scanCapture: "સ્કેન અને ફોટો લો",
    fridgeStock: "ફ્રિજ સ્ટોક",
    chefRecipes: "શેફ વાનગીઓ",
    mealPlanner: "ભોજન આયોજક",
    geminiChatbot: "જેમિની ચેટબોટ",
    liveVoiceAssistant: "લાઈવ વોઈસ આસિસ્ટન્ટ",
    veoVideoStudio: "વિયો 3 વિડિયો સ્ટુડિયો",
    nutritionAnalytics: "પોષણ અને વિશ્લેષણ",
    foodWasteImpact: "ખોરાક બચાવ અસર",
    kitchenSettings: "રસોડું સેટિંગ્સ",
    aboutDocs: "માહિતી અને દસ્તાવેજો",
    generateRecipes: "AI વાનગી બનાવો",
    scanFridgeNow: "ફ્રિજ સ્કેન કરો",
    addIngredient: "સામગ્રી ઉમેરો",
    itemsInFridge: "ફ્રિજમાં કુલ વસ્તુઓ",
    wasteSaved: "બચાવેલ ખોરાક",
    recipesReady: "તૈયાર વાનગીઓ",
    ecoScore: "ઇકો સ્કોર",
    dietPreference: "આહાર પસંદગી",
    cuisineStyle: "વાનગી શૈલી",
    cookingTime: "રાંધવાનો સમય",
    searchPlaceholder: "સામગ્રી, વાનગીઓ, મસાલા શોધો...",
    saveChanges: "સાચવો",
    quickAction: "ઝડપી ક્રિયા",
    askChefAnything: "શેફને કંઈપણ પૂછો...",
    startLiveVoice: "વોઈસ કોલ શરૂ કરો",
    generateVideo: "કૂકિંગ વીડિયો બનાવો",
    aiPoweredBy: "ગૂગલ જેમિની 3.1 પ્રો અને વિયો 3 દ્વારા સંચાલિત",
  },
  pa: {
    appName: "ਫਰਿੱਜ-ਟੂ-ਫੀਸਟ",
    appSubtitle: "AI ਰਸੋਈ ਸਹਾਇਕ ਅਤੇ ਜ਼ੀਰੋ-ਵੇਸਟ ਪਲੈਨਰ",
    dashboard: "ਡੈਸ਼ਬੋਰਡ",
    scanCapture: "ਸਕੈਨ ਅਤੇ ਫੋਟੋ ਲਵੋ",
    fridgeStock: "ਫਰਿੱਜ ਦਾ ਸਮਾਨ",
    chefRecipes: "ਸ਼ੈੱਫ ਪਕਵਾਨ",
    mealPlanner: "ਖਾਣਾ ਪਲੈਨਰ",
    geminiChatbot: "ਜੈਮਿਨੀ ਚੈਟਬੋਟ",
    liveVoiceAssistant: "ਲਾਈਵ ਆਵਾਜ਼ ਸਹਾਇਕ",
    veoVideoStudio: "ਵੀਓ 3 ਵੀਡੀਓ ਸਟੂਡੀਓ",
    nutritionAnalytics: "ਪੋਸ਼ਣ ਅਤੇ ਅੰਕੜੇ",
    foodWasteImpact: "ਭੋਜਨ ਬਚਾਅ ਪ੍ਰਭਾਵ",
    kitchenSettings: "ਰਸੋਈ ਸੈਟਿੰਗਜ਼",
    aboutDocs: "ਜਾਣਕਾਰੀ ਅਤੇ ਦਸਤਾਵੇਜ਼",
    generateRecipes: "AI ਪਕਵਾਨ ਤਿਆਰ ਕਰੋ",
    scanFridgeNow: "ਫਰਿੱਜ ਸਕੈਨ ਕਰੋ",
    addIngredient: "ਸਮੱਗਰੀ ਸ਼ਾਮਲ ਕਰੋ",
    itemsInFridge: "ਫਰਿੱਜ ਵਿਚਲੀਆਂ ਚੀਜ਼ਾਂ",
    wasteSaved: "ਬਚਾਇਆ ਗਿਆ ਭੋਜਨ",
    recipesReady: "ਤਿਆਰ ਪਕਵਾਨ",
    ecoScore: "ਈਕੋ ਸਕੋਰ",
    dietPreference: "ਖੁਰਾਕ ਪਸੰਦ",
    cuisineStyle: "ਖਾਣਾ ਬਣਾਉਣ ਦੀ ਸ਼ੈਲੀ",
    cookingTime: "ਪਕਾਉਣ ਦਾ ਸਮਾਂ",
    searchPlaceholder: "ਸਮੱਗਰੀ, ਪਕਵਾਨ, ਮਸਾਲੇ ਖੋਜੋ...",
    saveChanges: "ਸੇਵ ਕਰੋ",
    quickAction: "ਤੁਰੰਤ ਐਕਸ਼ਨ",
    askChefAnything: "ਸ਼ੈੱਫ ਤੋਂ ਕੁਝ ਵੀ ਪੁੱਛੋ...",
    startLiveVoice: "ਵੌਇਸ ਕਾਲ ਸ਼ੁਰੂ ਕਰੋ",
    generateVideo: "ਕੁਕਿੰਗ ਵੀਡੀਓ ਬਣਾਓ",
    aiPoweredBy: "ਗੂਗਲ ਜੈਮਿਨੀ 3.1 ਪ੍ਰੋ ਅਤੇ ਵੀਓ 3 ਦੁਆਰਾ ਸੰਚਾਲਿਤ",
  },
  or: {
    appName: "ଫ୍ରିଜ୍-ଟୁ-ଫିଷ୍ଟ",
    appSubtitle: "AI ରୋଷେଇ ସହାୟକ ଓ ଜିରୋ-ୱେଷ୍ଟ୍ ପ୍ଲାନର୍",
    dashboard: "ଡ୍ୟାସବୋର୍ଡ",
    scanCapture: "ସ୍କାନ ଓ ଫଟୋ ନିଅନ୍ତୁ",
    fridgeStock: "ଫ୍ରିଜ୍ ସାମଗ୍ରୀ",
    chefRecipes: "ଚେଫ୍ ରେସିପି",
    mealPlanner: "ମିଲ୍ ପ୍ଲାନର୍",
    geminiChatbot: "ଜେମିନି ଚାଟବଟ୍",
    liveVoiceAssistant: "ଲାଇଭ୍ ଭଏସ୍ ଆସିଷ୍ଟାଣ୍ଟ",
    veoVideoStudio: "ଭିଓ ୩ ଭିଡିଓ ଷ୍ଟୁଡିଓ",
    nutritionAnalytics: "ପୁଷ୍ଟିକର ଓ ବିଶ୍ଳେଷଣ",
    foodWasteImpact: "ଖାଦ୍ୟ ସଂରକ୍ଷଣ",
    kitchenSettings: "ରୋଷେଇ ସେଟିଂସ୍",
    aboutDocs: "ସୂଚନା ଓ ଡକସ୍",
    generateRecipes: "AI ରେସିପି ପ୍ରସ୍ତୁତ କରନ୍ତୁ",
    scanFridgeNow: "ଫ୍ରିଜ୍ ସ୍କାନ୍ କରନ୍ତୁ",
    addIngredient: "ସାମଗ୍ରୀ ଯୋଡନ୍ତୁ",
    itemsInFridge: "ଫ୍ରିଜରେ ଥିବା ସାମଗ୍ରୀ",
    wasteSaved: "ରକ୍ଷା କରାଯାଇଥିବା ଖାଦ୍ୟ",
    recipesReady: "ପ୍ରସ୍ତୁତ ରେସିପି",
    ecoScore: "ପରିବେଶ ସ୍କୋର",
    dietPreference: "ଖାଦ୍ୟ ପସନ୍ଦ",
    cuisineStyle: "ରନ୍ଧନ ଶୈଳୀ",
    cookingTime: "ରୋଷେଇ ସମୟ",
    searchPlaceholder: "ସାମଗ୍ରୀ, ରେସିପି, ମସଲା ଖୋଜନ୍ତୁ...",
    saveChanges: "ସେଭ୍ କରନ୍ତୁ",
    quickAction: "ତୁରନ୍ତ କାର୍ଯ୍ୟ",
    askChefAnything: "ଚେଫ୍‌ଙ୍କୁ ଯାହା ପଚାରନ୍ତୁ...",
    startLiveVoice: "ଭଏସ୍ କଲ୍ ଆରମ୍ଭ କରନ୍ତୁ",
    generateVideo: "କୁକିଂ ଭିଡିଓ ତିଆରି କରନ୍ତୁ",
    aiPoweredBy: "ଗୁଗୁଲ୍ ଜେମିନି ୩.୧ ପ୍ରୋ ଓ ଭିଓ ୩ ଦ୍ୱାରା ପରିଚାଳିତ",
  },
  as: {
    appName: "ফ্ৰিজ-টু-ফিষ্ট",
    appSubtitle: "AI ৰন্ধন সহযোগী আৰু জিৰো-ৱেষ্ট প্লেনাৰ",
    dashboard: "ডেশ্ববৰ্ড",
    scanCapture: "স্কেন আৰু ফটো তোলক",
    fridgeStock: "ফ্ৰিজৰ সামগ্ৰী",
    chefRecipes: "শ্বেফ ৰেচিপি",
    mealPlanner: "মিল প্লেনাৰ",
    geminiChatbot: "জেমিনি চেটবট",
    liveVoiceAssistant: "লাইভ ভইচ সহায়ক",
    veoVideoStudio: "ভিঅ' ৩ ভিডিঅ' ষ্টুডিঅ'",
    nutritionAnalytics: "পুষ্টি আৰু বিশ্লেষণ",
    foodWasteImpact: "খাদ্য অপচয় ৰোধ",
    kitchenSettings: "ৰান্ধনিশালৰ ছেটিংছ",
    aboutDocs: "বিৱৰণ আৰু ডক্স",
    generateRecipes: "AI ৰেচিপি প্ৰস্তুত কৰক",
    scanFridgeNow: "ফ্ৰিজ স্কেন কৰক",
    addIngredient: "সামগ্ৰী যোগ কৰক",
    itemsInFridge: "ফ্ৰিজৰ মুঠ সামগ্ৰী",
    wasteSaved: "সংৰক্ষিত খাদ্য",
    recipesReady: "প্ৰস্তুত ৰেচিপি",
    ecoScore: "পৰিৱেশ স্ক'ৰ",
    dietPreference: "খাদ্যৰ পছন্দ",
    cuisineStyle: "ৰন্ধনশৈলী",
    cookingTime: "ৰন্ধাৰ সময়",
    searchPlaceholder: "সামগ্ৰী, ৰেচিপি, মচলা সন্ধান কৰক...",
    saveChanges: "সংৰক্ষণ কৰক",
    quickAction: "দ্ৰুত কাৰ্য",
    askChefAnything: "শ্বেফক যিকোনো কথা সোধক...",
    startLiveVoice: "ভইচ কল আৰম্ভ কৰক",
    generateVideo: "ৰন্ধা ভিডিঅ' বনাওক",
    aiPoweredBy: "গুগল জেমিনি ৩.১ প্ৰ' আৰু ভিঅ' ৩ সমৰ্থিত",
  },
  ur: {
    appName: "فریج ٹو فیسٹ",
    appSubtitle: "AI باورچی خانہ کا معاون اور زیرو ویسٹ پلانر",
    dashboard: "ڈیش بورڈ",
    scanCapture: "اسکین اور تصویر لیں",
    fridgeStock: "فریج کا سامان",
    chefRecipes: "شیف کی ترکیبیں",
    mealPlanner: "کھانے کا منصوبہ",
    geminiChatbot: "جیمنی چیٹ بوٹ",
    liveVoiceAssistant: "لائیو وائس اسسٹنٹ",
    veoVideoStudio: "ویو 3 ویڈیو اسٹوڈیو",
    nutritionAnalytics: "غذائیت اور اعداد و شمار",
    foodWasteImpact: "کھانے کا بچاؤ",
    kitchenSettings: "کچن سیٹنگز",
    aboutDocs: "معلومات اور دستاویزات",
    generateRecipes: "AI ترکیبیں بنائیں",
    scanFridgeNow: "فریج ابھی اسکین کریں",
    addIngredient: "اشیاء شامل کریں",
    itemsInFridge: "فریج میں موجود اشیاء",
    wasteSaved: "بچایا گیا کھانا",
    recipesReady: "تیار ترکیبیں",
    ecoScore: "ماحولیاتی اسکور",
    dietPreference: "غذائی ترجیح",
    cuisineStyle: "کھانے کا انداز",
    cookingTime: "پکانے کا وقت",
    searchPlaceholder: "اشیاء، ترکیبیں، مصالحے تلاش کریں...",
    saveChanges: "محفوظ کریں",
    quickAction: "فوری کارروائی",
    askChefAnything: "شیف سے کچھ بھی پوچھیں...",
    startLiveVoice: "وائس کال شروع کریں",
    generateVideo: "کوکنگ ویڈیو بنائیں",
    aiPoweredBy: "گوگل جیمنی 3.1 پرو اور ویو 3 کے ذریعے تقویت یافتہ",
  },
  sa: {
    appName: "शीतकम-भोज्यम्",
    appSubtitle: "AI पाकशैली सहायकः अपव्यय-रहित योजनाकारः च",
    dashboard: "नियन्त्रणफलकम्",
    scanCapture: "स्कैन चित्रग्रहणम् च",
    fridgeStock: "शीतके विद्यमानवस्तूनि",
    chefRecipes: "सूपकार पाकविधयः",
    mealPlanner: "भोजन योजना",
    geminiChatbot: "जेमिनी सम्भाषकः",
    liveVoiceAssistant: "सजीव वाणी सहायकः",
    veoVideoStudio: "विओ ३ दृश्य-चित्रालयः",
    nutritionAnalytics: "पोषकतत्त्वानि विश्लेषणम् च",
    foodWasteImpact: "अन्नसंरक्षण प्रभावः",
    kitchenSettings: "पाकशाला विन्यासाः",
    aboutDocs: "परिचयः विवरणी च",
    generateRecipes: "AI पाकविधिं रचयतु",
    scanFridgeNow: "शीतकं पश्यतु",
    addIngredient: "सामग्रीं योजयतु",
    itemsInFridge: "शीतके वस्तूनि",
    wasteSaved: "संरक्षितम् अन्नम्",
    recipesReady: "सज्जाः विधयः",
    ecoScore: "पर्यावरण प्राप्ताङ्कः",
    dietPreference: "आहार प्राधान्यता",
    cuisineStyle: "पाकशास्त्र शैली",
    cookingTime: "पाककालः",
    searchPlaceholder: "द्रव्याणि, पाकाः, उपस्कराः अन्विष्यन्तु...",
    saveChanges: "रक्षतु",
    quickAction: "शीघ्र कार्यम्",
    askChefAnything: "सूपकाराय किञ्चित् पृच्छतु...",
    startLiveVoice: "सजीव वाणी सम्भाषणम्",
    generateVideo: "पाक-दृश्यचित्रं रचयतु",
    aiPoweredBy: "गूगल जेमिनी ३.१ प्रो विओ ३ च चालितम्",
  },
};

interface LanguageContextType {
  language: IndianLanguageCode;
  setLanguage: (lang: IndianLanguageCode) => void;
  currentLangMeta: LanguageMeta;
  t: TranslationDictionary;
  supportedLanguages: LanguageMeta[];
  isLanguageModalOpen: boolean;
  setIsLanguageModalOpen: (open: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<IndianLanguageCode>(() => {
    try {
      const saved = localStorage.getItem("fridge_to_feast_language");
      if (saved && TRANSLATIONS[saved as IndianLanguageCode]) {
        return saved as IndianLanguageCode;
      }
    } catch {
      // ignore
    }
    return "en";
  });

  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  const setLanguage = (lang: IndianLanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("fridge_to_feast_language", lang);
    } catch {
      // ignore
    }
  };

  const currentLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        currentLangMeta,
        t,
        supportedLanguages: SUPPORTED_LANGUAGES,
        isLanguageModalOpen,
        setIsLanguageModalOpen,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
