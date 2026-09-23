import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import { getDb, saveDb } from '../db.ts';
import { extractTextFromFile } from '../documentProcessors.ts';
import {
  segmentClauses,
  classifyClause,
  extractEntitiesAndInfo,
  generateDocumentSummary
} from '../nlpEngine.ts';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lexi_clause_super_secret_jwt_key_2026_mca_project';

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const UPLOAD_DIR = isServerless ? '/tmp/lexiclause-uploads' : path.join(process.cwd(), 'uploads');
try {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Notice: Could not create upload directory:', err);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB
});

// Middleware to authenticate token (or allow guest fallback for quick demo testing)
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      return next();
    } catch (err) {
      // Fallback
    }
  }
  // Guest fallback user
  req.user = { userId: 'user-1', role: 'USER', email: 'user@lexiclause.ai', name: 'Legal Counsel User' };
  next();
}

// 1. Upload Document
router.post('/upload', authenticateToken, upload.single('file') as any, async (req: any, res: any) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const { originalname, mimetype, size, filename, path: filePath } = req.file;
    const documentId = 'doc-' + Date.now();
    const userId = req.user.userId;
    const now = new Date().toISOString();

    // Extract raw text
    const { text, isOcrUsed } = await extractTextFromFile(filePath, originalname);

    const db = await getDb();
    db.run(
      `INSERT INTO documents (id, user_id, filename, file_type, file_size, file_path, document_type, status, raw_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [documentId, userId, originalname, path.extname(originalname).replace('.', '').toUpperCase(), size, filePath, 'Legal Contract', 'UPLOADED', text, now]
    );

    // Audit log
    db.run(
      `INSERT INTO analysis_history (id, user_id, document_id, action, details, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      ['hist-' + Date.now(), userId, documentId, 'DOCUMENT_UPLOADED', `Uploaded ${originalname} (${isOcrUsed ? 'OCR Used' : 'Direct Text'})`, now]
    );

    saveDb();

    return res.json({
      message: 'Document uploaded successfully.',
      documentId,
      filename: originalname,
      fileSize: size,
      isOcrUsed,
      textPreview: text.slice(0, 300) + '...'
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: err.message || 'Error processing document upload.' });
  }
});

// 2. List Documents
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const userId = req.user.userId;

    let query = `SELECT id, filename, file_type, file_size, document_type, status, created_at FROM documents WHERE user_id = ? ORDER BY created_at DESC`;
    let params = [userId];

    if (req.user.role === 'ADMIN') {
      query = `SELECT documents.id, documents.filename, documents.file_type, documents.file_size, documents.document_type, documents.status, documents.created_at, users.name as uploader FROM documents LEFT JOIN users ON documents.user_id = users.id ORDER BY documents.created_at DESC`;
      params = [];
    }

    const result = db.exec(query, params);
    if (result.length === 0) return res.json({ documents: [] });

    const cols = result[0].columns;
    const documents = result[0].values.map(row => {
      const doc: any = {};
      cols.forEach((col, idx) => { doc[col] = row[idx]; });
      return doc;
    });

    return res.json({ documents });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 3. Load Sample Contracts (1-Click Demo Launcher)
