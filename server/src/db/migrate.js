require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const pool = require('../config/db');

const migration = `
  -- Clean Slate: Drop old schema
  DROP TABLE IF EXISTS payments CASCADE;
  DROP TABLE IF EXISTS subscriptions CASCADE;
  DROP TABLE IF EXISTS members CASCADE;
  DROP TABLE IF EXISTS plans CASCADE;
  DROP TABLE IF EXISTS plan_categories CASCADE;
  DROP TABLE IF EXISTS facilities CASCADE;
  DROP TABLE IF EXISTS trainers CASCADE;
  DROP TABLE IF EXISTS users CASCADE;

  -- 1. USERS (Admin & Member Auth)
  CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );

  -- 2. PLANS (Reusable Templates)
  CREATE TABLE plans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    duration_days INTEGER NOT NULL,
    default_price DECIMAL(10,2) NOT NULL,
    description TEXT,
    features JSONB,
    category VARCHAR(100) DEFAULT 'Gym Membership',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
  );

  -- 3. MEMBERS (Static Profile Data - Never Overwrite Dates Here!)
  CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    biometric_id VARCHAR(50) UNIQUE,
    email VARCHAR(255),
    age INTEGER,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    address TEXT,
    photo_url TEXT,
    consent_accepted BOOLEAN DEFAULT true,
    consent_timestamp TIMESTAMP DEFAULT NOW(),
    original_join_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );

  -- 4. SUBSCRIPTIONS (The Renewal Ledger - Append-Only!)
  CREATE TABLE subscriptions (
    id SERIAL PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    plan_id INTEGER NOT NULL REFERENCES plans(id),
    plan_name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    agreed_price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'queued', 'expired')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );

  -- 5. PAYMENTS (Linked to Subscription & Member for Partial/Full Payments)
  CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    subscription_id INTEGER NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_mode VARCHAR(20) DEFAULT 'UPI' CHECK (payment_mode IN ('UPI', 'Cash', 'Card', 'NetBanking')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  );

  -- 6. FACILITIES (Scraped Gym Assets)
  CREATE TABLE facilities (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  );

  -- 7. LEADERSHIP / TRAINERS
  CREATE TABLE trainers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100),
    specialization VARCHAR(255),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  );
`;

async function migrate() {
  console.log('Running clean-slate migrations...');
  try {
    await pool.query(migration);
    console.log('Migrations completed successfully.');
  } catch (err) {
    console.error('Migration failed (PostgreSQL may be offline for local dev):', err.message);
  } finally {
    await pool.end();
  }
}

migrate();
