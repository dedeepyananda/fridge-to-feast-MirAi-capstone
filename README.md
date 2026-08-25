# Fridge-to-Feast AI 🍳
### Smart Recipe Generator & Food Waste Reducer
*MirAI School of Technology – Final AI Capstone Project (3rd Year CSE)*
APP link: https://fridge-to-feast-ai.ai.studio
[![Streamlit App](https://static.streamlit.io/badges/streamlit_badge_black_white.svg)](https://streamlit.io)
[![Gemini 3.7 Flash](https://img.shields.io/badge/AI-Gemini%203.7%20Flash-blue.svg)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

---

## 📌 Problem Statement
Millions of tons of edible food are wasted globally every year because households do not know how to combine disparate, perishable refrigerator leftovers into complete, appetizing meals. This leads to preventable environmental damage and unnecessary grocery spending.

## 💡 Solution
**Fridge-to-Feast AI** allows users to simply snap or upload a photograph of their refrigerator or pantry shelves. Powered by **Google Gemini Vision AI**, the application instantly extracts visible ingredients with confidence scores, loads them into an interactive Pandas DataFrame editor, and generates 3 tailored zero-waste recipes aligned with dietary, cuisine, and time preferences.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[User Camera / Image Upload] -->|Raw Image Bytes| B[Streamlit Web App]
    B -->|Base64 Multimodal Payload| C[Gemini Vision AI Engine]
    C -->|Structured JSON Output| D[Ingredient Detection Parser]
    D -->|Populate| E[Interactive Pandas DataFrame Editor]
    E -->|User Edits & Custom Preferences| F[Gemini Recipe Recommendation Engine]
    F -->|3 Structured Recipes| G[Culinary Cards & Instructions]
    G -->|Ingredient Usage Analysis| H[Food Waste Reduction Score & Analytics]
    H -->|Metrics & Charts| I[User Dashboard]
```

---

## ✨ Key Features
- **Multimodal Ingredient Recognition**: Upload fridge images (`JPG`, `PNG`, `WEBP`) or capture directly via live webcam.
- **Editable Pandas DataFrame**: Interactive `st.data_editor` allows adding, deleting, and modifying quantities before cooking.
- **Customizable Recipe Engine**: Choose diet (Vegetarian, Vegan, High Protein), cuisine (Indian, Italian, Chinese, etc.), maximum cooking time, and allergen avoidances.
- **Food Waste Reduction Score (0–100%)**: Evaluates fridge ingredient utilization rates and calculates estimated ecological impact.
- **Analytics & Sustainability Hub**: Visualizes ingredient distributions, macronutrients, and practical food storage preservation tips.

---

## 🛠️ Technology Stack
- **Frontend & Dashboard**: Streamlit (Python) / Modern React Dashboard
- **Computer Vision & AI**: Google Gemini 3.7 Flash (`@google/genai` & `google-genai` Python SDK)
- **Data Analysis**: Pandas, Matplotlib
- **Deployment**: Streamlit Community Cloud / Cloud Run

---

## 📂 Project Directory Structure

```text
fridge-to-feast/
│
├── app.py                      # Main Streamlit Application Entrypoint
├── requirements.txt            # Python Dependencies
├── README.md                   # Project Documentation & Architecture
├── .env.example                # Environment Variable Template
├── .gitignore                  # Git Ignore Rules
│
└── utils/
    ├── __init__.py             # Python Package Init
    ├── gemini_helper.py        # Gemini Vision API Client & Image Processing
    ├── recipe_helper.py        # Recipe Generation & Waste Score Engine
    └── analytics.py            # Pandas Data Transformations & Chart Helpers
```

---

## 🚀 How to Run Locally

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/fridge-to-feast-ai.git
cd fridge-to-feast-ai
```

### 2. Create and Activate Virtual Environment
```bash
# Linux/macOS
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your Gemini API Key in `.env`:
```env
GEMINI_API_KEY="your_actual_gemini_api_key"
```

### 5. Launch the Streamlit App
```bash
streamlit run app.py
```
Open your browser at `http://localhost:8501`.

---

## ☁️ Deployment to Streamlit Community Cloud
1. Push this repository to GitHub.
2. Visit [share.streamlit.io](https://share.streamlit.io) and log in with GitHub.
3. Select your repository, branch (`main`), and entrypoint (`app.py`).
4. In **Advanced Settings > Secrets**, configure:
```toml
GEMINI_API_KEY = "your_gemini_api_key_here"
```
5. Click **Deploy**.

---

## 📊 MirAI Capstone Evaluation Rubric Alignment

| Rubric Criteria | Marks | Implementation in Fridge-to-Feast AI |
| :--- | :--- | :--- |
| **Technical Implementation** | 25 | Modular Python, `st.session_state`, `st.data_editor`, `st.form`, zero runtime crashes |
| **AI & Prompt Engineering** | 20 | Gemini 3.7 Flash multimodal vision, strict JSON schemas, anti-hallucination prompts |
| **UI/UX & Visualization** | 20 | Dark-theme UI, KPI metric cards, Matplotlib charts, step-by-step culinary expanders |
| **Deployment** | 15 | Streamlit Community Cloud & Cloud Run container ready |
| **GitHub Repository** | 10 | Clean repo structure, complete `.gitignore`, comprehensive README |
| **System Design** | 10 | Mermaid workflow diagram, data lifecycle, and sustainability formula |

---

## 👨‍💻 Author & Acknowledgments
- **Project**: MirAI School of Technology AI Capstone
- **Student**: 3rd Year Computer Science & Engineering
- **Model**: Google Gemini 3.7 Flash