router.post('/load-sample', authenticateToken, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const userId = req.user.userId;
    const now = new Date().toISOString();

    const samples = [
      {
        id: 'sample-emp-v1',
        filename: 'Executive_Employment_Agreement_2026_v1.pdf',
        text: `EXECUTIVE EMPLOYMENT AGREEMENT
This Employment Agreement is made effective as of January 15, 2026, by and between LexiCorp Global Solutions Inc. ("Company") and Jane Doe ("Executive").

Section 1. Position and Duties
The Executive shall serve as Senior Vice President of Legal Operations and perform all duties assigned by the Chief Executive Officer.

Section 2. Compensation and Payment Terms
The Company shall pay Executive a base salary of $220,000 USD per annum, payable in bi-weekly installments. The Executive is eligible for an annual performance bonus of up to 25% of base salary. Invoices for reimbursable expenses shall be paid within 15 days of submission.

Section 3. Contract Duration
This Agreement shall commence on February 1, 2026, and shall remain valid for an initial term of 24 months, expiring on January 31, 2028.

Section 4. Termination Notice Period
Either party may terminate this Agreement by giving 30 days written notice to the other party. The Company reserves the right to terminate immediately for Cause in cases of gross negligence or breach of trust.

Section 5. Confidentiality Obligations
Executive agrees that during and after the employment term, Executive shall hold in strict confidence all trade secrets, financial models, customer lists, and proprietary code. This obligation shall remain in effect perpetually.

Section 6. Non-Compete and Non-Solicitation
For a period of 12 months following termination, Executive shall not engage in competing business activities within North America or solicit any current employees or clients of the Company.

Section 7. Penalty and Default Rate
Any delayed reimbursement or overdue payments under this agreement shall accrue a late interest penalty of 5% per annum.

Section 8. Governing Law and Dispute Resolution
This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware. Any dispute arising out of this agreement shall be settled through binding arbitration in Wilmington, Delaware.`
      },
      {
        id: 'sample-emp-v2',
        filename: 'Executive_Employment_Agreement_2026_v2_Amended.pdf',
        text: `EXECUTIVE EMPLOYMENT AGREEMENT (AMENDED v2)
This Amended Employment Agreement is made effective as of February 1, 2026, by and between LexiCorp Global Solutions Inc. ("Company") and Jane Doe ("Executive").

Section 1. Position and Duties
The Executive shall serve as Chief Legal Officer and Executive Vice President, reporting directly to the Board of Directors.

Section 2. Compensation and Payment Terms
The Company shall pay Executive an updated base salary of $250,000 USD per annum, payable bi-weekly. The Executive is eligible for an annual performance bonus of up to 30% of base salary. Invoices for reimbursable expenses shall be paid within 30 days of submission.

Section 3. Contract Duration
This Agreement shall commence on February 1, 2026, and shall remain valid for an extended term of 36 months, expiring on January 31, 2029.

Section 4. Termination Notice Period
Either party may terminate this Agreement by giving 60 days written notice to the other party. The Company may terminate immediately for Cause.

Section 5. Confidentiality Obligations
Executive agrees to maintain strict non-disclosure of all trade secrets, customer databases, and proprietary algorithms for a period of 5 years following termination.

Section 6. Non-Compete and Non-Solicitation
For a period of 18 months following termination, Executive shall not engage in competing business activities within North America or solicit company employees.

Section 7. Penalty and Default Rate
Any delayed reimbursement or overdue payments shall accrue a reduced late interest penalty of 2% per annum.

Section 8. Governing Law and Dispute Resolution
This Agreement shall be governed by the laws of the State of New York. Any disputes shall be resolved via arbitration in New York City.`
      },
      {
        id: 'sample-lease',
        filename: 'Commercial_Property_Lease_Agreement.pdf',
        text: `COMMERCIAL PROPERTY LEASE AGREEMENT
This Property Lease Agreement is executed on January 10, 2026, between Metro Realty LLC ("Landlord") and TechStart Labs Inc. ("Tenant").

Section 1. Demised Premises and Term
Landlord leases to Tenant the commercial premises located at Suite 400, Innovation Tower. The lease duration shall be 36 months starting March 1, 2026.

Section 2. Rent and Payment Terms
Tenant shall pay monthly base rent of $12,500 USD due on the 1st calendar day of each month. Payments overdue by more than 5 days shall incur a 10% penalty fee.

Section 3. Security Deposit
Tenant shall deposit $25,000 USD with Landlord upon execution as security for full performance.

Section 4. Maintenance and Insurance
Tenant shall maintain commercial general liability insurance coverage with minimum limits of $2,000,000 USD per occurrence.

Section 5. Termination and Default
In the event of non-payment of rent lasting 14 days, Landlord may terminate the lease immediately and repossess the premises without prior judicial notice.

Section 6. Governing Law
This Agreement is governed by the laws of the State of California.`
      }
    ];

    for (const s of samples) {
      // Check if exists
      const existing = db.exec(`SELECT id FROM documents WHERE id = ?`, [s.id]);
      if (existing.length === 0 || existing[0].values.length === 0) {
        db.run(
          `INSERT INTO documents (id, user_id, filename, file_type, file_size, file_path, document_type, status, raw_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [s.id, userId, s.filename, 'PDF', 10240, `./uploads/${s.filename}`, 'Legal Contract', 'UPLOADED', s.text, now]
        );
      }
    }
    saveDb();

    return res.json({ message: 'Sample contracts loaded successfully.', sampleIds: samples.map(s => s.id) });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 4. Analyze Document (Triggers Deep Learning Clause Classification, NER, Review Flags, Summary)
router.post('/:id/analyze', authenticateToken, async (req: any, res: any) => {
  try {
    const docId = req.params.id;
    const db = await getDb();

    const docResult = db.exec(`SELECT * FROM documents WHERE id = ?`, [docId]);
    if (docResult.length === 0 || docResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const row = docResult[0].values[0];
    const cols = docResult[0].columns;
    const docObj: any = {};
    cols.forEach((col, idx) => { docObj[col] = row[idx]; });

    const rawText = docObj.raw_text || '';
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: 'Document contains no extractable text.' });
    }

    // Clear previous clauses/entities if re-analyzing
    db.run(`DELETE FROM clauses WHERE document_id = ?`, [docId]);
    db.run(`DELETE FROM extracted_information WHERE document_id = ?`, [docId]);

    // Step 1: Segment Clauses
    const rawClauses = segmentClauses(rawText);

    // Step 2 & 3: Classify each clause & extract entities
    const processedClauses = [];

    for (const c of rawClauses) {
      const clauseId = `cls-${docId}-${c.clauseNumber}`;
      const classification = classifyClause(c.clauseText);
      const { entities, fields } = extractEntitiesAndInfo(c.clauseText);

      db.run(
        `INSERT INTO clauses (id, document_id, clause_number, clause_title, clause_text, category, confidence, review_level, review_reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [clauseId, docId, c.clauseNumber, c.clauseTitle, c.clauseText, classification.category, classification.confidence, classification.reviewLevel, classification.reviewReason, new Date().toISOString()]
      );

      // Save Entities
      for (const ent of entities) {
        db.run(
          `INSERT INTO entities (id, clause_id, entity_type, entity_text) VALUES (?, ?, ?, ?)`,
          ['ent-' + Date.now() + Math.random(), clauseId, ent.type, ent.text]
        );
      }

      // Save Extracted Info Fields
      for (const f of fields) {
        db.run(
          `INSERT INTO extracted_information (id, document_id, clause_id, field_name, field_value) VALUES (?, ?, ?, ?, ?)`,
          ['inf-' + Date.now() + Math.random(), docId, clauseId, f.fieldName, f.fieldValue]
        );
      }

      processedClauses.push({
        id: clauseId,
        document_id: docId,
        documentId: docId,
        clause_number: c.clauseNumber,
        clauseNumber: c.clauseNumber,
        clause_title: c.clauseTitle,
        clauseTitle: c.clauseTitle,
        clause_text: c.clauseText,
        clauseText: c.clauseText,
        category: classification.category,
        confidence: classification.confidence,
        review_level: classification.reviewLevel,
        reviewLevel: classification.reviewLevel,
        review_reason: classification.reviewReason,
        reviewReason: classification.reviewReason,
        entities,
        fields
      });
    }

    // Step 4: Generate Executive Document Summary
    const summary = generateDocumentSummary(processedClauses, docObj.filename);

    // Update Document Status
    db.run(`UPDATE documents SET status = 'ANALYZED' WHERE id = ?`, [docId]);

    // Audit Log
    db.run(
      `INSERT INTO analysis_history (id, user_id, document_id, action, details, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      ['hist-' + Date.now(), req.user.userId, docId, 'DOCUMENT_ANALYZED', `Extracted ${processedClauses.length} clauses. Risk Level: ${summary.overallRisk}`, new Date().toISOString()]
    );

    saveDb();

    return res.json({
      message: 'Document analyzed successfully.',
      documentId: docId,
      filename: docObj.filename,
      status: 'ANALYZED',
      summary,
      clauses: processedClauses
    });
  } catch (err: any) {
    console.error('Analyze error:', err);
    return res.status(500).json({ error: err.message || 'Error analyzing document clauses.' });
  }
});

// 5. Get Document Details & Clauses
router.get('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const docId = req.params.id;

    const docResult = db.exec(`SELECT * FROM documents WHERE id = ?`, [docId]);
    if (docResult.length === 0 || docResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const row = docResult[0].values[0];
    const cols = docResult[0].columns;
    const document: any = {};
    cols.forEach((col, idx) => { document[col] = row[idx]; });

    // Clauses
    const clauseResult = db.exec(`SELECT * FROM clauses WHERE document_id = ? ORDER BY clause_number ASC`, [docId]);
    const clauses: any[] = [];

    if (clauseResult.length > 0) {
      const cCols = clauseResult[0].columns;
      for (const cRow of clauseResult[0].values) {
        const cObj: any = {};
        cCols.forEach((col, idx) => { cObj[col] = cRow[idx]; });

        cObj.clauseText = cObj.clause_text;
        cObj.clauseNumber = cObj.clause_number;
        cObj.clauseTitle = cObj.clause_title;
        cObj.reviewLevel = cObj.review_level;
        cObj.reviewReason = cObj.review_reason;
        cObj.documentId = cObj.document_id;

        // Entities for this clause
        const entResult = db.exec(`SELECT entity_type, entity_text FROM entities WHERE clause_id = ?`, [cObj.id]);
        const entities = entResult.length > 0 ? entResult[0].values.map(e => ({ type: e[0], text: e[1] })) : [];

        cObj.entities = entities;
        clauses.push(cObj);
      }
    }

    // Extracted Information
    const infoResult = db.exec(`SELECT field_name, field_value FROM extracted_information WHERE document_id = ?`, [docId]);
    const extractedFields = infoResult.length > 0 ? infoResult[0].values.map(i => ({ name: i[0], value: i[1] })) : [];

    const summary = clauses.length > 0 ? generateDocumentSummary(clauses, document.filename) : null;

    return res.json({
      document,
      clauses,
      summary,
      extractedFields
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 6. Search clauses inside document
router.get('/:id/search', authenticateToken, async (req: any, res: any) => {
  try {
    const docId = req.params.id;
    const queryTerm = (req.query.q as string || '').toLowerCase().trim();
    const category = req.query.category as string;
    const reviewLevel = req.query.reviewLevel as string;

    const db = await getDb();
    let sql = `SELECT * FROM clauses WHERE document_id = ?`;
    const params: any[] = [docId];

    if (category && category !== 'ALL') {
      sql += ` AND category = ?`;
      params.push(category);
    }

    if (reviewLevel && reviewLevel !== 'ALL') {
      sql += ` AND review_level = ?`;
      params.push(reviewLevel);
    }

    sql += ` ORDER BY clause_number ASC`;

    const result = db.exec(sql, params);
    if (result.length === 0) return res.json({ results: [] });

    const cols = result[0].columns;
    let clauses = result[0].values.map(r => {
      const c: any = {};
      cols.forEach((col, idx) => { c[col] = r[idx]; });
      c.clauseText = c.clause_text;
      c.clauseNumber = c.clause_number;
      c.clauseTitle = c.clause_title;
      c.reviewLevel = c.review_level;
      c.reviewReason = c.review_reason;
      c.documentId = c.document_id;
      return c;
    });

    if (queryTerm) {
      clauses = clauses.filter(c => {
        const text = (c.clause_text || c.clauseText || '').toLowerCase();
        const title = (c.clause_title || c.clauseTitle || '').toLowerCase();
        const cat = (c.category || '').toLowerCase();
        return text.includes(queryTerm) || title.includes(queryTerm) || cat.includes(queryTerm);
      });
    }

    return res.json({ results: clauses, totalMatches: clauses.length });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 7. Delete Document
router.delete('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const docId = req.params.id;
    const db = await getDb();

    db.run(`DELETE FROM clauses WHERE document_id = ?`, [docId]);
    db.run(`DELETE FROM extracted_information WHERE document_id = ?`, [docId]);
    db.run(`DELETE FROM documents WHERE id = ?`, [docId]);
    saveDb();

    return res.json({ message: 'Document and analysis records deleted successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
