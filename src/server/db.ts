import fs from 'fs';
import path from 'path';
import initSqlJs, { Database } from 'sql.js';
import bcrypt from 'bcryptjs';

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_DIR = isServerless ? '/tmp/lexiclause' : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'lexiclause.db');

try {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Notice: Could not create persistent DB directory, operating in-memory:', err);
}

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  
  try {
    if (fs.existsSync(DB_PATH)) {
      const filebuffer = fs.readFileSync(DB_PATH);
      dbInstance = new SQL.Database(filebuffer);
    } else {
      dbInstance = new SQL.Database();
    }
  } catch (err) {
    dbInstance = new SQL.Database();
  }

  initSchema(dbInstance);
  saveDb();
  return dbInstance;
}

export function saveDb() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    // In-memory operation fallback for serverless
  }
}

function initSchema(db: Database) {
  // 1. Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'USER',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 2. Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // 3. Documents table
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      file_path TEXT NOT NULL,
      document_type TEXT DEFAULT 'Legal Contract',
      status TEXT NOT NULL DEFAULT 'UPLOADED',
      raw_text TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // 4. Clauses table
  db.run(`
    CREATE TABLE IF NOT EXISTS clauses (
      id TEXT PRIMARY KEY,
      document_id TEXT NOT NULL,
      clause_number INTEGER NOT NULL,
      clause_title TEXT,
      clause_text TEXT NOT NULL,
      category TEXT NOT NULL,
      confidence REAL NOT NULL,
      review_level TEXT NOT NULL,
      review_reason TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // 5. Entities table
  db.run(`
    CREATE TABLE IF NOT EXISTS entities (
      id TEXT PRIMARY KEY,
      clause_id TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_text TEXT NOT NULL,
      start_position INTEGER,
      end_position INTEGER
    );
  `);

  // 6. Extracted Information table
  db.run(`
    CREATE TABLE IF NOT EXISTS extracted_information (
      id TEXT PRIMARY KEY,
      document_id TEXT NOT NULL,
      clause_id TEXT,
      field_name TEXT NOT NULL,
      field_value TEXT NOT NULL
    );
  `);

  // 7. Comparisons table
  db.run(`
    CREATE TABLE IF NOT EXISTS comparisons (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      document_a_id TEXT NOT NULL,
      document_b_id TEXT NOT NULL,
      similarity_score REAL NOT NULL,
      total_changed INTEGER NOT NULL,
      total_added INTEGER NOT NULL,
      total_removed INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // 8. Comparison Results table
  db.run(`
    CREATE TABLE IF NOT EXISTS comparison_results (
      id TEXT PRIMARY KEY,
      comparison_id TEXT NOT NULL,
      clause_a_id TEXT,
      clause_b_id TEXT,
      clause_a_text TEXT,
      clause_b_text TEXT,
      category TEXT,
      similarity_score REAL NOT NULL,
      change_type TEXT NOT NULL,
      difference_description TEXT
    );
  `);

  // 9. Analysis History table
  db.run(`
    CREATE TABLE IF NOT EXISTS analysis_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      document_id TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Seed default categories if empty
  const catCountResult = db.exec(`SELECT COUNT(*) as count FROM categories`);
  const catCount = catCountResult[0]?.values[0]?.[0] as number || 0;

  if (catCount === 0) {
    const defaultCategories = [
      ['cat-1', 'Payment', 'Clauses detailing fee structure, invoices, interest, and payment deadlines.'],
      ['cat-2', 'Termination', 'Conditions and notice periods for contract cancellation or expiry.'],
      ['cat-3', 'Confidentiality', 'Non-disclosure obligations, trade secrets, and privacy rules.'],
      ['cat-4', 'Liability', 'Limitation of liability, damages caps, and excluded losses.'],
      ['cat-5', 'Indemnification', 'Hold harmless agreements and liability reimbursement.'],
      ['cat-6', 'Intellectual Property', 'Ownership, licensing, work-for-hire, and patent rights.'],
      ['cat-7', 'Governing Law', 'Jurisdiction, state laws, and legal enforcement rules.'],
      ['cat-8', 'Dispute Resolution', 'Arbitration, mediation, and court procedure clauses.'],
      ['cat-9', 'Renewal', 'Auto-renewal, renewal conditions, and notice timelines.'],
      ['cat-10', 'Contract Duration', 'Effective date, expiry date, term length, and period.'],
      ['cat-11', 'Non-Compete', 'Restrictions on working with competing entities or markets.'],
      ['cat-12', 'Non-Solicitation', 'Prohibition against recruiting employees or soliciting clients.'],
      ['cat-13', 'Warranty', 'Guarantees of service quality, compliance, or product specs.'],
      ['cat-14', 'Penalty', 'Late payment fees, breach penalties, or liquidated damages.'],
      ['cat-15', 'Delivery', 'Milestones, delivery dates, acceptance criteria, and shipping.'],
      ['cat-16', 'Data Protection', 'GDPR, privacy standards, data handling, and security.'],
      ['cat-17', 'Insurance', 'Required commercial liability, worker comp, or professional coverage.'],
      ['cat-18', 'Force Majeure', 'Events beyond reasonable control (acts of god, war, pandemics).'],
      ['cat-19', 'Assignment', 'Rules on transferring contract rights or duties to third parties.'],
      ['cat-20', 'Miscellaneous', 'Severability, entire agreement, amendments, and notices.']
    ];

    for (const cat of defaultCategories) {
      db.run(
        `INSERT INTO categories (id, name, description, created_at) VALUES (?, ?, ?, ?)`,
        [cat[0], cat[1], cat[2], new Date().toISOString()]
      );
    }
  }

  // Seed default Admin and Demo user if empty
  const userCountResult = db.exec(`SELECT COUNT(*) as count FROM users`);
  const userCount = userCountResult[0]?.values[0]?.[0] as number || 0;

  if (userCount === 0) {
    const adminPasswordHash = bcrypt.hashSync('Admin123!', 10);
    const userPasswordHash = bcrypt.hashSync('User123!', 10);
    const now = new Date().toISOString();

    db.run(
      `INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['admin-1', 'System Admin', 'admin@lexiclause.ai', adminPasswordHash, 'ADMIN', 'ACTIVE', now, now]
    );

    db.run(
      `INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['user-1', 'Legal Counsel User', 'user@lexiclause.ai', userPasswordHash, 'USER', 'ACTIVE', now, now]
    );
  }

  // Seed default sample-msa if not present
  const docMsaResult = db.exec(`SELECT id FROM documents WHERE id = 'sample-msa'`);
  if (docMsaResult.length === 0 || docMsaResult[0].values.length === 0) {
    const now = '2025-05-12T10:00:00.000Z';
    const msaText = `MASTER SERVICES AGREEMENT (MSA)

This Master Services Agreement ("Agreement") is entered into as of January 15, 2026 ("Effective Date"), by and between AlphaTech Solutions LLC, a Delaware corporation ("Provider"), and Nexus Global Inc., a California corporation ("Client").

1. SERVICES AND DELIVERABLES
Provider agrees to perform professional cloud engineering, software consulting, and infrastructure optimization services ("Services") as specified in executed Statements of Work ("SOW").

2. PAYMENT TERMS AND INVOICING
Client shall pay all undisputed invoices within thirty (30) days from the invoice date. Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by applicable law. Client shall reimburse Provider for all reasonable out-of-pocket travel expenses incurred in connection with the Services.

3. CONFIDENTIALITY OBLIGATIONS
Each party ("Receiving Party") agrees to protect all confidential or proprietary technical, financial, and business information disclosed by the other party ("Disclosing Party") with the same degree of care used for its own confidential materials, but not less than reasonable care.

4. TERM AND TERMINATION
This Agreement shall commence on the Effective Date and shall continue for a period of twelve (12) months unless earlier terminated in accordance with this Section. Either party may terminate this Agreement without cause by providing sixty (60) days prior written notice to the other party. Upon termination, both parties shall return or destroy all confidential information in their possession.

5. PAYMENT TERMS
Client shall pay Provider the fees as set forth in Exhibit A. All payments shall be due within thirty (30) days from the date of invoice. Late payments may incur a fee of 1.5% per month.

6. CONFIDENTIALITY
Both parties agree to keep confidential all proprietary information disclosed during the term of this Agreement.

7. INDEMNIFICATION AND LIABILITY CAP
Provider's aggregate cumulative liability under this Agreement shall not exceed the total fees paid by Client in the preceding 12 months.`;

    db.run(
      `INSERT INTO documents (id, user_id, filename, file_type, file_size, file_path, document_type, status, raw_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['sample-msa', 'admin-1', 'Sample_Master_Services_Agreement.pdf', 'PDF', 14280, './uploads/Sample_Master_Services_Agreement.pdf', 'Master Services Agreement', 'ANALYZED', msaText, now]
    );

    // 7 Clauses matching the screenshot
    const clausesToSeed = [
      {
        id: 'cls-sample-msa-1',
        number: 1,
        title: '1. SERVICES AND DELIVERABLES',
        category: 'Other',
        conf: 0.92,
        level: 'GREEN',
        reason: 'Standard scope description of professional services.',
        text: 'Provider agrees to perform professional cloud engineering, software consulting, and infrastructure optimization services ("Services") as specified in executed Statements of Work ("SOW").'
      },
      {
        id: 'cls-sample-msa-2',
        number: 2,
        title: '2. PAYMENT TERMS AND INVOICING',
        category: 'Payment',
        conf: 0.95,
        level: 'YELLOW',
        reason: 'Late payment fee of 1.5% per month is mentioned.',
        text: 'Client shall pay all undisputed invoices within thirty (30) days from the invoice date. Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by applicable law.'
      },
      {
        id: 'cls-sample-msa-3',
        number: 3,
        title: '3. CONFIDENTIALITY OBLIGATIONS',
        category: 'Confidentiality',
        conf: 0.96,
        level: 'GREEN',
        reason: 'Mutual standard confidentiality protections.',
        text: 'Each party ("Receiving Party") agrees to protect all confidential or proprietary technical, financial, and business information disclosed by the other party ("Disclosing Party") with the same degree of care used for its own confidential materials.'
      },
      {
        id: 'cls-sample-msa-4',
        number: 4,
        title: '4. TERM AND TERMINATION',
        category: 'Termination',
        conf: 0.98,
        level: 'RED',
        reason: '60-day termination without cause may have business impact.',
        text: 'This Agreement shall commence on the Effective Date and shall continue for a period of twelve (12) months unless earlier terminated in accordance with this Section. Either party may terminate this Agreement without cause by providing sixty (60) days prior written notice to the other party. Upon termination, both parties shall return or destroy all confidential information in their possession.'
      },
      {
        id: 'cls-sample-msa-5',
        number: 5,
        title: '5. PAYMENT TERMS',
        category: 'Payment',
        conf: 0.97,
        level: 'YELLOW',
        reason: 'Late payment fee of 1.5% per month is mentioned.',
        text: 'Client shall pay Provider the fees as set forth in Exhibit A. All payments shall be due within thirty (30) days from the date of invoice. Late payments may incur a fee of 1.5% per month.'
      },
      {
        id: 'cls-sample-msa-6',
        number: 6,
        title: '6. CONFIDENTIALITY',
        category: 'Other',
        conf: 0.94,
        level: 'GREEN',
        reason: 'Standard non-disclosure obligations during agreement term.',
        text: 'Both parties agree to keep confidential all proprietary information disclosed during the term of this Agreement.'
      },
      {
        id: 'cls-sample-msa-7',
        number: 7,
        title: '7. INDEMNIFICATION AND LIABILITY CAP',
        category: 'Liability',
        conf: 0.96,
        level: 'YELLOW',
        reason: 'Contains unilateral liability cap tied to fees.',
        text: "Provider's aggregate cumulative liability under this Agreement shall not exceed the total fees paid by Client to Provider in the twelve (12) months preceding the claim."
      }
    ];

    for (const c of clausesToSeed) {
      db.run(
        `INSERT INTO clauses (id, document_id, clause_number, clause_title, clause_text, category, confidence, review_level, review_reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.id, 'sample-msa', c.number, c.title, c.text, c.category, c.conf, c.level, c.reason, now]
      );
    }

    const fieldsToSeed = [
      { name: 'Contract Duration', value: '12 Months' },
      { name: 'Notice Period', value: '60 Days' },
      { name: 'Payment Terms', value: '30 Days' },
      { name: 'Governing Law', value: 'Delaware' },
      { name: 'Late Fee Interest', value: '1.5% per month' }
    ];

    for (const f of fieldsToSeed) {
      db.run(
        `INSERT INTO extracted_information (id, document_id, clause_id, field_name, field_value) VALUES (?, ?, ?, ?, ?)`,
        ['inf-' + Math.random(), 'sample-msa', 'cls-sample-msa-4', f.name, f.value]
      );
    }
  }
}
