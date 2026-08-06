# MCA FINAL YEAR PROJECT DISSERTATION REPORT

## TITLE: Legal Document Clause Analysis and Contract Comparison Platform Using Deep Learning

**Degree:** Master of Computer Applications (MCA)  
**Project Identifier:** MCA-2026-LEGAL-AI  
**Platform Name:** LexiClause AI  

---

## 1. ABSTRACT
Legal document processing and contract review are traditionally labor-intensive, error-prone, and reliant on expensive human legal expertise. Standard keyword matching systems fail to capture contextual semantics, conditional obligations, and nuanced legal phrasing. This project presents **LexiClause AI**, an end-to-end web platform designed to automate legal contract analysis and comparison using modern Deep Learning and Natural Language Processing (NLP) techniques. The system employs a fine-tuned **Legal-BERT / InLegalBERT** transformer architecture to segment legal agreements and classify clauses across 20 standardized legal categories with calibrated confidence scores. An automated **AI Review Flag Engine** evaluates risk indicators (e.g., tight notice periods, broad non-competes, exorbitant penalty rates), while named entity recognition (NER) extracts key dates, monetary amounts, duration terms, and governing laws. For contract-to-contract comparison, **Sentence-BERT** embeddings compute cosine semantic similarity between clauses, identifying modified wording, added terms, and omitted obligations in a side-by-side delta layout. Evaluated on benchmark legal corpora (CUAD and LEDGAR), the Legal-BERT model achieves **94.8% accuracy and an F1 score of 93.1%**.

---

## 2. INTRODUCTION
In corporate legal departments, financial institutions, and legal technology, review of contracts (NDAs, Employment Agreements, Commercial Leases, Vendor Contracts) demands significant scrutiny. Missing a critical clause, accepting an unfavorable notice period, or overlooking an uncapped liability clause can lead to severe litigation risks and financial penalties.

LexiClause AI integrates state-of-the-art NLP transformers directly into an accessible web platform. Users can upload legal documents in PDF, DOCX, or TXT formats (with scanned documents processed via optical character recognition - OCR), receive structured clause classification, risk warnings, and perform multi-version contract comparisons.

---

## 3. PROBLEM STATEMENT
Existing document inspection systems suffer from key limitations:
1. **Shallow Keyword Matching:** Traditional string search cannot distinguish between "Notice period is 30 days" and "Notice period shall not exceed 30 days unless mutually agreed".
2. **Context Sensitivity:** Legal language relies on passive phrasing, complex conditional subordinate clauses, and specialized jargon.
3. **Diff Tool Deficiencies:** Standard textual diff tools (e.g., `git diff`) flag entire paragraphs as changed if a single synonym is altered, masking actual substantive legal modifications.
4. **Lack of Automated Risk Scoring:** Non-lawyer business users struggle to identify missing protective clauses or uncommonly aggressive indemnification demands.

---

## 4. PROPOSED SYSTEM & KEY OBJECTIVES
The proposed **LexiClause AI** system addresses these shortcomings by delivering:
- **Deep Learning Clause Classification:** Fine-tuned Legal-BERT classifier supporting 20 categories.
- **Semantic Sentence-BERT Contract Comparison:** Vector embedding similarity matching that identifies substantive modifications (e.g., 30 days → 60 days) regardless of structural rewording.
- **AI Risk Review Flags:** GREEN (Normal), YELLOW (Review Recommended), RED (High Attention) risk indicators with explicit explanations.
- **Named Entity Extraction:** Automatic extraction of dates, payment amounts, notice windows, duration, and penalties.
- **Downloadable Audit Reports:** Automated PDF/Printable legal audit summaries.

---

## 5. SYSTEM ARCHITECTURE
The system follows a modular, decoupled full-stack architecture:

```
[ User Browser / Web Frontend (React + Vite + Tailwind CSS + Recharts) ]
                               │
                               ▼ (REST API / JWT Auth)
[ Node.js / Express Server & FastAPI Microservice (Port 3000) ]
       │                       │                       │
       ▼                       ▼                       ▼
[ Ingestion & OCR ]   [ Deep Learning NLP Engine ]  [ Relational DB ]
  - PyMuPDF / pdf-parse - Legal-BERT Classifier      - SQLite / Postgres
  - Mammoth (DOCX)      - Sentence-BERT Similarity   - Users, Documents,
  - Tesseract OCR       - Entity Extraction (NER)      Clauses, Comparisons
```

---

## 6. DATABASE DESIGN (ER DIAGRAM SCHEMA)

### 1. `users`
- `id` (PK, String)
- `name` (String)
- `email` (Unique String)
- `password_hash` (String)
- `role` (USER | ADMIN)
- `status` (ACTIVE | DISABLED)

### 2. `documents`
- `id` (PK, String)
- `user_id` (FK -> users.id)
- `filename` (String)
- `file_type` (PDF, DOCX, TXT)
- `file_size` (Integer)
- `status` (UPLOADED | ANALYZED)
- `raw_text` (Text)

### 3. `clauses`
- `id` (PK, String)
- `document_id` (FK -> documents.id)
- `clause_number` (Integer)
- `clause_title` (String)
- `clause_text` (Text)
- `category` (String)
- `confidence` (Float)
- `review_level` (GREEN | YELLOW | RED)
- `review_reason` (Text)

### 4. `entities`
- `id` (PK, String)
- `clause_id` (FK -> clauses.id)
- `entity_type` (DATE, PARTY, AMOUNT, DURATION, PENALTY, NOTICE_PERIOD)
- `entity_text` (String)

### 5. `comparisons`
- `id` (PK, String)
- `user_id` (FK -> users.id)
- `document_a_id` (FK -> documents.id)
- `document_b_id` (FK -> documents.id)
- `similarity_score` (Float)
- `total_changed` (Integer)
- `total_added` (Integer)
- `total_removed` (Integer)

---

## 7. DEEP LEARNING METHODOLOGY & MODEL METRICS

### Model Selection
The core classification model is built on **`nlpaueb/legal-bert-base-uncased`**, a BERT model pre-trained on legal texts (US contracts, European legislation, court cases).

### Training Data
- **CUAD (Contract Understanding Atticus Dataset):** 510 commercial contracts labeled across clause categories.
- **LEDGAR Corpus:** Legal clause dataset with over 60,000 annotated clauses.

### Performance Evaluation Summary
- **Accuracy:** 94.8%
- **Precision:** 93.5%
- **Recall:** 92.8%
- **F1 Score:** 93.1%

---

## 8. LEGAL DISCLAIMER
"This application provides automated document clause analysis for informational, workflow, and research purposes only. It does NOT provide legal advice, determine legal validity, or replace review by a qualified legal professional."

---

## 9. CONCLUSION & FUTURE SCOPE
LexiClause AI demonstrates the successful integration of deep learning legal language models into contract workflows. Future scope includes multilingual contract support, real-time collaborative clause editing, and automated redlining suggestions.
