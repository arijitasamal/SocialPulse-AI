# SocialPulse AI — Social Sentiment Intelligence Platform
> **Tagline**: Turn conversations into clarity.

SocialPulse AI is a complete, production-ready full-stack sentiment intelligence engine built for enterprise diagnostics. It features a light, radiant visual identity ("Notion meets Linear") with frosted glass cards, custom dials, SVG sentiment pulse rings, and interactive 3D card flips.

---

## Portfolio Resume Highlights
* **Architected full-stack asynchronous pipelines** utilizing **FastAPI Background Tasks** to ingest high-volume social dataset files (CSV) and perform concurrent NLP feature extraction (polarity, subjectivity, emotion classification, keywords tokenization) storing aggregates to **MySQL/SQLAlchemy 2.0 ORM**.
* **Developed interactive glassmorphic web dashboards** with **React 18 + Vite, Tailwind CSS v3, Recharts, and Framer Motion**, incorporating custom SVG reputation dials, 3D card-flip single analysis engines, and live command palettes (Cmd+K).
* **Built a real-time terminal log viewer** leveraging **Server-Sent Events (SSE)** to stream machine learning model retraining logs line-by-line from backend execution threads back to the browser interface.

---

## System Architecture Diagram
```
                     +---------------------------------------+
                     |         Frontend (React + Vite)       |
                     | - Zustand: global state               |
                     | - Framer Motion: micro-animations     |
                     | - Recharts: responsive data graphs    |
                     +-------------------+-------------------+
                                         |
                       REST API Envelopes| SSE log streams
                                         v
                     +-------------------+-------------------+
                     |         Backend (Python FastAPI)      |
                     | - JWT Security & Bcrypt hashes        |
                     | - Background Tasks: dataset parser    |
                     +-------------------+-------------------+
                                         |
                                         v
                     +-------------------+-------------------+
                     |           NLP & ML Pipeline           |
                     | - Step-based Cleaning, Normalization  |
                     | - TextBlob & SpaCy morphological tags  |
                     | - Scikit-learn Classifiers (LR/NB/SVM)|
                     +-------------------+-------------------+
                                         |
                                         v
                     +-------------------+-------------------+
                     |        Storage Engine (SQLite/MySQL)  |
                     | - SQLAlchemy 2.0 ORM base classes     |
                     +---------------------------------------+
```

---

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js v18+

### 1. Database & Backend Configuration
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install Python packages:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy environment settings:
   ```bash
   cp .env.example .env
   ```
4. Pre-train the ML models:
   ```bash
   python -m backend.ml.train
   ```
5. Run the FastAPI development server:
   ```bash
   python -m backend.app.main
   ```
   *API Swagger Docs will be available at: [http://localhost:8000/docs](http://localhost:8000/docs)*

### 2. Frontend Configuration
1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Copy environment settings:
   ```bash
   cp .env.example .env
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
   *Dashboard Workspace will open at: [http://localhost:5173](http://localhost:5173)*

### 3. Docker Compose Orchestration
For a zero-configuration start containing pre-seeded MySQL 8 databases, run:
```bash
docker-compose up --build
```
This boots database containers, runs migrations, and starts all servers on port bindings.

---

## Core Pages Walkthrough
1. **Landing** — Visual hero displaying live text sentiment test mockups.
2. **Dashboard** — Volume donuts, area timelines, and top keywords tags.
3. **Single Analysis** — Custom inputs triggering animated 9-step pipeline steppers and 3D card-flip results.
4. **Bulk Analysis** — Drag-and-drop CSV drop zones with row previews and progress bars.
5. **Analytics** Tab — Overview charts, timeline sheets, and Plutchik emotional share indexes.
6. **Brand Monitor** — Custom half-circle dials computing reputation levels of search terms.
7. **Model Comparison** — Accuracy bars comparing 5 models, clicking triggers confusion matrix matrices.
8. **Ingestion Manager** — Storage pruners and dataset sanitization panels.
9. **Admin Panel** — User role tables, audit records, and SSE terminal logs.
10. **Reports Archive** — History index compiling download keys to custom PDF report archives.
