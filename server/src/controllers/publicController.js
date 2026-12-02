const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { GYM_INFO, DEFAULT_FACILITIES, DEFAULT_TRAINERS, DEFAULT_PLANS } = require('../utils/constants');
const dataStore = require('../utils/dataStore');
const { generateToken } = require('../utils/token');
const { getQrEnrollToken } = require('../config/secrets');
const { validateImageInput } = require('../utils/imageValidator');

const QR_SECRET_TOKEN = getQrEnrollToken();

exports.getGymInfo = async (_req, res, next) => {
  try {
    let membersCount = 500;
    let trainersCount = 1;

    try {
      const membersResult = await pool.query(
        "SELECT COUNT(*) AS count FROM members WHERE status = 'active'"
      );
      if (membersResult.rows[0]?.count) {
        membersCount = parseInt(membersResult.rows[0].count, 10);
      }

      const trainersResult = await pool.query('SELECT COUNT(*) AS count FROM trainers');
      if (trainersResult.rows[0]?.count) {
        trainersCount = parseInt(trainersResult.rows[0].count, 10);
      }
    } catch (dbErr) {
      // Postgres not connected yet; fallback gracefully
    }

    res.json({
      ...GYM_INFO,
      stats: {
        members: membersCount,
        leadership: 2, // Priyank Patel (Founder) & Akshat Patel (Head Trainer)
        equipment: '50+',
        openDays: '6 Days',
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getPlans = async (_req, res, next) => {
  try {
    try {
      const result = await pool.query(
        `SELECT p.id, p.name, p.duration_days, p.price, p.description, p.features,
                pc.name AS category_name, pc.slug AS category_slug
         FROM plans p
         JOIN plan_categories pc ON p.category_id = pc.id
         WHERE p.is_active = true
         ORDER BY pc.name, p.duration_days`
      );

      if (result.rows.length > 0) {
        // Group plans by category
        const grouped = {};
        for (const row of result.rows) {
          const key = row.category_slug;
          if (!grouped[key]) {
            grouped[key] = { category: row.category_name, slug: key, plans: [] };
          }
          grouped[key].plans.push({
            id: row.id,
            name: row.name,
            duration_days: row.duration_days,
            price: parseFloat(row.price),
            description: row.description,
            features: row.features,
          });
        }
        return res.json(Object.values(grouped));
      }
    } catch (dbErr) {
      // Fallback
    }

    res.json(DEFAULT_PLANS);
  } catch (err) {
    next(err);
  }
};

exports.getFacilities = async (_req, res, next) => {
  try {
    try {
      const result = await pool.query(
        'SELECT id, title, description, image_url FROM facilities ORDER BY id'
      );
      if (result.rows.length > 0) {
        return res.json(result.rows);
      }
    } catch (dbErr) {
      // Fallback
    }

    res.json(DEFAULT_FACILITIES);
  } catch (err) {
    next(err);
  }
};

exports.getTrainers = async (_req, res, next) => {
  try {
    try {
      const result = await pool.query(
        'SELECT id, name, specialization, image_url FROM trainers ORDER BY id'
      );
      if (result.rows.length > 0) {
        return res.json(result.rows);
      }
    } catch (dbErr) {
      // Fallback
    }

    res.json(DEFAULT_TRAINERS);
  } catch (err) {
    next(err);
  }
};

// =========================================================================
// QR CODE SELF-ENROLLMENT CONTROLLERS (RECEPTION DESK ACCESS ONLY)
// =========================================================================

/**
 * Validates QR access token and provides active membership plan options.
 * Restricts access to members who scanned the physical QR code placard.
 */
exports.getQREnrollConfig = async (req, res, next) => {
  try {
    const { token } = req.query;

    if (!token || token !== QR_SECRET_TOKEN) {
      return res.status(403).json({
        authorized: false,
        error: 'QR Verification Required. This self-enrollment page is exclusively accessible by scanning the official QR Code standee at the RB Fitness Gandevi reception desk.',
      });
    }

    const allPlans = await dataStore.getPlans();
    const plans = allPlans.filter((p) => p.is_active !== false);

    res.json({
      authorized: true,
      gym_name: 'RB Fitness Gandevi',
      location: 'Atmiya Complex, Near Main Bazar, Gandevi, Gujarat',
      leadership: 'Founded by Priyank Patel • Head Coach Akshat Patel',
      support_phone: '+91 91730 82488',
      plans,
      token: QR_SECRET_TOKEN,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Handles self-enrollment submission when a member scans the desk QR code.
 * Atomically writes to members, subscriptions (renewal ledger), payments, and users tables.
 * Eliminates manual entry for the gym owner.
 */
exports.submitQREnroll = async (req, res, next) => {
  try {
    const {
      token,
      name,
      phone,
      email,
      age,
      gender = 'male',
      address,
      photo_url = '',
      consent_accepted = false,
      plan_id = 1,
      payment_mode = 'UPI',
      utr_ref = '',
      password,
      emergency_phone = '',
    } = req.body;

    // 1. Strict QR Token Gate Check
    if (!token || token !== QR_SECRET_TOKEN) {
      return res.status(403).json({
        error: 'Unauthorized registration attempt. Please scan the official QR code at the RB Fitness reception counter.',
      });
    }

    // 2. DPDP Act 2023 Explicit Consent Check
    if (consent_accepted !== true && consent_accepted !== 'true') {
      return res.status(400).json({
        error: 'Consent is required under applicable privacy laws before submitting personal details and photograph.',
      });
    }

    // 3. Validate essential fields
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (minimum 2 characters).' });
    }

    const cleanPhone = String(phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number for WhatsApp updates.' });
    }

    // 4. Validate candidate selfie / picture (SVG/XSS blocked + strict cloud byte cap)
    const photoCheck = validateImageInput(photo_url, {
      maxBytes: 150 * 1024,
      fieldLabel: 'Candidate selfie',
    });
    if (!photoCheck.valid) {
      return res.status(400).json({ error: photoCheck.error });
    }
    const cleanPhoto = photoCheck.cleanValue;

    // 5. Find selected plan template
    const plans = await dataStore.getPlans();
    const selectedPlan = plans.find((p) => String(p.id) === String(plan_id)) || plans[0];
    const planPrice = parseFloat(selectedPlan.default_price || selectedPlan.price || 1000);

    // 6. Construct Member Notes
    const cleanUtr = utr_ref ? utr_ref.trim() : '';
    const noteParts = ['Self-enrolled via Reception Desk QR Code'];
    if (cleanUtr) noteParts.push(`UTR/Ref: ${cleanUtr}`);
    if (emergency_phone) noteParts.push(`Emergency: ${emergency_phone}`);

    const cleanEmail = email && email.includes('@')
      ? email.toLowerCase().trim()
      : `lifter_${cleanPhone.slice(-4)}@rbfitness.local`;

    // 7. Store atomically in Database (members + subscriptions + payments) with consent audit timestamp
    const newMemberDetail = await dataStore.createMemberWithInitialPlan({
      name: name.trim(),
      phone: cleanPhone,
      email: cleanEmail,
      age: parseInt(age, 10) || null,
      gender: gender || 'male',
      address: address ? address.trim() : 'Gandevi, Navsari',
      photo_url: cleanPhoto,
      consent_accepted: true,
      consent_timestamp: new Date().toISOString(),
      plan_id: selectedPlan.id,
      agreed_price: planPrice,
      payment_mode: payment_mode || 'UPI',
      amount_paid: planPrice,
      notes: noteParts.join(' • '),
    });

    // 6. Return pure numeric ID without prefix or suffix (no customer login account created)
    res.status(201).json({
      success: true,
      message: `Welcome to RB Fitness, ${name.trim()}! Your registration is complete.`,
      id: newMemberDetail.id, // Pure numeric ID
      member_id: newMemberDetail.id,
      biometric_id: String(newMemberDetail.id), // Pure numeric ID without prefix/suffix
      name: newMemberDetail.name,
      photo_url: newMemberDetail.photo_url || '',
      plan_name: selectedPlan.name,
      effective_due_date: newMemberDetail.effective_due_date,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Public Gym Floor Gallery (4 Slots)
 */
exports.getGallery = async (_req, res, next) => {
  try {
    const gallery = await dataStore.getGallery();
    res.json(gallery);
  } catch (err) {
    next(err);
  }
};
