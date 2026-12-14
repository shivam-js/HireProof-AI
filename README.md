# HireProof AI

### Multi-Industry Talent Intelligence, Rubric Scoring & Candidate Verification Platform

> **Live Frontend:** https://hireproof-ai.vercel.app  
> **GitHub:** https://github.com/shivam-js/HireProof-AI

---

## What Problem Does HireProof AI Solve?

Traditional Applicant Tracking Systems (ATS) reject qualified candidates using brittle keyword matching, while generic AI wrappers hallucinate scores without proof.

**HireProof AI** is an **industry-agnostic, evidence-backed Talent Intelligence platform** built for HR teams and recruiters across **Technology, Finance, Healthcare, Sales & Marketing, Operations & Supply Chain, Design, and HR/Legal**:

1. **Multi-Industry Job Requisitions & AI Rubrics (`/dashboard/jobs`)** — Paste any Job Description and AI generates a weighted competency rubric tailored to that sector.
2. **Hybrid Vector + LLM Structured Evaluation** — Combines dense vector embeddings + cosine similarity with structured LLM rubric scoring, citing **verbatim `evidenceQuote` snippets** from each resume.
3. **One-Click Blind Hiring Mode** — Automatically scrubs PII (names, emails, phones, URLs, institutions) into a `redactedProfile` to reduce unconscious bias during early screening.
4. **Real-Time Streaming Upload Pipeline** — Streams live NDJSON stage progress (`Parsing Document → Vector Embedding → Verifying External Proof → Scoring Rubric`).
5. **External Proof Verification** — Cross-checks GitHub repositories, live portfolios, quantified impact metrics (`%`, `$`, `SLA`), and domain certifications (`CFA`, `HIPAA`, `PMP`, `AWS`, etc.).
6. **Natural Language AI Search & Radar Comparison** — Search the talent pool semantically and compare 2–3 finalists side-by-side on a 5-axis SVG Radar Chart.
7. **Interview Scheduling, Copilot & CSV Reports** — Generate tailored interview questions, schedule interviews with branded HTML email invites via Resend, and export pipeline analytics to CSV.

---

## Tech Stack

### Frontend
* **React 19** + **Vite 8** (with `React.lazy` route code-splitting)
* **Tailwind CSS v4** (Dual-Theme: *Midnight Velvet* Dark Mode & *Warm Pearl* Light Mode)
* **Framer Motion** (spring drawers, `Cmd+K` Command Palette, animated SVG score gauges & radar charts)
* **Lucide React** & **Plus Jakarta Sans / JetBrains Mono**

### Backend & AI/ML
* **Node.js** + **Express 5** (sliding-window rate limiting, global error handling, `/api/health`)
* **MongoDB Atlas + Mongoose** (multi-tenant recruiter data isolation)
* **LangChain (`@langchain/groq`, `@langchain/openai`) + OpenAI Embeddings** with deterministic local 256-dim vector & rubric fallback
* **PDF/DOCX Parsing & Verification:** `pdf-parse`, `pdfjs-dist`, `mammoth`, `cheerio`, GitHub REST API
* **Email Outreach:** `Resend`

---

## Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` & `/login` | JWT authentication |
| `POST` | `/api/jobs/generate-rubric` | Preview AI-generated multi-industry rubric |
| `GET / POST` | `/api/jobs` | List & create Job Requisitions with vector embeddings |
| `POST` | `/api/candidates/upload-stream` | Streaming NDJSON resume parsing, verification & rubric scoring |
| `POST` | `/api/candidates/search` | Hybrid vector + lexical natural language candidate search |
| `POST` | `/api/candidates/:id/schedule-interview` | Schedule interview & send branded HTML email invite |
| `GET` | `/api/health` | Service health & active AI provider check |

---

## Local Setup

```bash
git clone https://github.com/shivam-js/HireProof-AI.git
cd HireProof-AI
```

### 1. Backend
```bash
cd backend
npm install
npm test      # Runs Node built-in AI & vector unit tests
npm run dev   # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```

---

## Author

**Shivam Prasad** — Full-Stack & AI/ML Engineer  
GitHub: [https://github.com/shivam-js](https://github.com/shivam-js)
