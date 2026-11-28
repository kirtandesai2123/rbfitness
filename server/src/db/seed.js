require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seed() {
  console.log('Seeding database...');

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // --- Admin user ---
    const passwordHash = await bcrypt.hash('admin123', 10);
    await client.query(
      `INSERT INTO users (email, password_hash, name, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      ['admin@rbfitness.com', passwordHash, 'Admin', 'admin']
    );
    console.log('  ✓ Admin user seeded');

    // --- Plan categories ---
    await client.query(
      `INSERT INTO plan_categories (name, slug) VALUES
        ('GYM', 'gym'),
        ('PERSONAL TRAINING', 'personal-training')
       ON CONFLICT (slug) DO NOTHING`
    );
    console.log('  ✓ Plan categories seeded');

    // Get category IDs
    const catResult = await client.query('SELECT id, slug FROM plan_categories');
    const categories = {};
    for (const row of catResult.rows) {
      categories[row.slug] = row.id;
    }

    // --- Plans (all under GYM category) ---
    const gymCatId = categories['gym'];
    await client.query(
      `INSERT INTO plans (name, duration_days, price, description, features, category_id) VALUES
        ('Monthly',      30,  1000.00, 'Full gym access for 1 month',    '["Full gym access", "Locker room", "Free WiFi"]', $1),
        ('Quarterly',    90,  2400.00, 'Full gym access for 3 months',   '["Full gym access", "Locker room", "Free WiFi", "Diet consultation"]', $1),
        ('Half Yearly', 180,  4500.00, 'Full gym access for 6 months',   '["Full gym access", "Locker room", "Free WiFi", "Diet consultation", "1 Personal training session/month"]', $1),
        ('Annual',      365,  9000.00, 'Full gym access for 12 months',  '["Full gym access", "Locker room", "Free WiFi", "Diet consultation", "2 Personal training sessions/month", "Priority support"]', $1)
       ON CONFLICT DO NOTHING`,
      [gymCatId]
    );
    console.log('  ✓ Plans seeded');

    // --- Facilities ---
    await client.query(
      `INSERT INTO facilities (title, description, image_url) VALUES
        ('Strength Training', 'State-of-the-art strength training equipment including squat racks, bench press, and cable machines.', NULL),
        ('Cardio Zone',       'Dedicated cardio area with treadmills, ellipticals, stationary bikes, and rowing machines.', NULL),
        ('Free Weights',      'Complete dumbbell and barbell sets ranging from 2.5 kg to 50 kg for all your free weight needs.', NULL),
        ('Stretching Area',   'Spacious stretching and yoga area with mats, foam rollers, and resistance bands.', NULL),
        ('CrossFit Zone',     'Fully equipped CrossFit zone with pull-up bars, kettlebells, battle ropes, and plyo boxes.', NULL)
       ON CONFLICT DO NOTHING`
    );
    console.log('  ✓ Facilities seeded');

    // --- Trainer: Only Akshat Patel ---
    await client.query(
      `INSERT INTO trainers (name, specialization, image_url) VALUES
        ('Akshat Patel', 'Founder & Head Coach — Strength & Body Recomposition', '/assets/TRAINER.JPEG')
       ON CONFLICT DO NOTHING`
    );
    console.log('  ✓ Trainer Akshat Patel seeded');

    await client.query('COMMIT');
    console.log('Seeding completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seeding failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
