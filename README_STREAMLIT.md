# Fridge-to-Feast AI (Python Streamlit Edition)

Smart Recipe Generator, Food Waste Reducer & Multilingual Voice Kitchen Assistant powered by **Google Gemini API** (`google-genai` SDK) and the **Web Speech API**.

---

## 🚀 How to Run the Streamlit App

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Set Your Gemini API Key
```bash
# On Linux / macOS:
export GEMINI_API_KEY="your-gemini-api-key-here"

# On Windows (Command Prompt):
set GEMINI_API_KEY="your-gemini-api-key-here"

# On Windows (PowerShell):
$env:GEMINI_API_KEY="your-gemini-api-key-here"
```

### 3. Launch Streamlit
```bash
streamlit run streamlit_app.py
```

---

## 🌟 Key Features in Streamlit Edition
1. **Gemini Vision Fridge Scanner**: Upload or capture fridge photos using `st.camera_input` and `st.file_uploader`.
2. **Zero-Waste Recipe Generator**: Generates customized meals based strictly on available inventory.
3. **Multilingual Web Speech API Integration**: Embedded browser-native text-to-speech component supporting 15+ languages (English, Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Spanish, French, etc.) with real-time speed rate and pitch adjustment.
4. **4 AI Chef Personas**: Master Chef, Zero-Waste Eco Chef, Nutritional Coach, and 15-Minute Speed Cook.
5. **Sustainability & Waste Score Tracker**: Metrics for CO₂, water, and grocery savings.
