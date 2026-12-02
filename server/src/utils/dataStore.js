const fileDb = require('./fileDb');
const { getMysqlPool, getMysqlDiagnostics } = require('../config/mysql');
const {
  getTodayStr,
  calculateRenewalDates,
  computeMemberAccess,
  resolveSubscriptionStatus,
} = require('./subscriptionEngine');

function parsePlanRow(row) {
  let features = [];
  if (Array.isArray(row.features)) {
    features = row.features;
  } else if (typeof row.features === 'string' && row.features.trim()) {
    try {
      features = JSON.parse(row.features);
    } catch {
      features = [];
    }
  }
  return {
    id: Number(row.id),
    name: row.name,
    duration_days: Number(row.duration_days),
    default_price: parseFloat(row.default_price),
    description: row.description || '',
    features,
    category: row.category || 'Gym Membership',
    is_active: row.is_active === 1 || row.is_active === true,
  };
}

function normalizeMemberRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    phone: row.phone,
    biometric_id: row.biometric_id ? String(row.biometric_id) : String(row.id),
    email: row.email || '',
    age: row.age !== null && row.age !== undefined ? Number(row.age) : null,
    gender: row.gender || 'male',
    address: row.address || 'Gandevi, Navsari',
    photo_url: row.photo_url || '',
    consent_accepted: row.consent_accepted === 1 || row.consent_accepted === true,
    consent_timestamp: row.consent_timestamp || null,
    original_join_date: row.original_join_date ? String(row.original_join_date).slice(0, 10) : getTodayStr(),
    notes: row.notes || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function normalizeSubRow(row) {
  return {
    id: Number(row.id),
    member_id: Number(row.member_id),
    plan_id: Number(row.plan_id),
    plan_name: row.plan_name,
    start_date: String(row.start_date).slice(0, 10),
    end_date: String(row.end_date).slice(0, 10),
    agreed_price: parseFloat(row.agreed_price),
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function normalizePaymentRow(row) {
  return {
    id: Number(row.id),
    subscription_id: Number(row.subscription_id),
    member_id: Number(row.member_id),
    amount: parseFloat(row.amount),
    payment_mode: row.payment_mode || 'UPI',
    notes: row.notes || '',
    created_at: row.created_at,
  };
}

function computeNextBioIdFromList(members) {
  if (!members || members.length === 0) return '1';
  const maxBio = members.reduce((max, m) => {
    const num = parseInt(String(m.biometric_id || '').replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  const maxId = members.reduce((max, m) => {
    const num = Number(m.id) || 0;
    return num > max ? num : max;
  }, 0);
  return String(Math.max(maxBio, maxId) + 1);
}

// -------------------------------------------------------------
// USERS & PLANS
// -------------------------------------------------------------
async function findUserByEmail(email) {
  const pool = await getMysqlPool();
  if (pool) {
    const [rows] = await pool.query('SELECT * FROM rbf_users WHERE LOWER(email) = LOWER(?) LIMIT 1', [
      email.trim(),
    ]);
    return rows[0] || null;
  }
  const users = fileDb.getUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
}

async function findUserById(id) {
  const pool = await getMysqlPool();
  if (pool) {
    const [rows] = await pool.query('SELECT id, email, name, role FROM rbf_users WHERE id = ? LIMIT 1', [
      id,
    ]);
    return rows[0] || null;
  }
  const users = fileDb.getUsers();
  return users.find((u) => String(u.id) === String(id)) || null;
}

async function getPlans() {
  const pool = await getMysqlPool();
  if (pool) {
    const [rows] = await pool.query('SELECT * FROM rbf_plans ORDER BY id ASC');
    return rows.map(parsePlanRow);
  }
  return fileDb.getPlans();
}

// -------------------------------------------------------------
// MEMBERS READ & DECORATION
// -------------------------------------------------------------
async function getDecoratedMembersList({ search = '', statusFilter = '' } = {}) {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.getDecoratedMembersList({ search, statusFilter });
  }

  const [mRows] = await pool.query('SELECT * FROM rbf_members ORDER BY id DESC');
  const [sRows] = await pool.query('SELECT * FROM rbf_subscriptions ORDER BY start_date ASC');
  const [pRows] = await pool.query('SELECT * FROM rbf_payments');

  const members = mRows.map(normalizeMemberRow);
  const subscriptions = sRows.map(normalizeSubRow);
  const payments = pRows.map(normalizePaymentRow);
  const todayStr = getTodayStr();

  const decorated = members.map((m) => {
    const memberSubs = subscriptions
      .filter((s) => s.member_id === m.id)
      .sort((a, b) => a.start_date.localeCompare(b.start_date));

    memberSubs.forEach((sub) => {
      sub.status = resolveSubscriptionStatus(sub.start_date, sub.end_date, todayStr);
    });

    const access = computeMemberAccess(memberSubs, m.original_join_date);
    const activeSub =
      memberSubs.find((s) => s.status === 'active') ||
      memberSubs.find((s) => s.status === 'queued') ||
      memberSubs[memberSubs.length - 1] ||
      null;
    const queuedSub = memberSubs.find((s) => s.status === 'queued') || null;

    const memberPayments = payments.filter((p) => p.member_id === m.id);
    const totalPaid = memberPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const totalAgreed = memberSubs.reduce((sum, s) => sum + (parseFloat(s.agreed_price) || 0), 0);
    const balanceDue = Math.max(0, totalAgreed - totalPaid);

    return {
      ...m,
      effective_due_date: access.maxEndDate,
      effective_status: access.effectiveStatus,
      biometric_status: access.biometricStatus,
      days_left: access.daysLeft,
      renewal_count: access.renewalCount,
      suppress_reminders: access.suppressReminders,
      reminder_due: access.reminderDue,
      active_plan_name: activeSub ? activeSub.plan_name : 'No Plan',
      latest_subscription: activeSub,
      has_queued_renewal: !!queuedSub,
      queued_subscription: queuedSub,
      total_paid: totalPaid,
      total_agreed: totalAgreed,
      balance_due: balanceDue,
      payment_status: balanceDue === 0 ? 'paid' : totalPaid > 0 ? 'partial' : 'unpaid',
      subscriptions_count: memberSubs.length,
    };
  });

  let filtered = decorated;
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (m) =>
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.phone && m.phone.includes(q)) ||
        (m.biometric_id && m.biometric_id.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q))
    );
  }

  if (statusFilter) {
    if (statusFilter === 'active') {
      filtered = filtered.filter((m) => m.effective_status === 'active');
    } else if (statusFilter === 'expired') {
      filtered = filtered.filter((m) => m.effective_status === 'expired');
    } else if (statusFilter === 'partial') {
      filtered = filtered.filter((m) => m.payment_status === 'partial');
    }
  }

  filtered.sort((a, b) => Number(b.id) - Number(a.id));
  return filtered;
}

