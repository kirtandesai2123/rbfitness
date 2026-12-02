const { validationResult } = require('express-validator');
const dataStore = require('../utils/dataStore');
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
    const metrics = await dataStore.getDashboardMetrics();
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

    const decorated = await dataStore.getDecoratedMembersList({ search, statusFilter: status });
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
    res.json({ next_biometric_id: await dataStore.getNextBiometricId() });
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
    const detail = await dataStore.getMemberDetail(id);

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

    const newMemberDetail = await dataStore.createMemberWithInitialPlan({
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

    let resolvedPhoto;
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

    const updated = await dataStore.updateMemberProfile(id, {
      name,
      phone,
      biometric_id,
      email,
      age,
      gender,
      address,
      photo_url: resolvedPhoto,
      notes,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    res.json(updated);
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
    const deleted = await dataStore.deleteMemberById(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Member not found.' });
    }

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

    const detail = await dataStore.getMemberDetail(id);
    if (!detail) return res.status(404).json({ error: 'Member not found.' });

    const plans = await dataStore.getPlans();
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

    const result = await dataStore.renewMemberSubscription({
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

    const result = await dataStore.addSubscriptionPayment({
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
exports.getPlans = async (_req, res, next) => {
  try {
    res.json(await dataStore.getPlans());
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// 11. GET MEMBER WHATSAPP FEE RENEWAL REMINDER PROMPT
// -------------------------------------------------------------
exports.getMemberWhatsAppReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const member = await dataStore.getMemberDetail(id);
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
    const reminders = await getDueRenewalPrompts(days);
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
    res.json(await dataStore.getGallery());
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
    const updated = await dataStore.updateGallerySlot(slot, { image_url: imageCheck.cleanValue, title });
    res.json({
      success: true,
      message: `Gym photo #${slot} successfully updated!`,
      gallery_item: updated,
      gallery: await dataStore.getGallery(),
    });
  } catch (err) {
    next(err);
  }
};
