"""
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
            "content": "👨‍🍳 **Welcome to Fridge-to-Feast AI!**\n\nI have loaded your fridge stock. Ask any cooking question, scan ingredients, or tap the button below to listen with the **Web Speech API**!",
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
    clean_text = text.replace("*", "").replace("#", "").replace("`", "").strip()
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
                                "List all visible food items in JSON format: [{\"name\": \"...\", \"quantity\": \"...\", \"category\": \"...\"}]"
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