async function getMemberDetail(id) {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.getMemberDetail(id);
  }

  const [mRows] = await pool.query('SELECT * FROM rbf_members WHERE id = ? LIMIT 1', [id]);
  if (!mRows[0]) return null;
  const member = normalizeMemberRow(mRows[0]);

  const [sRows] = await pool.query(
    'SELECT * FROM rbf_subscriptions WHERE member_id = ? ORDER BY start_date DESC',
    [member.id]
  );
  const [pRows] = await pool.query('SELECT * FROM rbf_payments WHERE member_id = ? ORDER BY id ASC', [
    member.id,
  ]);

  const memberSubs = sRows.map(normalizeSubRow);
  const payments = pRows.map(normalizePaymentRow);
  const todayStr = getTodayStr();

  const subsWithPayments = memberSubs.map((sub) => {
    const subPayments = payments.filter((p) => p.subscription_id === sub.id);
    const subPaid = subPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const balance = Math.max(0, (parseFloat(sub.agreed_price) || 0) - subPaid);
    const status = resolveSubscriptionStatus(sub.start_date, sub.end_date, todayStr);

    return {
      ...sub,
      status,
      payments: subPayments,
      total_paid: subPaid,
      balance,
      payment_status: balance === 0 ? 'paid' : subPaid > 0 ? 'partial' : 'unpaid',
    };
  });

  const access = computeMemberAccess(memberSubs, member.original_join_date);

  return {
    ...member,
    effective_due_date: access.maxEndDate,
    effective_status: access.effectiveStatus,
    biometric_status: access.biometricStatus,
    days_left: access.daysLeft,
    renewal_count: access.renewalCount,
    subscriptions: subsWithPayments,
    all_payments: payments,
  };
}

async function getNextBiometricId() {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.getNextBiometricId();
  }
  const [rows] = await pool.query('SELECT id, biometric_id FROM rbf_members');
  return computeNextBioIdFromList(rows);
}

