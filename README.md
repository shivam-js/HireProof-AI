<div align="center">

# HireProof AI

### Evidence-Backed Multi-Industry Talent Intelligence & Candidate Verification Platform

[![Live App](https://img.shields.io/badge/Live%20Demo-hireproof--ai.vercel.app-6366F1?style=for-the-badge)](https://hireproof-ai.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express%205-10B981?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-8B5CF6?style=for-the-badge)](LICENSE)

</div>

---

## About

**HireProof AI** is a full-stack, multi-industry AI hiring and candidate verification platform built for HR teams, talent acquisition leads, and hiring managers.

Modern recruiting suffers from two extremes: **legacy ATS tools** that reject qualified candidates over brittle keyword mismatches, and **black-box AI wrappers** that generate arbitrary scores without proof. HireProof AI bridges that gap by turning any Job Description (pasted text or uploaded PDF/DOCX) into a weighted competency rubric, running **hybrid vector + LLM semantic evaluation**, verifying external proof, redacting PII for **Blind Hiring**, and citing **verbatim evidence quotes** from every resume.

---

## Real-World Problem & Solution

| Hiring Challenge | How HireProof AI Solves It |
| :--- | :--- |
| **Brittle Keyword ATS Filtering** | Uses dense semantic vector embeddings + cosine similarity combined with weighted rubric scoring (`matchScore = rubric * 0.78 + semantic * 0.22`). |
| **Unexplained "Black-Box" AI Scores** | Every rubric criterion outputs a `0–100` score, concise reasoning, and a **verbatim `evidenceQuote`** pulled directly from the candidate's resume. |
| **Tech-Only Screening Tools** | Industry-agnostic engine supporting **Technology, Finance, Healthcare, Sales & Marketing, Operations & Supply Chain, Design & Creative, and HR & Legal**. |
| **Unconscious Screening Bias** | One-click **Blind Hiring Mode** scrubs candidate names, emails, phones, URLs, and educational institutions into a `redactedProfile`. |
| **Manual JD & Rubric Setup** | Upload a **JD PDF/DOCX** to auto-extract Title, Industry, Department, Location, Skills, and a weighted evaluation rubric. |

---

## System & AI/ML Architecture

```text
  [ Recruiter ]
       │
       ├──► Upload JD (PDF/DOCX) or Paste JD ──► jdExtractor + rubricGenerator ──► Job + Vector Embedding
       │
       └──► Upload Candidate Resume(s) ────────► NDJSON Stream (/upload-stream)
                                                      │
                    ┌─────────────────────────────────┼─────────────────────────────────┐
                    ▼                                 ▼                                 ▼
          [1. Document Parser]             [2. External Proof Engine]        [3. Hybrid AI Evaluator]
          • pdf-parse / pdfjs              • GitHub REST API                 • Groq / OpenAI Structured JSON
          • mammoth (DOCX)                 • Portfolio HTML (Cheerio)        • 256-dim / OpenAI Embeddings
          • Link & Metric Extraction       • Authenticity & Consistency      • Verbatim Evidence Citations
                    │                                 │                                 │
                    └─────────────────────────────────┴─────────────────────────────────┘
                                                      ▼
                               [ Candidate Dossier + Blind Mode + Radar Matrix ]
```

---

## Key Features

### 1. Multi-Industry Job Requisitions (`/dashboard/jobs`)
* Create roles across 8+ industries or upload a **JD PDF/DOCX** to auto-extract role metadata and generate a weighted scoring rubric.
* Set **Blind Screening** defaults per requisition and track applicant counts and average match scores.

### 2. Talent Pipeline & Live Streaming Screening (`/dashboard/candidates`)
* **Real-Time NDJSON Pipeline Stepper:** Watch resumes progress live through *Parsing Document → Vector Embedding → Verifying Proof → Scoring Rubric*.
* **Natural Language AI Search (`POST /api/candidates/search`):** Query your talent pool semantically (e.g., *"CFA financial modeling SQL"* or *"Clinical ICU Epic EHR"*).
* **Side-by-Side Radar Comparison:** Select 2–3 candidates to compare across 5 dimensions (*Role Match, Rubric Avg, Semantic Fit, Verification, Impact Signals*).
* **Slide-Over Candidate Dossier:** Inspect rubric breakdowns, verbatim resume quotes, quantified impact (`%`, `$`, `SLA`), certifications, GitHub/portfolio proof, and AI-generated interview questions.

### 3. Interview Scheduling, Outreach & Analytics (`/dashboard/shortlisted`, `/dashboard/reports`)
* Schedule interviews with date/time, interviewer name, and meeting links, automatically sending **branded HTML email invitations** via Resend.
* Track conversion funnel metrics (*Screened → Reviewed → Shortlisted → Interview Scheduled*) and export filtered pipelines to **CSV**.
* **Dual-Theme UI & Command Palette:** Switch seamlessly between **Midnight Velvet (Dark)** and **Warm Pearl (Light)** modes, or press `Ctrl+K` / `Cmd+K` for instant navigation.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8 (`React.lazy` code-splitting), Tailwind CSS v4, Framer Motion, Lucide React |
| **Backend** | Node.js, Express 5, Mongoose, JWT Auth, Multer (serverless `/tmp` aware), Sliding-Window Rate Limiter |
| **AI & ML** | LangChain (`@langchain/groq`, `@langchain/openai`), OpenAI `text-embedding-3-small`, Local 256-dim Feature-Hashed Vector Fallback |
| **Parsing & Proof** | `pdf-parse`, `pdfjs-dist`, `mammoth`, `cheerio`, GitHub REST API |
| **Email & Hosting** | Resend, Vercel (Frontend), Render (Backend), MongoDB Atlas |

---

## API Overview

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` & `/login` | Recruiter authentication & JWT issuance |
| `POST` | `/api/jobs/parse-jd` | Parse JD PDF/DOCX and auto-extract fields + rubric |
| `POST` | `/api/jobs/generate-rubric` | Preview AI-generated rubric from JD text |
| `GET / POST` | `/api/jobs` | List & create Job Requisitions |
| `POST` | `/api/candidates/upload-stream` | Streaming NDJSON resume evaluation pipeline |
| `POST` | `/api/candidates/search` | Hybrid vector + lexical semantic candidate search |
| `POST` | `/api/candidates/:id/schedule-interview` | Schedule interview & send branded invite email |
| `GET` | `/api/health` | API health, uptime & active AI provider status |

---

## Local Development

```bash
git clone https://github.com/shivam-js/HireProof-AI.git
cd HireProof-AI
```

### Backend (`/backend`)
```bash
cd backend
npm install
npm test      # Runs Node built-in unit tests (vector similarity, PII redaction, rubric scoring)
npm run dev   # Starts Express API on http://localhost:5000
```

Required `.env` variables in `backend/`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
LLM_PROVIDER=groq
AI_MODEL=llama-3.3-70b-versatile
GROQ_API_KEY=your_groq_key
OPENAI_API_KEY=optional_openai_key_for_dense_embeddings
RESEND_API_KEY=optional_resend_key_for_emails
GITHUB_API_TOKEN=optional_github_pat
```

### Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev   # Starts Vite dev server on http://localhost:5173
```

Required `.env` variable in `frontend/`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Author

**Shivam Prasad** — Full-Stack & AI/ML Engineer  
GitHub: [github.com/shivam-js](https://github.com/shivam-js) • Live App: [hireproof-ai.vercel.app](https://hireproof-ai.vercel.app/)

## License

MIT License
