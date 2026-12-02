const { validationResult } = require('express-validator');
const pool = require('../config/db');
const {
  getMembers,
  saveMembers,
  getSubscriptions,
  saveSubscriptions,
  getPayments,
  savePayments,
  getPlans,
  getDecoratedMembersList,
  getMemberDetail,
  getNextBiometricId,
  createMemberWithInitialPlan,
  renewMemberSubscription,
  addSubscriptionPayment,
  getDashboardMetrics,
  getGallery,
  updateGallerySlot,
} = require('../utils/fileDb');
const { calculateRenewalDates } = require('../utils/subscriptionEngine');
const {
  generateWhatsAppRenewalPrompt,
  getDueRenewalPrompts,
} = require('../utils/whatsappHelper');
const { validateImageInput } = require('../utils/imageValidator');

// -------------------------------------------------------------
// 1. DASHBOARD METRICS
// -------------------------------------------------------------
exports.getDashboard = async (_req, res, next) => {
  try {
    // Try PostgreSQL
    try {
      const membersCountRes = await pool.query('SELECT COUNT(*) AS total FROM members');
      const paymentsSumRes = await pool.query('SELECT COALESCE(SUM(amount), 0) AS revenue FROM payments');

      if (membersCountRes.rows[0]) {
        // Fall through or build full sql
      }
    } catch (e) {
      // Postgres offline, use fileDb
    }

    const metrics = getDashboardMetrics();
    res.json(metrics);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 2. GET MEMBERS LIST (WITH PAGINATION, SEARCH & STATUS FILTERS)
// -------------------------------------------------------------
exports.getMembers = async (req, res, next) => {
  try {
    const {
      search = '',
      page = 1,
      limit = 20,
      status, // 'active', 'expired', 'partial'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const decorated = getDecoratedMembersList({ search, statusFilter: status });
    const total = decorated.length;
    const paginated = decorated.slice(offset, offset + limitNum);

    res.json({
      members: paginated,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 3. GET NEXT AUTO-INCREMENT BIOMETRIC ID
// -------------------------------------------------------------
exports.getNextMemberId = async (_req, res, next) => {
  try {
    res.json({ next_biometric_id: getNextBiometricId() });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 3b. GET SINGLE MEMBER DETAIL WITH COMPLETE RENEWAL LEDGER
// -------------------------------------------------------------
exports.getMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const detail = getMemberDetail(id);

    if (!detail) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    res.json(detail);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 4. CREATE NEW MEMBER (WITH ATOMIC INITIAL SUBSCRIPTION & PAYMENT)
// -------------------------------------------------------------
exports.createMember = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      phone,
      biometric_id,
      email,
      age,
      gender,
      address,
      photo_url = '',
      plan_id = 1,
      agreed_price,
      payment_mode = 'UPI',
      amount_paid,
      notes,
    } = req.body;

    const photoCheck = validateImageInput(photo_url, {
      maxBytes: 150 * 1024,
      fieldLabel: 'Member photo',
    });
    if (!photoCheck.valid) {
      return res.status(400).json({ error: photoCheck.error });
    }

    const newMemberDetail = createMemberWithInitialPlan({
      name,
      phone,
      biometric_id,
      email,
      age,
      gender,
      address,
      photo_url: photoCheck.cleanValue,
      plan_id,
      agreed_price,
      payment_mode,
      amount_paid,
      notes,
    });

    res.status(201).json(newMemberDetail);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 5. UPDATE STATIC PROFILE DATA (NEVER OVERWRITES SUBSCRIPTIONS!)
// -------------------------------------------------------------
exports.updateMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, biometric_id, email, age, gender, address, photo_url, notes } = req.body;

    const members = getMembers();
    const idx = members.findIndex((m) => String(m.id) === String(id));

    if (idx === -1) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    let resolvedPhoto = members[idx].photo_url;
    if (photo_url !== undefined) {
      const photoCheck = validateImageInput(photo_url, {
        maxBytes: 150 * 1024,
        fieldLabel: 'Member photo',
      });
      if (!photoCheck.valid) {
        return res.status(400).json({ error: photoCheck.error });
      }
      resolvedPhoto = photoCheck.cleanValue;
    }

    members[idx] = {
      ...members[idx],
      name: name !== undefined ? name.trim() : members[idx].name,
      phone: phone !== undefined ? phone.trim() : members[idx].phone,
      biometric_id: biometric_id !== undefined ? biometric_id.trim() : members[idx].biometric_id,
      email: email !== undefined ? email.trim() : members[idx].email,
      age: age ? parseInt(age, 10) : members[idx].age,
      gender: gender || members[idx].gender,
      address: address !== undefined ? address.trim() : members[idx].address,
      photo_url: resolvedPhoto,
      notes: notes !== undefined ? notes : members[idx].notes,
      updated_at: new Date().toISOString(),
    };

    saveMembers(members);
    res.json(getMemberDetail(id));
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 6. DELETE MEMBER (CASCADES SUBSCRIPTIONS & PAYMENTS)
// -------------------------------------------------------------
exports.deleteMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const members = getMembers();
    const filteredMembers = members.filter((m) => String(m.id) !== String(id));

    if (filteredMembers.length === members.length) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    saveMembers(filteredMembers);

    // Cascade delete subscriptions
    const subscriptions = getSubscriptions();
    const filteredSubs = subscriptions.filter((s) => String(s.member_id) !== String(id));
    saveSubscriptions(filteredSubs);

    // Cascade delete payments
    const payments = getPayments();
    const filteredPayments = payments.filter((p) => String(p.member_id) !== String(id));
    savePayments(filteredPayments);

    res.json({ message: 'Member and renewal history deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 7. PREVIEW RENEWAL DATES (ZERO MANUAL INPUT, REAL-TIME CALCULATION)
// -------------------------------------------------------------
exports.previewRenewal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { plan_id = 1, continue_from_last_expiry = false } = req.query;

    const detail = getMemberDetail(id);
    if (!detail) return res.status(404).json({ error: 'Member not found.' });

    const plans = getPlans();
    const plan = plans.find((p) => String(p.id) === String(plan_id)) || plans[0];

    const continueGrace = continue_from_last_expiry === 'true' || continue_from_last_expiry === true;

    // Use member's latest subscription end_date
    const latestEndDate = detail.effective_due_date || null;

    const calc = calculateRenewalDates(latestEndDate, plan.duration_days, continueGrace);

    res.json({
      member_id: detail.id,
      member_name: detail.name,
      biometric_id: detail.biometric_id,
      previous_end_date: latestEndDate,
      plan: {
        id: plan.id,
        name: plan.name,
        duration_days: plan.duration_days,
        default_price: plan.default_price,
      },
      calculation: calc,
    });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 8. RENEW MEMBERSHIP (APPEND-ONLY RENEWAL LEDGER)
// -------------------------------------------------------------
exports.renewMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      plan_id = 1,
      agreed_price,
      payment_mode = 'UPI',
      amount_paid,
      continue_from_last_expiry = false,
      override_dates = null,
      notes = '',
    } = req.body;

    const result = renewMemberSubscription({
      member_id: id,
      plan_id,
      agreed_price,
      payment_mode,
      amount_paid,
      continue_from_last_expiry,
      override_dates,
      notes,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 9. RECORD PARTIAL / INSTALLMENT PAYMENT
// -------------------------------------------------------------
exports.addPayment = async (req, res, next) => {
  try {
    const { id } = req.params; // subscription_id
    const { amount, payment_mode = 'UPI', notes = '' } = req.body;

    const result = addSubscriptionPayment({
      subscription_id: id,
      amount,
      payment_mode,
      notes,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 10. GET PLANS LIST
// -------------------------------------------------------------
exports.getPlans = async (_req, res) => {
  res.json(getPlans());
};

// -------------------------------------------------------------
// 11. GET MEMBER WHATSAPP FEE RENEWAL REMINDER PROMPT
// -------------------------------------------------------------
exports.getMemberWhatsAppReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const member = getMemberDetail(id);
    if (!member) {
      return res.status(404).json({ error: 'Member record not found' });
    }

    const reminder = generateWhatsAppRenewalPrompt(member);
    res.json(reminder);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 12. GET ALL DUE MEMBERS FOR WHATSAPP RENEWAL PROMPT
// -------------------------------------------------------------
exports.getDueWhatsAppReminders = async (req, res, next) => {
  try {
    const { days = 'all' } = req.query;
    const reminders = getDueRenewalPrompts(days);
    res.json({
      count: reminders.length,
      reminders,
    });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 13. DYNAMIC 4-PHOTO GYM GALLERY MANAGEMENT
// -------------------------------------------------------------
exports.getGallery = async (_req, res, next) => {
  try {
    res.json(getGallery());
  } catch (err) {
    next(err);
  }
};

exports.updateGallerySlot = async (req, res, next) => {
  try {
    const { slot } = req.params;
    const { image_url, title } = req.body;
    if (!image_url) {
      return res.status(400).json({ error: 'Image URL or image data is required' });
    }
    const imageCheck = validateImageInput(image_url, {
      maxBytes: 500 * 1024,
      fieldLabel: 'Gallery photo',
    });
    if (!imageCheck.valid) {
      return res.status(400).json({ error: imageCheck.error });
    }
    const updated = updateGallerySlot(slot, { image_url: imageCheck.cleanValue, title });
    res.json({
      success: true,
      message: `Gym photo #${slot} successfully updated!`,
      gallery_item: updated,
      gallery: getGallery(),
    });
  } catch (err) {
    next(err);
  }
};