// -------------------------------------------------------------
// CREATE / UPDATE / DELETE MEMBER
// -------------------------------------------------------------
async function createMemberWithInitialPlan(data) {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.createMemberWithInitialPlan(data);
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
    consent_accepted = true,
    consent_timestamp = null,
    plan_id,
    agreed_price,
    payment_mode = 'UPI',
    amount_paid,
    notes = '',
  } = data;

  const plans = await getPlans();
  const plan = plans.find((p) => String(p.id) === String(plan_id)) || plans[0];
  const finalPrice = agreed_price ? parseFloat(agreed_price) : plan.default_price;
  const initialAmount = amount_paid !== undefined ? parseFloat(amount_paid) : finalPrice;
  const todayStr = getTodayStr();
  const nowIso = new Date().toISOString();

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existingRows] = await conn.query('SELECT id, biometric_id FROM rbf_members');
    const requestedBio = biometric_id ? String(biometric_id).replace(/[^0-9]/g, '') : '';
    const bioAlreadyUsed =
      requestedBio && existingRows.some((m) => String(m.biometric_id) === requestedBio);
    const resolvedBiometricId =
      requestedBio && !bioAlreadyUsed ? requestedBio : computeNextBioIdFromList(existingRows);

    const [mResult] = await conn.query(
      `INSERT INTO rbf_members
        (name, phone, biometric_id, email, age, gender, address, photo_url, consent_accepted, consent_timestamp, original_join_date, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        phone.trim(),
        resolvedBiometricId,
        email ? email.trim() : '',
        parseInt(age, 10) || null,
        gender || 'male',
        address ? address.trim() : 'Gandevi, Navsari',
        photo_url ? String(photo_url) : '',
        consent_accepted ? 1 : 0,
        consent_timestamp || nowIso,
        todayStr,
        notes || '',
        nowIso,
        nowIso,
      ]
    );
    const newMemberId = mResult.insertId;

    const dateCalc = calculateRenewalDates(null, plan.duration_days, false);
    const [sResult] = await conn.query(
      `INSERT INTO rbf_subscriptions
        (member_id, plan_id, plan_name, start_date, end_date, agreed_price, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newMemberId,
        plan.id,
        plan.name,
        dateCalc.startDate,
        dateCalc.endDate,
        finalPrice,
        dateCalc.status,
        nowIso,
        nowIso,
      ]
    );
    const newSubId = sResult.insertId;

    if (initialAmount > 0) {
      await conn.query(
        `INSERT INTO rbf_payments (subscription_id, member_id, amount, payment_mode, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          newSubId,
          newMemberId,
          initialAmount,
          payment_mode || 'UPI',
          notes || 'Initial subscription payment',
          nowIso,
        ]
      );
    }

    await conn.commit();
    return getMemberDetail(newMemberId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function updateMemberProfile(id, updates) {
  const pool = await getMysqlPool();
  if (!pool) {
    const members = fileDb.getMembers();
    const idx = members.findIndex((m) => String(m.id) === String(id));
    if (idx === -1) return null;

    const { name, phone, biometric_id, email, age, gender, address, photo_url, notes } = updates;
    members[idx] = {
      ...members[idx],
      name: name !== undefined ? name.trim() : members[idx].name,
      phone: phone !== undefined ? phone.trim() : members[idx].phone,
      biometric_id: biometric_id !== undefined ? biometric_id.trim() : members[idx].biometric_id,
      email: email !== undefined ? email.trim() : members[idx].email,
      age: age ? parseInt(age, 10) : members[idx].age,
      gender: gender || members[idx].gender,
      address: address !== undefined ? address.trim() : members[idx].address,
      photo_url: photo_url !== undefined ? photo_url : members[idx].photo_url,
      notes: notes !== undefined ? notes : members[idx].notes,
      updated_at: new Date().toISOString(),
    };
    fileDb.saveMembers(members);
    return fileDb.getMemberDetail(id);
  }

  const existing = await getMemberDetail(id);
  if (!existing) return null;

  const { name, phone, biometric_id, email, age, gender, address, photo_url, notes } = updates;
  const nowIso = new Date().toISOString();

  await pool.query(
    `UPDATE rbf_members
     SET name = ?, phone = ?, biometric_id = ?, email = ?, age = ?, gender = ?, address = ?, photo_url = ?, notes = ?, updated_at = ?
     WHERE id = ?`,
    [
      name !== undefined ? name.trim() : existing.name,
      phone !== undefined ? phone.trim() : existing.phone,
      biometric_id !== undefined ? biometric_id.trim() : existing.biometric_id,
      email !== undefined ? email.trim() : existing.email,
      age ? parseInt(age, 10) : existing.age,
      gender || existing.gender,
      address !== undefined ? address.trim() : existing.address,
      photo_url !== undefined ? photo_url : existing.photo_url,
      notes !== undefined ? notes : existing.notes,
      nowIso,
      existing.id,
    ]
  );

  return getMemberDetail(existing.id);
}

async function deleteMemberById(id) {
  const pool = await getMysqlPool();
  if (!pool) {
    const members = fileDb.getMembers();
    const filteredMembers = members.filter((m) => String(m.id) !== String(id));
    if (filteredMembers.length === members.length) return false;
    fileDb.saveMembers(filteredMembers);

    const subscriptions = fileDb.getSubscriptions();
    fileDb.saveSubscriptions(subscriptions.filter((s) => String(s.member_id) !== String(id)));

    const payments = fileDb.getPayments();
    fileDb.savePayments(payments.filter((p) => String(p.member_id) !== String(id)));
    return true;
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM rbf_payments WHERE member_id = ?', [id]);
    await conn.query('DELETE FROM rbf_subscriptions WHERE member_id = ?', [id]);
    const [res] = await conn.query('DELETE FROM rbf_members WHERE id = ?', [id]);
    await conn.commit();
    return res.affectedRows > 0;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// -------------------------------------------------------------
// RENEWALS, PAYMENTS & METRICS
// -------------------------------------------------------------
async function renewMemberSubscription(data) {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.renewMemberSubscription(data);
  }

  const {
    member_id,
    plan_id,
    agreed_price,
    payment_mode = 'UPI',
    amount_paid,
    continue_from_last_expiry = false,
    override_dates = null,
    notes = '',
  } = data;

  const member = await getMemberDetail(member_id);
  if (!member) throw new Error('Member not found');

  const plans = await getPlans();
  const plan = plans.find((p) => String(p.id) === String(plan_id)) || plans[0];
  const latestEndDate = member.effective_due_date || null;
  const dateCalc = calculateRenewalDates(
    latestEndDate,
    plan.duration_days,
    continue_from_last_expiry,
    override_dates
  );

  const finalPrice = agreed_price !== undefined ? parseFloat(agreed_price) : plan.default_price;
  const payAmount = amount_paid !== undefined ? parseFloat(amount_paid) : finalPrice;
  const nowIso = new Date().toISOString();

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [sResult] = await conn.query(
      `INSERT INTO rbf_subscriptions
        (member_id, plan_id, plan_name, start_date, end_date, agreed_price, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        member.id,
        plan.id,
        plan.name,
        dateCalc.startDate,
        dateCalc.endDate,
        finalPrice,
        dateCalc.status,
        nowIso,
        nowIso,
      ]
    );
    const newSubId = sResult.insertId;

    const newSubscription = {
      id: newSubId,
      member_id: member.id,
      plan_id: plan.id,
      plan_name: plan.name,
      start_date: dateCalc.startDate,
      end_date: dateCalc.endDate,
      agreed_price: finalPrice,
      status: dateCalc.status,
      created_at: nowIso,
      updated_at: nowIso,
    };

    let paymentRecord = null;
    if (payAmount > 0) {
      const [pResult] = await conn.query(
        `INSERT INTO rbf_payments (subscription_id, member_id, amount, payment_mode, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [newSubId, member.id, payAmount, payment_mode || 'UPI', notes || `Renewal for ${plan.name}`, nowIso]
      );
      paymentRecord = {
        id: pResult.insertId,
        subscription_id: newSubId,
        member_id: member.id,
        amount: payAmount,
        payment_mode: payment_mode || 'UPI',
        notes: notes || `Renewal for ${plan.name}`,
        created_at: nowIso,
      };
    }

    await conn.commit();
    return {
      subscription: newSubscription,
      payment: paymentRecord,
      calculation: dateCalc,
      member: await getMemberDetail(member.id),
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function addSubscriptionPayment({ subscription_id, amount, payment_mode = 'UPI', notes = '' }) {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.addSubscriptionPayment({ subscription_id, amount, payment_mode, notes });
  }

  const [sRows] = await pool.query('SELECT * FROM rbf_subscriptions WHERE id = ? LIMIT 1', [
    subscription_id,
  ]);
  const sub = sRows[0] ? normalizeSubRow(sRows[0]) : null;
  if (!sub) throw new Error('Subscription not found');

  const payAmount = parseFloat(amount);
  if (isNaN(payAmount) || payAmount <= 0) throw new Error('Valid payment amount required');

  const nowIso = new Date().toISOString();
  const [pResult] = await pool.query(
    `INSERT INTO rbf_payments (subscription_id, member_id, amount, payment_mode, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [sub.id, sub.member_id, payAmount, payment_mode || 'UPI', notes || 'Installment payment', nowIso]
  );

  const [pRows] = await pool.query('SELECT * FROM rbf_payments WHERE subscription_id = ?', [sub.id]);
  const totalPaid = pRows.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const balance = Math.max(0, sub.agreed_price - totalPaid);

  return {
    payment: {
      id: pResult.insertId,
      subscription_id: sub.id,
      member_id: sub.member_id,
      amount: payAmount,
      payment_mode: payment_mode || 'UPI',
      notes: notes || 'Installment payment',
      created_at: nowIso,
    },
    total_paid: totalPaid,
    balance,
    payment_status: balance === 0 ? 'paid' : 'partial',
  };
}

async function getDashboardMetrics() {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.getDashboardMetrics();
  }

  const members = await getDecoratedMembersList();
  const [pRows] = await pool.query('SELECT * FROM rbf_payments ORDER BY created_at DESC');
  const payments = pRows.map(normalizePaymentRow);

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.effective_status === 'active').length;
  const expiredMembers = members.filter((m) => m.effective_status === 'expired').length;
  const queuedRenewals = members.filter((m) => m.has_queued_renewal).length;
  const partialPayments = members.filter((m) => m.payment_status === 'partial').length;
  const totalRevenue = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);

  const recentPayments = payments.slice(0, 5).map((p) => {
    const member = members.find((m) => m.id === p.member_id);
    return {
      ...p,
      member_name: member ? member.name : 'Unknown Member',
    };
  });

  return {
    totalMembers,
    activeMembers,
    expiredMembers,
    queuedRenewals,
    partialPayments,
    totalRevenue,
    recentPayments,
  };
}

