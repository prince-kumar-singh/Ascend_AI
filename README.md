# 🚀 Ascend AI - Intelligent Career Guidance & Learning Portal

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Gemini API](https://img.shields.io/badge/Google_Gemini_API-4285F4?style=for-the-badge&logo=google&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)

**Ascend AI** is an advanced, end-to-end Career Guidance and Learning Ecosystem. It uses established psychometric profiling to analyze user traits, connects to purpose-built external AI microservices to predict optimal career paths, and then generates fully personalized, interactive learning roadmaps to help users achieve those careers.

## ✨ Core Ecosystem Modules

### 1. Psychometric Assessment & AI Prediction 
- **🧠 Big Five Personality Test:** Integrated standard IPIP testing to gauge Extroversion, Neuroticism, Agreeableness, Conscientiousness, and Openness.
- **🎯 RIASEC (Holland Code) Scoring:** Evaluates fundamental career interests (Realistic, Investigative, Artistic, Social, Enterprising, Conventional).
- **🔮 Career Prediction Engine:** Proxies user data to an external data-science API (`shiv-fyp-codebase-final-api.onrender.com`) running on **FastAPI** to actively predict the absolute best tech career domain.

### 2. Personalized Learning & Daily Tracking (Phase 2)
- **📅 Daily Task Player:** Uses the **Google Gemini API** to generate focused 10-day learning curricula, broken down into bite-sized daily objectives.
- **💻 Integrated Code Challenges:** Features embedded code editors using **Monaco** (the VS Code engine) for interactive daily exercises without leaving the platform.
- **📊 Real-Time Progress Dashboards:** Tracks resource completion, code submissions, and assessment history seamlessly with MongoDB.

### 3. Interview Preparation Module
- **🎙️ AI Voice Interviews:** A dedicated module simulating real-world technical and HR interviews to prepare users for the hiring phase of their career transition.


---

## 🛠️ Tech Architecture

- **Frontend Configuration:** `React.js`, `Vite`, `Tailwind CSS`, `Monaco Editor`. Features robust state management across multiple complex workflows (Assessments -> Learning -> Interviews).
- **Backend Integrations:** `Node.js`, `Express.js`. Hand-coded secure proxy routes handling JWT authentication to interface securely with external data science scoring APIs and LLMs.
- **Databases & Event Handling:** `MongoDB/Mongoose` handles complex, nested document schemas for test scores and roadmap generation.
- **Microservices:** Communicates with dedicated remote Python instances for heavy ML workload handling (Ocean Scoring APIs, RIASEC Scoring APIs).

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB connection string
- A Google Gemini API Key

### Local Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/Ascend_AI.git
   cd Ascend_AI
