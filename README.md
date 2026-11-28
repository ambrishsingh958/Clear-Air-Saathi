# ClearAir Saathi

> **"Every Breath Matters. Every Choice Counts."**  
> *A GenAI-powered assistant and environmental community platform helping families and neighborhoods navigate severe winter smog and urban air pollution.*

---

## Overview

**ClearAir Saathi** doesn't just tell people that air pollution is dangerous—it tells them **what they can do today**, **why it matters**, and **how their everyday choices create a measurable difference**.

Built with **React 19, TypeScript, Tailwind CSS v4, Node.js/Express, Recharts, and Google Gemini AI**, ClearAir Saathi combines:
1. **Winter Smog & Family Air-Quality Assistant** (Indian CPCB NAQI 0–500 dashboard, Gemini AI 7-part action plans, personalized daily routines, indoor air hacks, sustainable travel planner, and impact calculator).
2. **Environmental Social Network & News Portal** (community feed, 24-hour stories, *"THE LATEST – Clean Air News"* with Gemini AI News Explainer, local pollution reporting, gamified challenges, and moderation tools).

---

## Key Features

### 1. Core Smog & Family Assistant
- **Home & CPCB AQI Dashboard**: Tracks AQI (`0–500` Indian CPCB NAQI), `PM2.5`, `PM10`, `NO₂`, `SO₂`, `CO`, `O₃`, temperature, humidity, and wind speed with 12-hour and 7-day Recharts visualizations and an 8-city overview.
- **Direct Impact Action Hub**: Connects **Low-Emission Daily Routines**, **Indoor Air Quality Hacks**, and **Sustainable Travel Alternatives** directly to reduced peak-hour exposure and estimated CO₂ savings.
- **AI Smog Assistant (Gemini API)**: Grounded in the user's city, lifestyle, family composition (children/elderly), and current readings—structuring every answer into 7 clear sections (*Situation analysis, Recommended action, Why it matters, Expected benefit, Practical implementation, Measurable environmental impact, Important precautions*).
- **My Clean Air Daily Plan**: Morning, Afternoon, Evening, and Night routines with AI/adaptive generation, inline editing, custom activity creation, and progress tracking.
- **Breathe Better at Home**: Free, Low-Cost, and Investment-Based indoor air solutions, interactive household checklist, and explicit warnings against unsafe ozone generators.
- **Travel Green & My Green Impact**: Multi-modal commute comparison (Metro, Bus, Walking, Cycling, Carpooling, EV) with transparent CO₂/cost estimates, weekly/monthly charts, and achievement badges.

### 2. Environmental Social Network & News
- **Community Feed & Stories**: Create posts across 7 categories with image uploads, optional city/locality sharing, optional official AQI context badges, an embedded **Gemini AI Writing Assistant**, likes, nested comments/replies, bookmarks, shares, and 24-hour Stories.
- **THE LATEST – Clean Air News**: Verified environmental news feed (GNews / NewsAPI with clearly labeled Sample News fallback), 8 category filters, search, and **"Understand This News with AI"** in 3 modes (*Simple Explanation*, *Detailed Analysis*, *What Can I Do About It?*).
- **Report Local Pollution**: Voluntary citizen reporting for visible smoke, garbage burning, construction dust, and traffic/industrial emissions—with reporter privacy protection and explicit unverified-observation labeling.
- **Communities, Challenges, Messaging & Moderation**: Join/create clean-air groups, earn points & badges in challenges, 1-on-1 private messaging with block controls, and a Safety & Moderation dashboard.

---

## Indian CPCB AQI Standard

| AQI Range | Category | Health Impact |
| :--- | :--- | :--- |
| **0–50** | Good | Minimal impact |
| **51–100** | Satisfactory | Minor breathing discomfort to sensitive people |
| **101–200** | Moderate | Discomfort to people with lung, asthma, and heart conditions |
| **201–300** | Poor | Breathing discomfort to most people on prolonged exposure |
| **301–400** | Very Poor | Respiratory illness on prolonged exposure |
| **401–500** | Severe | Affects healthy people & seriously impacts existing conditions |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons, Vite 7 (with `React.lazy` route splitting & `manualChunks`)
- **Backend:** Node.js, Express, `@google/genai` (Gemini API), HMAC-SHA256 session tokens, sliding-window rate limiting
- **Testing:** Node.js `node:test` (unit & security tests) + Vitest & React Testing Library (UI tests)

---

## Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/ambrishsingh958/Clear-Air-Saathi.git
cd Clear-Air-Saathi
npm install
```

### 2. Configure Environment Variables (Optional for Demo Mode)
Copy `.env.example` to `.env` and add your keys (all API keys stay strictly on the Node.js backend):
```bash
cp .env.example .env
```
- `GEMINI_API_KEY` — Enables live Gemini AI responses, routine generation, news explainers, and writing assistant.
- `WAQI_API_TOKEN` or `OPENAQ_API_KEY` — Enables live AQI station feeds.
- `GNEWS_API_KEY` or `NEWSAPI_KEY` — Enables live environmental news.
- `GOOGLE_MAPS_API_KEY` — Enables live driving distance/duration in Travel Green.

> **Demo Mode:** If API keys are omitted, ClearAir Saathi automatically runs in clearly labeled **Demo / Sample Mode**—never presenting sample data as live sensor readings.

### 3. Run Development Server
```bash
npm run dev
```
- **Frontend:** http://localhost:5173/
- **Backend API:** http://localhost:3001

### 4. Run Checks, Tests & Production Build
```bash
npm run typecheck   # TypeScript verification
npm test            # Backend unit, CPCB, AI & security tests
npm run test:ui     # Vitest + React Testing Library UI tests
npm run build       # Optimized production bundle
```

---

## Security & Privacy Highlights

- All secret API keys are stored strictly on the Node.js backend—never exposed to client bundles.
- HMAC-SHA256 session verification with ownership and moderator role checks on mutations.
- Sliding-window rate limiting on AI and write endpoints.
- Image upload MIME-type/scheme validation and HTML bracket sanitization on user inputs.
- Citizen pollution reports protect reporter identity and exact GPS coordinates.

---

## License

Built for environmental impact and community clean-air empowerment.
