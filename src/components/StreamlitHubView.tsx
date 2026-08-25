import React, { useState } from "react";
import {
  Code,
  Terminal,
  Download,
  Copy,
  Check,
  Play,
  FileText,
  Layers,
  Sparkles,
  ExternalLink,
  Bot,
  Volume2,
  Camera,
  Utensils,
  Cpu,
  Boxes,
  HelpCircle,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { speakWithWebSpeechAPI, MULTILINGUAL_VOICE_LANGUAGES } from "../utils/multilingualSpeech";

export const StreamlitHubView: React.FC = () => {
  const { currentLangMeta } = useLanguage();
  const [activeTab, setActiveTab] = useState<"overview" | "code" | "simulator" | "deploy">("overview");
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [simulatorLang, setSimulatorLang] = useState<string>("en");
  const [simChat, setSimChat] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "👨‍🍳 **Welcome to Fridge-to-Feast AI (Streamlit Edition)!**\n\nThis interactive preview demonstrates how the Python Streamlit app executes using `st.chat_message`, `st.sidebar`, and the Web Speech API component.",
    },
  ]);
  const [simInput, setSimInput] = useState<string>("");
  const [isSimSpeaking, setIsSimSpeaking] = useState<boolean>(false);

  const STREAMLIT_CODE = `"""
Fridge-to-Feast AI: Smart Recipe Generator & Multilingual Voice Kitchen Assistant
Streamlit Edition with Web Speech API
"""

import streamlit as st
import os
import json

# Configure Streamlit Page
st.set_page_config(
    page_title="Fridge-to-Feast AI",
    page_icon="🍳",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Optional Google GenAI SDK import
try:
    from google import genai
    from google.genai import types
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

# API Key handling
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
if not GEMINI_API_KEY and hasattr(st, "secrets") and "GEMINI_API_KEY" in st.secrets:
    GEMINI_API_KEY = st.secrets["GEMINI_API_KEY"]

LANGUAGES = {
    "en-US": {"name": "English", "flag": "🇺🇸"},
    "hi-IN": {"name": "Hindi (हिन्दी)", "flag": "🇮🇳"},
    "te-IN": {"name": "Telugu (తెలుగు)", "flag": "🇮🇳"},
    "ta-IN": {"name": "Tamil (தமிழ்)", "flag": "🇮🇳"},
    "kn-IN": {"name": "Kannada (ಕನ್ನಡ)", "flag": "🇮🇳"},
    "ml-IN": {"name": "Malayalam (മലയാളം)", "flag": "🇮🇳"},
    "bn-IN": {"name": "Bengali (বাংলা)", "flag": "🇮🇳"},
    "es-ES": {"name": "Spanish (Español)", "flag": "🇪🇸"},
    "fr-FR": {"name": "French (Français)", "flag": "🇫🇷"},
}

ROLES = {
    "chef": {"name": "Master Chef Gemini", "icon": "👨‍🍳"},
    "waste_master": {"name": "Zero-Waste Eco Chef", "icon": "🌱"},
    "nutritionist": {"name": "Nutritional Coach", "icon": "🥗"},
    "speed_cook": {"name": "15-Min Quick Cook", "icon": "⚡"},
}

# State initialization
if "ingredients" not in st.session_state:
    st.session_state.ingredients = [
        {"name": "Tomatoes", "quantity": "3 pcs", "category": "Vegetables"},
        {"name": "Eggs", "quantity": "4 pcs", "category": "Protein"},
        {"name": "Cheddar Cheese", "quantity": "100g", "category": "Dairy"},
        {"name": "Bell Pepper", "quantity": "1 pc", "category": "Vegetables"},
        {"name": "Onion", "quantity": "2 pcs", "category": "Vegetables"},
        {"name": "Milk", "quantity": "200 ml", "category": "Dairy"},
    ]

if "chat_messages" not in st.session_state:
    st.session_state.chat_messages = [
        {
            "role": "assistant",
            "content": "👨‍🍳 **Welcome to Fridge-to-Feast AI!**\\n\\nI have loaded your fridge stock. Ask any cooking question, scan ingredients, or tap the button below to listen with the **Web Speech API**!",
        }
    ]

def get_gemini_client():
    if not GENAI_AVAILABLE:
        return None
    api_key = GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    return genai.Client(api_key=api_key)

def render_speech_button(text: str, lang_code: str = "en-US"):
    clean_text = text.replace("*", "").replace("#", "").replace("\`", "").strip()
    safe_text = json.dumps(clean_text)
    html_code = f"""
    <div style="margin: 6px 0;">
        <button onclick="
            if ('speechSynthesis' in window) {{
                window.speechSynthesis.cancel();
                var u = new SpeechSynthesisUtterance({safe_text});
                u.lang = '{lang_code}';
                window.speechSynthesis.speak(u);
            }} else {{
                alert('Web Speech API is not supported in this browser.');
            }}
        " style="
            background: linear-gradient(135deg, #10b981, #059669);
            color: #022c22;
            border: none;
            padding: 8px 16px;
            font-size: 13px;
            font-weight: bold;
            border-radius: 8px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        ">
            🔊 Read Aloud (Web Speech API)
        </button>
        <button onclick="window.speechSynthesis.cancel();" style="
            background: #ef4444;
            color: white;
            border: none;
            padding: 8px 12px;
            font-size: 13px;
            font-weight: bold;
            border-radius: 8px;
            cursor: pointer;
            margin-left: 6px;
        ">
            ⏹ Stop
        </button>
    </div>
    """
    st.components.v1.html(html_code, height=45)

# ================= SIDEBAR =================
with st.sidebar:
    st.title("🍳 Fridge-to-Feast AI")
    st.caption("Smart Recipe Generator & Voice Assistant")
    st.divider()
    
    # Navigation options
    nav = st.radio(
        "Navigation",
        ["Dashboard", "Scan Fridge", "Recipe Generator", "Voice Chatbot", "Sustainability & Waste"],
        index=0
    )
    
    st.divider()
    selected_lang = st.selectbox(
        "Voice Language",
        options=list(LANGUAGES.keys()),
        format_func=lambda x: f"{LANGUAGES[x]['flag']} {LANGUAGES[x]['name']}",
        index=0
    )

    st.divider()
    if not GEMINI_API_KEY:
        st.info("💡 Enter GEMINI_API_KEY below or set it in your environment.")
        api_input = st.text_input("Gemini API Key", type="password")
        if api_input:
            GEMINI_API_KEY = api_input
            st.success("API key set for this session!")

# ================= 1. DASHBOARD =================
if nav == "Dashboard":
    st.header("🏠 Smart Fridge Dashboard")
    st.markdown("Your current fridge inventory and kitchen metrics:")
    
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        st.metric("Total Items", len(st.session_state.ingredients))
    with col2:
        st.metric("Waste Score", "94 / 100", "+5%")
    with col3:
        st.metric("CO₂ Saved", "3.8 kg")
    with col4:
        st.metric("Language", LANGUAGES[selected_lang]["name"])
        
    st.divider()
    st.subheader("🥦 Fridge Inventory")
    
    cols = st.columns(3)
    for idx, item in enumerate(st.session_state.ingredients):
        col_target = cols[idx % 3]
        with col_target:
            with st.container(border=True):
                st.markdown(f"**{item['name']}**")
                st.caption(f"{item['category']} • {item['quantity']}")
                if st.button(f"Remove", key=f"del_{idx}"):
                    st.session_state.ingredients.pop(idx)
                    st.rerun()

    st.divider()
    st.subheader("➕ Add New Ingredient")
    c1, c2, c3, c4 = st.columns([3, 2, 2, 1])
    with c1:
        new_name = st.text_input("Item Name", placeholder="e.g., Spinach, Chicken, Milk")
    with c2:
        new_qty = st.text_input("Quantity", placeholder="e.g., 200g, 2 pcs")
    with c3:
        new_cat = st.selectbox("Category", ["Vegetables", "Fruits", "Dairy", "Protein", "Other"])
    with c4:
        st.write("")
        st.write("")
        if st.button("Add Item", use_container_width=True):
            if new_name.strip():
                st.session_state.ingredients.append({"name": new_name.strip(), "quantity": new_qty.strip() or "1 unit", "category": new_cat})
                st.success(f"Added {new_name}!")
                st.rerun()

# ================= 2. SCAN FRIDGE =================
elif nav == "Scan Fridge":
    st.header("📸 Scan Your Fridge")
    st.markdown("Upload a photo or capture via camera:")
    
    tab1, tab2 = st.tabs(["📁 Upload Photo", "📷 Live Camera"])
    img = None
    with tab1:
        uploaded = st.file_uploader("Upload fridge photo...", type=["jpg", "jpeg", "png", "webp"])
        if uploaded:
            img = uploaded
            st.image(uploaded, width=400)
    with tab2:
        camera = st.camera_input("Snap photo of open fridge")
        if camera:
            img = camera

    if img is not None:
        if st.button("🔍 Detect Ingredients with Gemini Vision", type="primary"):
            with st.spinner("Analyzing ingredients..."):
                client = get_gemini_client()
                if client:
                    try:
                        res = client.models.generate_content(
                            model="gemini-2.5-flash",
                            contents=[
                                types.Part.from_bytes(data=img.getvalue(), mime_type="image/jpeg"),
                                "List all visible food items in JSON format: [{\\"name\\": \\"...\\", \\"quantity\\": \\"...\\", \\"category\\": \\"...\\"}]"
                            ]
                        )
                        st.json(res.text)
                    except Exception as e:
                        st.error(f"Error: {e}")
                else:
                    st.info("Added simulated detected ingredients (Connect GEMINI_API_KEY for live vision):")
                    st.session_state.ingredients.extend([
                        {"name": "Fresh Spinach", "quantity": "1 bunch", "category": "Vegetables"},
                        {"name": "Mushrooms", "quantity": "200g", "category": "Vegetables"}
                    ])
                    st.success("Added 2 items to inventory!")
                    st.rerun()

# ================= 3. RECIPE GENERATOR =================
elif nav == "Recipe Generator":
    st.header("🍲 AI Recipe Generator")
    st.markdown("Generate recipes utilizing items in your fridge:")
    
    c1, c2, c3 = st.columns(3)
    with c1:
        cuisine = st.selectbox("Cuisine", ["Any / Fusion", "Indian", "Italian", "Mexican", "Asian"])
    with c2:
        diet = st.selectbox("Diet", ["Any Diet", "Vegetarian", "Vegan", "High-Protein", "Keto"])
    with c3:
        max_time = st.slider("Max Time (minutes)", 10, 60, 25, 5)

    if st.button("✨ Generate Zero-Waste Recipe", type="primary"):
        with st.spinner("Chef Gemini is cooking up recipes..."):
            stock = [i["name"] for i in st.session_state.ingredients]
            prompt = f"Create a delicious zero-waste recipe using mainly: {', '.join(stock)}. Cuisine: {cuisine}, Diet: {diet}, Time: {max_time}m. Language: {LANGUAGES[selected_lang]['name']}."
            client = get_gemini_client()
            if client:
                try:
                    res = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
                    recipe_text = res.text
                except Exception as e:
                    recipe_text = f"Error: {e}"
            else:
                recipe_text = f"""### 🧀 Quick Cheddar & Veggie Frittata
- **Time:** 15 mins
- **Ingredients Used:** {', '.join(stock[:4])}
1. Whisk eggs with salt and pepper.
2. Sauté chopped onions and bell peppers in a skillet.
3. Pour egg mix and sprinkle grated cheese on top.
4. Cook for 6-8 minutes until golden!"""
            
            st.markdown(recipe_text)
            render_speech_button(recipe_text, selected_lang)

# ================= 4. VOICE CHATBOT =================
elif nav == "Voice Chatbot":
    st.header("💬 Gemini Multilingual Voice Assistant")
    st.markdown(f"Voice & Chat assistant active in **{LANGUAGES[selected_lang]['name']}**.")
    
    role = st.radio(
        "Choose AI Persona",
        list(ROLES.keys()),
        format_func=lambda x: f"{ROLES[x]['icon']} {ROLES[x]['name']}",
        horizontal=True
    )
    
    for msg in st.session_state.chat_messages:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])
            if msg["role"] == "assistant":
                render_speech_button(msg["content"], selected_lang)

    if user_q := st.chat_input("Ask any cooking question or recipe advice..."):
        st.session_state.chat_messages.append({"role": "user", "content": user_q})
        with st.chat_message("user"):
            st.markdown(user_q)
            
        with st.chat_message("assistant"):
            with st.spinner("Chef Gemini is thinking..."):
                client = get_gemini_client()
                stock = [i["name"] for i in st.session_state.ingredients]
                if client:
                    try:
                        res = client.models.generate_content(
                            model="gemini-2.5-flash",
                            contents=f"You are {ROLES[role]['name']}. Stock: {', '.join(stock)}. Answer in {LANGUAGES[selected_lang]['name']}: {user_q}"
                        )
                        reply = res.text
                    except Exception as e:
                        reply = f"Error: {e}"
                else:
                    reply = f"👨‍🍳 Based on your fridge items ({', '.join(stock[:3])}), you can make a quick stir-fry or frittata in under 15 minutes! Press 'Read Aloud' to hear this spoken."

                st.markdown(reply)
                render_speech_button(reply, selected_lang)
                st.session_state.chat_messages.append({"role": "assistant", "content": reply})

# ================= 5. SUSTAINABILITY =================
elif nav == "Sustainability & Waste":
    st.header("📊 Food Waste Reduction & Eco-Score")
    c1, c2, c3 = st.columns(3)
    with c1:
        st.metric("Waste Diverted", "14.2 kg", "+2.4 kg")
    with c2:
        st.metric("Water Saved", "1,840 Litres")
    with c3:
        st.metric("Grocery Savings", "$84.50")
    st.progress(0.94, text="Zero-Waste Index: 94%")
    st.info("💡 **Kitchen Tip:** Store herbs in a glass of water with stems submerged to keep them crisp for weeks!")
`;

  const REQUIREMENTS_TXT = `streamlit>=1.38.0
google-genai>=0.1.1
pillow>=10.0.0
gTTS>=2.5.1
`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(label);
    setTimeout(() => setCopiedFile(null), 2500);
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSimSpeak = (text: string) => {
    setIsSimSpeaking(true);
    speakWithWebSpeechAPI({
      text,
      language: simulatorLang,
      onStart: () => setIsSimSpeaking(true),
      onEnd: () => setIsSimSpeaking(false),
      onError: () => setIsSimSpeaking(false),
    });
  };

  const handleSimSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simInput.trim()) return;

    const userQ = simInput.trim();
    setSimInput("");
    setSimChat((prev) => [...prev, { role: "user", text: userQ }]);

    setTimeout(() => {
      let reply = `👨‍🍳 (Streamlit st.chat_message simulation): Based on your fridge ingredients, you can make a delicious dish! In Python Streamlit, this runs via \`client.models.generate_content(model="gemini-2.5-flash", contents="${userQ}")\`.`;
      if (simulatorLang === "hi") {
        reply = `👨‍🍳 (स्ट्रीमलिट प्रीव्यू): आपके प्रश्न "${userQ}" के लिए जेमिनी एआई ने स्वादिष्ट रेसिपी तैयार की है! वेब स्पीच एपीआई बटन दबाकर इसे हिंदी में सुनें।`;
      } else if (simulatorLang === "te") {
        reply = `👨‍🍳 (స్ట్రీమ్‌లిట్ ప్రివ్యూ): మీ ప్రశ్న "${userQ}" కోసం జెమిని రెసిపీ సిద్ధం చేసింది! వెబ్ స్పీచ్ API బటన్ నొక్కి తెలుగులో వినండి.`;
      }
      setSimChat((prev) => [...prev, { role: "assistant", text: reply }]);
      handleSimSpeak(reply);
    }, 600);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/80 via-slate-900 to-slate-900 border border-red-500/30 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/40 text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                Streamlit + Python Architecture
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
                Web Speech API Integrated
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30 text-xs font-semibold">
                Google GenAI SDK (`google-genai`)
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Streamlit Python Edition & Companion Hub
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              We have created a ready-to-deploy Python Streamlit application (<code className="text-red-300 font-mono bg-red-950/60 px-1.5 py-0.5 rounded border border-red-800/40">streamlit_app.py</code>) implementing the full Fridge-to-Feast AI suite, Gemini Vision camera scanning, and Web Speech API audio synthesis.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            <button
              onClick={() => handleDownload("streamlit_app.py", STREAMLIT_CODE)}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download streamlit_app.py</span>
            </button>
            <button
              onClick={() => handleDownload("requirements.txt", REQUIREMENTS_TXT)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-red-400" />
              <span>Download requirements.txt</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-6 border-t border-slate-800 overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "overview"
                ? "bg-red-500 text-white shadow-md shadow-red-500/20"
                : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Architecture & Overview</span>
          </button>
          <button
            onClick={() => setActiveTab("code")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "code"
                ? "bg-red-500 text-white shadow-md shadow-red-500/20"
                : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Python Source Code</span>
          </button>
          <button
            onClick={() => setActiveTab("simulator")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "simulator"
                ? "bg-red-500 text-white shadow-md shadow-red-500/20"
                : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Streamlit UI Simulator</span>
          </button>
          <button
            onClick={() => setActiveTab("deploy")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "deploy"
                ? "bg-red-500 text-white shadow-md shadow-red-500/20"
                : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Run & Deploy Guide</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Architecture Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="p-3 w-fit rounded-xl bg-red-500/10 text-red-400 border border-red-500/30">
                <Boxes className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Streamlit Framework Architecture</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Uses Streamlit's reactive session state (<code className="text-red-300">st.session_state</code>), sidebar navigation (<code className="text-red-300">st.sidebar</code>), and chat containers (<code className="text-red-300">st.chat_message</code>).
              </p>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="p-3 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <Volume2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Web Speech API in Streamlit</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Embedded via <code className="text-emerald-300">st.components.v1.html</code> to trigger client-side browser speech synthesis and SpeechRecognition without external binary audio lag.
              </p>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="p-3 w-fit rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/30">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Google GenAI SDK Integration</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Standardized on the official <code className="text-sky-300">google-genai</code> package for Gemini 2.5 Flash, Gemini Vision photo parsing, and multimodal reasoning.
              </p>
            </div>
          </div>

          {/* Quick Terminal Guide Box */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800/80 pb-3 font-sans">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-red-400" />
                <span className="font-bold text-white">Quick Start Terminal Commands</span>
              </div>
              <button
                onClick={() => handleCopy("pip install -r requirements.txt\nstreamlit run streamlit_app.py", "commands")}
                className="hover:text-white transition-all flex items-center gap-1 cursor-pointer"
              >
                {copiedFile === "commands" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === "commands" ? "Copied!" : "Copy Commands"}</span>
              </button>
            </div>
            <div className="space-y-2 text-slate-300">
              <p className="text-slate-500 font-sans"># 1. Install Streamlit and Gemini SDK</p>
              <p className="text-emerald-400 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                pip install -r requirements.txt
              </p>
              <p className="text-slate-500 font-sans"># 2. Set your Gemini API key</p>
              <p className="text-amber-300 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                export GEMINI_API_KEY="your_api_key_here"
              </p>
              <p className="text-slate-500 font-sans"># 3. Launch the Streamlit application</p>
              <p className="text-sky-400 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                streamlit run streamlit_app.py
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Full Python Source Code View */}
      {activeTab === "code" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-red-400" />
                <span>streamlit_app.py (Full Python Source Code)</span>
              </h3>
              <p className="text-xs text-slate-400">Complete, self-contained Python script with Web Speech API and Gemini GenAI SDK.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopy(STREAMLIT_CODE, "python_code")}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {copiedFile === "python_code" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === "python_code" ? "Copied Code" : "Copy Code"}</span>
              </button>
              <button
                onClick={() => handleDownload("streamlit_app.py", STREAMLIT_CODE)}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .py</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 overflow-x-auto max-h-[550px] font-mono text-xs text-slate-300 leading-relaxed shadow-inner">
            <pre>
              <code>{STREAMLIT_CODE}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Streamlit UI Simulator */}
      {activeTab === "simulator" && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/40">
                Streamlit v1.38 UI Simulation
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Experience how Streamlit's sidebar, widgets, and custom Web Speech API components function inside a browser session.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Speech Lang:</span>
              <select
                value={simulatorLang}
                onChange={(e) => setSimulatorLang(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
              >
                {MULTILINGUAL_VOICE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Streamlit Mock Window */}
          <div className="bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-4 min-h-[500px]">
            {/* Streamlit Sidebar Mock */}
            <div className="bg-slate-900/95 border-r border-slate-800 p-4 space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <span>🍳</span>
                <span>st.sidebar</span>
              </div>
              <div className="text-[11px] text-slate-400">Fridge-to-Feast AI (Streamlit)</div>
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-[11px] font-semibold text-slate-300">st.radio ("Navigation")</div>
                <div className="space-y-1 text-xs">
                  <div className="p-1.5 rounded bg-red-500/20 text-red-300 font-bold border border-red-500/30">
                    💬 Voice Chatbot
                  </div>
                  <div className="p-1.5 rounded text-slate-400 hover:text-slate-200">
                    🏠 Dashboard & Stock
                  </div>
                  <div className="p-1.5 rounded text-slate-400 hover:text-slate-200">
                    📸 Scan Fridge
                  </div>
                  <div className="p-1.5 rounded text-slate-400 hover:text-slate-200">
                    🍲 Recipe Generator
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-3 border-t border-slate-800">
                <div className="text-[11px] font-semibold text-slate-300">st.selectbox ("Language")</div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800 text-xs text-emerald-400 font-mono">
                  {MULTILINGUAL_VOICE_LANGUAGES.find((l) => l.code === simulatorLang)?.name || "English"} ({simulatorLang})
                </div>
              </div>
            </div>

            {/* Streamlit Main Body Mock */}
            <div className="md:col-span-3 p-5 flex flex-col justify-between space-y-4 bg-slate-950">
              <div className="space-y-4 overflow-y-auto max-h-[380px] pr-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h2 className="text-base font-bold text-white">st.header("💬 Gemini Multilingual Voice Assistant")</h2>
                  <span className="text-[10px] text-slate-500 font-mono">Streamlit App Mode</span>
                </div>

                {simChat.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-slate-800 text-white ml-8"
                        : "bg-slate-900 border border-slate-800 text-slate-200 mr-8"
                    }`}
                  >
                    <div className="font-bold text-[11px] mb-1 text-red-400">
                      {msg.role === "user" ? "👤 st.chat_message('user')" : "🤖 st.chat_message('assistant')"}
                    </div>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                    {msg.role === "assistant" && (
                      <div className="mt-3 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleSimSpeak(msg.text)}
                          className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Read Aloud (Web Speech API)</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSimSend} className="flex gap-2 pt-2 border-t border-slate-800">
                <input
                  type="text"
                  value={simInput}
                  onChange={(e) => setSimInput(e.target.value)}
                  placeholder="st.chat_input('Ask in any language...')"
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs cursor-pointer shadow"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Run & Deploy Guide */}
      {activeTab === "deploy" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-red-400" />
              <span>Deploying Your Streamlit App</span>
            </h3>
            <div className="space-y-4 text-xs text-slate-300">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-white text-sm">Option A: Streamlit Community Cloud (Free 1-Click Hosting)</h4>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                  <li>Push your files (<code className="text-red-300">streamlit_app.py</code> and <code className="text-red-300">requirements.txt</code>) to a GitHub repository.</li>
                  <li>Go to <a href="https://share.streamlit.io" target="_blank" rel="noreferrer" className="text-sky-400 underline">share.streamlit.io</a> and connect your GitHub account.</li>
                  <li>Select your repo and set the main file path to <code className="text-emerald-400">streamlit_app.py</code>.</li>
                  <li>In <strong>Advanced Settings &gt; Secrets</strong>, add your API key: <code className="text-amber-300">GEMINI_API_KEY = "your-key"</code>.</li>
                  <li>Click <strong>Deploy</strong> — your Streamlit application will be live globally!</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-white text-sm">Option B: Local Machine Execution</h4>
                <pre className="bg-slate-900 p-3 rounded-lg text-emerald-400 font-mono">
pip install streamlit google-genai pillow gTTS
streamlit run streamlit_app.py
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
