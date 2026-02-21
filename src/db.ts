import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('lumina.db');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS organizations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'Member',
    org_id TEXT,
    FOREIGN KEY (org_id) REFERENCES organizations(id)
  );

  CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'ONLINE',
    ip_address TEXT,
    region TEXT,
    workload REAL DEFAULT 0,
    throughput REAL DEFAULT 0,
    cpu_usage REAL DEFAULT 0,
    gpu_usage REAL DEFAULT 0,
    memory_usage REAL DEFAULT 0,
    temp REAL DEFAULT 45,
    last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY,
    severity TEXT NOT NULL,
    description TEXT NOT NULL,
    source TEXT NOT NULL,
    status TEXT DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS dashboard_layouts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    layout_json TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed initial data if empty
const orgCount = db.prepare('SELECT count(*) as count FROM organizations').get() as { count: number };
if (orgCount.count === 0) {
  const orgId = 'org_123';
  db.prepare('INSERT INTO organizations (id, name) VALUES (?, ?)').run(orgId, 'Acme Intelligence');
  
  db.prepare('INSERT INTO users (id, email, password, name, role, org_id) VALUES (?, ?, ?, ?, ?, ?)')
    .run('user_1', 'admin@lumina.ai', 'password123', 'A. Volkov', 'Admin', orgId);

  const seedNodes = [
    ['NX-742-ALPHA', 'us-west-1', '192.168.1.104'],
    ['NX-901-GAMMA', 'us-east-1', '192.168.1.201'],
    ['NX-214-BETA', 'eu-central-1', '10.0.4.52'],
    ['NX-005-OMNI', 'ap-south-1', '10.12.8.11']
  ];

  const insertNode = db.prepare('INSERT INTO nodes (id, name, region, ip_address) VALUES (?, ?, ?, ?)');
  seedNodes.forEach(node => insertNode.run(node[0], node[0], node[1], node[2]));

  db.prepare('INSERT INTO alerts (id, severity, description, source) VALUES (?, ?, ?, ?)')
    .run('alert_1', 'CRITICAL', 'Neural Engine latency exceeded 500ms', 'Cluster A-14');
}

export default db;
