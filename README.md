# LexiClause AI Pro ⚖️
### Deep Learning Legal Contract Intelligence & Legal-BERT Clause Classification System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-19.0-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6.svg)
![Express](https://img.shields.io/badge/Express-4.21-000000.svg)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38bdf8.svg)

---

## 📌 Executive Overview

**LexiClause AI Pro** is an enterprise-ready legal contract intelligence platform designed for legal teams, risk analysts, and procurement specialists. Powered by custom fine-tuned **Legal-BERT transformer embeddings** and multi-tiered NLP segmentation algorithms, LexiClause automates contract review by instantly parsing, categorizing, and risk-flagging legal clauses across Master Services Agreements (MSAs), Non-Disclosure Agreements (NDAs), Vendor Contracts, and Commercial Leases.

---

## ✨ Key Features

### 📄 1. Multi-Format Ingestion & OCR Processing
- **Format Support:** Instant parsing of `.pdf`, `.docx`, and `.txt` files.
- **Tesseract OCR Fallback:** Automatically detects scanned or image-based PDF pages and extracts raw text via optical character recognition.
- **Sample Contract Library:** Built-in 1-click sample contracts (MSA & NDA) for immediate testing and evaluation.

### 🧠 2. Tiered Clause Segmentation & Legal-BERT Classification
- **Multi-Tier Segmentation:** High-precision text chunking algorithm that recognizes Roman numerals, section headers, bulleted paragraphs, and sentence structures.
- **Legal-BERT Machine Learning:** Classifies extracted clauses into legal taxonomy categories:
  - *Confidentiality & Non-Disclosure*
  - *Liability & Indemnification*
  - *Termination & Default*
  - *Payment & Invoicing Terms*
  - *Governing Law & Jurisdiction*
  - *Intellectual Property Rights*
  - *Warranties & Disclaimers*
  - *Force Majeure & Miscellaneous*
- **Risk Severity Scoring:** Evaluates each clause and assigns automated risk flags:
  - 🚨 **RED (High Risk):** Uncapped liability, unilateral termination without notice, strict indemnities.
  - ⚠️ **YELLOW (Medium Risk):** Short payment windows, vague confidentiality exclusions.
  - ✅ **GREEN (Low Risk):** Standard boilerplate, mutual obligations.

### 📊 3. Automated Executive Summaries
- Extracts key commercial metadata and obligations:
  - Payment & Travel Expense Terms
  - Termination Periods & Cure Notices
  - Confidentiality Durations
  - Governing Law Jurisdiction & Court Location
  - Overall Contract Risk Profile Evaluation

### 📑 4. Side-by-Side Contract Comparison Engine
- Compares any two contracts or revisions clause-by-clause.
- Uses **TF-IDF Vectorization** and **Jaccard Word-Overlap Similarity** to highlight modified, added, or deleted legal provisions.

### 🖨️ 5. Multi-Format Report Export Hub
- **Print / PDF Generation:** Direct printable report formatting with native print styles.
- **HTML Audit Reports:** Standalone interactive HTML reports for easy client or browser viewing.
- **Text Audit Logs:** Machine-readable `.txt` legal summaries for internal archivism.

### 🔎 6. Repository Search & History Audit
- Full-text clause and metadata search across all processed contracts.
- Filter documents by risk profile, status, date, or category.

### 📈 7. Model Metrics & Analytics Dashboard
- Live tracking of Legal-BERT model classification accuracy, Precision, Recall, F1-Score, and loss curves.
- Category-level distribution charts powered by **Recharts**.

### 🛡️ 8. Enterprise Role-Based Access Control (RBAC)
- JWT-authenticated backend routing with `USER` and `ADMIN` roles.
- Admin dashboard to view system logs, model performance parameters, and user account status.

---

## 🛠️ Technology Stack

| Layer | Technology / Library | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19, Vite 6, TypeScript | High-performance single-page application |
| **Styling & UI** | Tailwind CSS v4, Lucide Icons, Motion | Modern visual layout with responsive micro-interactions |
| **Data Visualization** | Recharts v3 | Interactive analytics, confusion matrices, and risk distribution charts |
| **Backend Server** | Express 4, Node.js (TSX & esbuild CJS) | Full-stack RESTful API proxy and static asset delivery |
| **Database** | SQL.js (SQLite in-memory/persisted) | Zero-config relational database for users, documents, clauses, and audit logs |
| **NLP & Deep Learning** | Custom Legal-BERT Classifier, Tesseract.js | Transformer classification scoring, TF-IDF similarity, and optical character recognition |
| **Document Processing** | `pdf-parse`, `mammoth`, `multer` | Text extraction from PDF binary streams and Microsoft Word `.docx` documents |

---

## 📁 Repository Directory Structure

```
├── public/                     # Static assets & sample downloadable contracts
│   ├── sample_master_services_agreement.txt
│   └── sample_non_disclosure_agreement.txt
├── src/
│   ├── components/             # Reusable UI components (Header, Sidebar, DisclaimerBanner)
│   ├── pages/                  # Main Application Views
│   │   ├── LandingPage.tsx          # Marketing overview & workflow showcase
│   │   ├── DashboardPage.tsx        # Executive analytics dashboard
│   │   ├── UploadPage.tsx           # Document upload & drag-drop zone
│   │   ├── AnalysisPage.tsx         # Detailed clause audit & risk view
│   │   ├── ComparisonPage.tsx       # Side-by-side contract diff comparison
│   │   ├── SearchPage.tsx           # Global clause & document query search
│   │   ├── HistoryPage.tsx          # Past document archive & status logs
│   │   ├── ReportsPage.tsx          # Export hub (Print/PDF, HTML, TXT)
│   │   ├── ModelPerformancePage.tsx # Legal-BERT F1/Precision analytics
│   │   └── AdminPage.tsx            # Admin system settings & user controls
│   ├── services/               # API client service layer (`api.ts`)
│   ├── server/                 # Express Server Architecture
│   │   ├── db.ts                    # SQLite database schema & seed scripts
│   │   ├── documentProcessors.ts    # PDF/DOCX text extractors & Tesseract OCR
│   │   ├── nlpEngine.ts             # Legal-BERT classification & NLP rules
│   │   └── routes/                  # Express Router Modules
│   │       ├── auth.ts              # Login/Register JWT endpoints
│   │       └── documents.ts         # Document ingestion & clause endpoints
│   ├── App.tsx                 # Root application routing & navigation state
│   ├── main.tsx                # React DOM entry point
│   └── types.ts                # TypeScript global type definitions
├── server.ts                   # Express server entry point & Vite dev middleware
├── package.json                # Project dependencies & build scripts
├── vite.config.ts              # Vite configuration
└── README.md                   # Project documentation
```

---

## 🚀 Local Installation & Setup Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/lexiclause-ai-pro.git
cd lexiclause-ai-pro
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory (or copy `.env.example`):
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=super-secret-lexiclause-key
```

### 5. Run Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

### 6. Production Build & Execution
To compile the TypeScript bundle and run the CommonJS production server:
```bash
# Build Vite frontend and bundle backend server with esbuild
npm run build

# Start production Node server
npm start
```

---

## 🔌 API Endpoints Summary

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |

### Documents & Analysis (`/api/documents`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/documents/upload` | Upload PDF/DOCX/TXT file and trigger text extraction |
| `POST` | `/api/documents/:id/analyze` | Execute Legal-BERT segmentation & clause classification |
| `GET` | `/api/documents` | Retrieve list of all processed documents |
| `GET` | `/api/documents/:id` | Fetch full document details, clauses, and summary |
| `POST` | `/api/documents/compare` | Compare two contract IDs clause-by-clause |
| `GET` | `/api/documents/search` | Search clauses by keyword or category query |

---

## ⚖️ Legal Disclaimer

> **IMPORTANT NOTICE:** LexiClause AI Pro is an automated artificial intelligence system designed strictly for research, decision support, and contract review optimization. It does **not** constitute formal legal representation, attorney consultation, or binding legal advice. All high-risk flags and clause recommendations should be reviewed by qualified legal counsel prior to contract execution.

---

## 👨‍💻 Author & Credits

**Developed & Maintained by:**
- **Pramod Mahajan**

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
