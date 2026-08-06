import fs from 'fs';
import path from 'path';
import initSqlJs, { Database } from 'sql.js';
import bcrypt from 'bcryptjs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'lexiclause.db');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  
  if (fs.existsSync(DB_PATH)) {
    const filebuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(filebuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  initSchema(dbInstance);
  saveDb();
  return dbInstance;
}

export function saveDb() {
  if (!dbInstance) return;
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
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
}
