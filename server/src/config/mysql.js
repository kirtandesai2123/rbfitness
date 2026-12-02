const mysql = require('mysql2/promise');

let pool = null;
let initialized = false;
let initPromise = null;
let activeHost = null;
let lastConnectionError = null;

function isMysqlConfigured() {
  const conn = String(process.env.DB_CONNECTION || process.env.DB_CLIENT || '').toLowerCase();
  if (conn === 'mysql' || conn === 'mysql2') return true;
  if (String(process.env.DB_PORT) === '3306') return true;
  if (process.env.DB_NAME && process.env.DB_NAME.startsWith('u689131217_')) return true;
  if (process.env.MYSQL_HOST || process.env.MYSQL_URL) return true;
  return false;
}

function getCandidateHosts() {
  const configured = (process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost').trim();
  const list = [configured];
  if (configured !== 'localhost') list.push('localhost');
  if (configured !== '127.0.0.1') list.push('127.0.0.1');
  return [...new Set(list)];
}

async function createAndTestPool(host) {
  const candidatePool = mysql.createPool({
    host,
    port: parseInt(process.env.MYSQL_PORT || process.env.DB_PORT, 10) || 3306,
    database: process.env.MYSQL_DATABASE || process.env.DB_NAME,
    user: process.env.MYSQL_USER || process.env.DB_USER,
    password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    connectTimeout: 8000,
    enableKeepAlive: true,
    dateStrings: true,
    charset: 'utf8mb4',
  });

  const conn = await candidatePool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
  return candidatePool;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS rbf_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    created_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS rbf_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    duration_days INT NOT NULL,
    default_price DECIMAL(10,2) NOT NULL,
    description TEXT,
    features LONGTEXT,
    category VARCHAR(100) DEFAULT 'Gym Membership',
    is_active TINYINT(1) DEFAULT 1,
    created_at VARCHAR(40)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS rbf_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    biometric_id VARCHAR(50),
    email VARCHAR(255),
    age INT NULL,
    gender VARCHAR(20) DEFAULT 'male',
    address TEXT,
    photo_url MEDIUMTEXT,
    consent_accepted TINYINT(1) DEFAULT 1,
    consent_timestamp VARCHAR(40),
    original_join_date DATE NOT NULL,
    notes TEXT,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    INDEX idx_rbf_members_bio (biometric_id),
    INDEX idx_rbf_members_phone (phone)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS rbf_subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    plan_id INT NOT NULL,
    plan_name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    agreed_price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    INDEX idx_rbf_sub_member (member_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS rbf_payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subscription_id INT NOT NULL,
    member_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_mode VARCHAR(30) DEFAULT 'UPI',
    notes TEXT,
    created_at VARCHAR(40) NOT NULL,
    INDEX idx_rbf_pay_member (member_id),
    INDEX idx_rbf_pay_sub (subscription_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS rbf_gallery (
    id INT PRIMARY KEY,
    slot INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    image_url MEDIUMTEXT NOT NULL,
    updated_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

async function seedInitialDataIfEmpty(activePool) {
  const fileDb = require('../utils/fileDb');

  // 1. Seed users if empty
  const [[{ cnt: userCount }]] = await activePool.query('SELECT COUNT(*) AS cnt FROM rbf_users');
  if (userCount === 0) {
    const users = fileDb.getUsers();
    for (const u of users) {
      await activePool.query(
        'INSERT IGNORE INTO rbf_users (id, email, password_hash, name, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [u.id, u.email, u.password_hash, u.name, u.role || 'customer', u.created_at || new Date().toISOString()]
      );
    }
  }

  // 2. Seed plans if empty
  const [[{ cnt: planCount }]] = await activePool.query('SELECT COUNT(*) AS cnt FROM rbf_plans');
  if (planCount === 0) {
    const plans = fileDb.getPlans();
    for (const p of plans) {
      await activePool.query(
        'INSERT IGNORE INTO rbf_plans (id, name, duration_days, default_price, description, features, category, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          p.id,
          p.name,
          p.duration_days,
          p.default_price,
          p.description || '',
          JSON.stringify(p.features || []),
          p.category || 'Gym Membership',
          p.is_active === false ? 0 : 1,
          new Date().toISOString(),
        ]
      );
    }
  }

  // 3. Seed members, subscriptions & payments ONLY if rbf_members is completely empty
  const [[{ cnt: memberCount }]] = await activePool.query('SELECT COUNT(*) AS cnt FROM rbf_members');
  if (memberCount === 0) {
    const members = fileDb.getMembers();
    const subscriptions = fileDb.getSubscriptions();
    const payments = fileDb.getPayments();

    for (const m of members) {
      await activePool.query(
        `INSERT IGNORE INTO rbf_members
          (id, name, phone, biometric_id, email, age, gender, address, photo_url, consent_accepted, consent_timestamp, original_join_date, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          m.id,
          m.name,
          m.phone,
          m.biometric_id || String(m.id),
          m.email || '',
          m.age || null,
          m.gender || 'male',
          m.address || 'Gandevi, Navsari',
          m.photo_url || '',
          m.consent_accepted === false ? 0 : 1,
          m.consent_timestamp || m.created_at || new Date().toISOString(),
          m.original_join_date || new Date().toISOString().slice(0, 10),
          m.notes || '',
          m.created_at || new Date().toISOString(),
          m.updated_at || new Date().toISOString(),
        ]
      );
    }

    for (const s of subscriptions) {
      await activePool.query(
        `INSERT IGNORE INTO rbf_subscriptions
          (id, member_id, plan_id, plan_name, start_date, end_date, agreed_price, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.id,
          s.member_id,
          s.plan_id,
          s.plan_name,
          s.start_date,
          s.end_date,
          s.agreed_price,
          s.status || 'active',
          s.created_at || new Date().toISOString(),
          s.updated_at || new Date().toISOString(),
        ]
      );
    }

    for (const p of payments) {
      await activePool.query(
        `INSERT IGNORE INTO rbf_payments
          (id, subscription_id, member_id, amount, payment_mode, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.subscription_id,
          p.member_id,
          p.amount,
          p.payment_mode || 'UPI',
          p.notes || '',
          p.created_at || new Date().toISOString(),
        ]
      );
    }
  }

  // 4. Seed gallery slots if empty
  const [[{ cnt: galleryCount }]] = await activePool.query('SELECT COUNT(*) AS cnt FROM rbf_gallery');
  if (galleryCount === 0) {
    const gallery = fileDb.getGallery();
    for (const g of gallery) {
      const slotId = Number(g.slot || g.id);
      await activePool.query(
        'INSERT IGNORE INTO rbf_gallery (id, slot, title, image_url, updated_at) VALUES (?, ?, ?, ?, ?)',
        [slotId, slotId, g.title || `Gym Picture ${slotId}`, g.image_url, g.updated_at || new Date().toISOString()]
      );
    }
  }
}

async function getMysqlPool() {
  if (!isMysqlConfigured()) return null;
  if (initialized && pool) return pool;

  if (!initPromise) {
    initPromise = (async () => {
      const hosts = getCandidateHosts();
      let connectedPool = null;

      for (const host of hosts) {
        try {
          connectedPool = await createAndTestPool(host);
          activeHost = host;
          lastConnectionError = null;
          break;
        } catch (err) {
          lastConnectionError = `${host}: ${err.message}`;
        }
      }

      if (!connectedPool) {
        console.error('[MySQL] Unable to connect to configured MySQL database:', lastConnectionError);
        initPromise = null;
        return null;
      }

      for (const sql of SCHEMA_STATEMENTS) {
        await connectedPool.query(sql);
      }

      await seedInitialDataIfEmpty(connectedPool);
      pool = connectedPool;
      initialized = true;
      console.log(`[MySQL] Connected persistently to ${process.env.MYSQL_DATABASE || process.env.DB_NAME} via ${activeHost}`);
      return pool;
    })().catch((err) => {
      lastConnectionError = err.message;
      console.error('[MySQL] Initialization failed:', err.message);
      initPromise = null;
      return null;
    });
  }

  return initPromise;
}

function getMysqlDiagnostics() {
  return {
    configured: isMysqlConfigured(),
    connected: Boolean(pool && initialized),
    host: activeHost,
    lastError: lastConnectionError,
  };
}

module.exports = {
  isMysqlConfigured,
  getMysqlPool,
  getMysqlDiagnostics,
};