// -------------------------------------------------------------
// GALLERY
// -------------------------------------------------------------
async function getGallery() {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.getGallery();
  }
  const [rows] = await pool.query('SELECT * FROM rbf_gallery ORDER BY slot ASC');
  return rows.map((r) => ({
    id: Number(r.id),
    slot: Number(r.slot),
    title: r.title,
    image_url: r.image_url,
    updated_at: r.updated_at,
  }));
}

async function updateGallerySlot(slotNum, { image_url, title }) {
  const pool = await getMysqlPool();
  if (!pool) {
    return fileDb.updateGallerySlot(slotNum, { image_url, title });
  }

  const num = Number(slotNum);
  const [existingRows] = await pool.query('SELECT * FROM rbf_gallery WHERE slot = ? LIMIT 1', [num]);
  const existing = existingRows[0];
  const nowIso = new Date().toISOString();
  const finalTitle = title || (existing ? existing.title : `Gym Floor Picture ${num}`);
  const finalImg = image_url || (existing ? existing.image_url : '/assets/about_us.jpg');

  await pool.query(
    `INSERT INTO rbf_gallery (id, slot, title, image_url, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE title = VALUES(title), image_url = VALUES(image_url), updated_at = VALUES(updated_at)`,
    [num, num, finalTitle, finalImg, nowIso]
  );

  return {
    id: num,
    slot: num,
    title: finalTitle,
    image_url: finalImg,
    updated_at: nowIso,
  };
}

async function getStorageMode() {
  await getMysqlPool();
  const diag = getMysqlDiagnostics();
  return diag.connected ? 'mysql' : 'file';
}

module.exports = {
  findUserByEmail,
  findUserById,
  getPlans,
  getDecoratedMembersList,
  getMemberDetail,
  getNextBiometricId,
  createMemberWithInitialPlan,
  updateMemberProfile,
  deleteMemberById,
  renewMemberSubscription,
  addSubscriptionPayment,
  getDashboardMetrics,
  getGallery,
  updateGallerySlot,
  getStorageMode,
  getMysqlDiagnostics,
};
