const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const {
  getTodayStr,
  calculateRenewalDates,
  computeMemberAccess,
  resolveSubscriptionStatus,
} = require('./subscriptionEngine');

const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PLANS_FILE = path.join(DATA_DIR, 'plans.json');
const MEMBERS_FILE = path.join(DATA_DIR, 'members.json');
const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'subscriptions.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// -------------------------------------------------------------
// 1. DEFAULT PLANS (Reusable Templates)
// -------------------------------------------------------------
const DEFAULT_PLANS = [
  {
    id: 1,
    name: '1 Month Membership',
    duration_days: 30,
    default_price: 1000,
    description: 'Full gym floor access with morning and evening batches.',
    features: ['Full gym floor access (Mon–Sat)', 'Locker & changing amenities', 'Workout split support'],
    category: 'Gym Membership',
    is_active: true,
  },
  {
    id: 2,
    name: '3 Months (Quarterly)',
    duration_days: 90,
    default_price: 2400,
    description: 'Quarterly membership pack (Save ₹600).',
    features: ['Full gym floor & cardio floor', 'Diet consultation', 'Progress tracking with coach'],
    category: 'Gym Membership',
    is_active: true,
  },
  {
    id: 3,
    name: '6 Months (Half-Yearly)',
    duration_days: 180,
    default_price: 4500,
    description: 'Half-yearly blueprint for serious body recomposition.',
    features: ['6 Months unrestricted access', 'Complete body conditioning split', 'Free freeze option (10 days)'],
    category: 'Gym Membership',
    is_active: true,
  },
  {
    id: 4,
    name: '12 Months (Annual Elite)',
    duration_days: 365,
    default_price: 9000,
    description: 'Annual best-value membership (Just ₹750/month).',
    features: ['365 Days unrestricted access', 'Full nutrition & progressive overload plan', 'Priority coach consultation'],
    category: 'Gym Membership',
    is_active: true,
  },
  {
    id: 5,
    name: '1-on-1 Coaching with Akshat',
    duration_days: 30,
    default_price: 5000,
    description: 'Direct personal coaching by head trainer Akshat Patel.',
    features: ['Direct 1-on-1 floor supervision', 'Biomechanics form correction', 'Tailored Gujarati macro diet split'],
    category: 'Personal Coaching',
    is_active: true,
  },
];

// -------------------------------------------------------------
// 2. INITIALIZATION
// -------------------------------------------------------------
function initUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    const adminHash = bcrypt.hashSync('admin123', 10);
    const memberHash = bcrypt.hashSync('member123', 10);

    const initialUsers = [
      {
        id: 1,
        email: 'admin@rbfitness.com',
        password_hash: adminHash,
        name: 'Admin (Akshat Patel & Priyank Patel)',
        role: 'admin',
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        email: 'member@rbfitness.com',
        password_hash: memberHash,
        name: 'Aarav Mehta',
        role: 'customer',
        created_at: new Date().toISOString(),
      },
    ];
    fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), 'utf8');
  }
}

function initPlans() {
  if (!fs.existsSync(PLANS_FILE)) {
    fs.writeFileSync(PLANS_FILE, JSON.stringify(DEFAULT_PLANS, null, 2), 'utf8');
  }
}

// FRESH START: Start with 2 clean sample members demonstrating the 4-table append-only ledger
function initFreshData() {
  // If user asked to delete all database records and start fresh:
  // We initialize clean fresh tables
  initUsers();
  initPlans();

  if (!fs.existsSync(MEMBERS_FILE)) {
    const freshMembers = [
      {
        id: 1,
        name: 'Aarav Mehta',
        phone: '+91 98765 43210',
        biometric_id: 'BIO-101',
        email: 'member@rbfitness.com',
        age: 24,
        gender: 'male',
        address: 'Atmiya Complex Area, Gandevi',
        original_join_date: '2026-08-01',
        notes: 'Enjoys morning compound lifts',
        created_at: '2026-08-01T06:00:00.000Z',
        updated_at: '2026-08-01T06:00:00.000Z',
      },
      {
        id: 2,
        name: 'Neha Patel',
        phone: '+91 98251 11223',
        biometric_id: 'BIO-102',
        email: 'neha.patel@gmail.com',
        age: 27,
        gender: 'female',
        address: 'Near Gandevi Main Bazar, Navsari',
        original_join_date: '2026-10-15',
        notes: 'Cardio & functional strength',
        created_at: '2026-10-15T06:00:00.000Z',
        updated_at: '2026-10-15T06:00:00.000Z',
      },
    ];
    fs.writeFileSync(MEMBERS_FILE, JSON.stringify(freshMembers, null, 2), 'utf8');
  }

  if (!fs.existsSync(SUBSCRIPTIONS_FILE)) {
    // Member 1 has 1 past expired subscription + 1 active subscription (demonstrates renewal ledger!)
    // Member 2 has 1 subscription that expired 3 days ago (demonstrates late renewal & grace period checkbox!)
    const todayStr = getTodayStr();

    const freshSubscriptions = [
      {
        id: 1,
        member_id: 1,
        plan_id: 1,
        plan_name: '1 Month Membership',
        start_date: '2026-08-01',
        end_date: '2026-08-31',
        agreed_price: 1000,
        status: 'expired',
        created_at: '2026-08-01T06:00:00.000Z',
        updated_at: '2026-08-01T06:00:00.000Z',
      },
      {
        id: 2,
        member_id: 1,
        plan_id: 2,
        plan_name: '3 Months (Quarterly)',
        start_date: '2026-09-01',
        end_date: '2026-11-30',
        agreed_price: 2400,
        status: 'active',
        created_at: '2026-09-01T06:00:00.000Z',
        updated_at: '2026-09-01T06:00:00.000Z',
      },
      {
        id: 3,
        member_id: 2,
        plan_id: 1,
        plan_name: '1 Month Membership',
        start_date: '2026-10-15',
        end_date: '2026-11-14',
        agreed_price: 1000,
        status: 'expired',
        created_at: '2026-10-15T06:00:00.000Z',
        updated_at: '2026-10-15T06:00:00.000Z',
      },
    ];
    fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(freshSubscriptions, null, 2), 'utf8');
  }

  if (!fs.existsSync(PAYMENTS_FILE)) {
    const freshPayments = [
      {
        id: 1,
        subscription_id: 1,
        member_id: 1,
        amount: 1000,
        payment_mode: 'UPI',
        notes: 'Initial signup fee',
        created_at: '2026-08-01T06:05:00.000Z',
      },
      {
        id: 2,
        subscription_id: 2,
        member_id: 1,
        amount: 2400,
        payment_mode: 'Cash',
        notes: '1st renewal fee (3 months)',
        created_at: '2026-09-01T06:10:00.000Z',
      },
      {
        id: 3,
        subscription_id: 3,
        member_id: 2,
        amount: 1000,
        payment_mode: 'UPI',
        notes: 'Signup payment',
        created_at: '2026-10-15T06:15:00.000Z',
      },
    ];
    fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(freshPayments, null, 2), 'utf8');
  }
}

initFreshData();

// -------------------------------------------------------------
// 3. READ & WRITE PRIMITIVES
// -------------------------------------------------------------
function getUsers() {
  initUsers();
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

function saveUsers(data) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getPlans() {
  initPlans();
  return JSON.parse(fs.readFileSync(PLANS_FILE, 'utf8'));
}

function savePlans(data) {
  fs.writeFileSync(PLANS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getMembers() {
  initFreshData();
  return JSON.parse(fs.readFileSync(MEMBERS_FILE, 'utf8'));
}

function saveMembers(data) {
  fs.writeFileSync(MEMBERS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getSubscriptions() {
  initFreshData();
  return JSON.parse(fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf8'));
}

function saveSubscriptions(data) {
  fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getPayments() {
  initFreshData();
  return JSON.parse(fs.readFileSync(PAYMENTS_FILE, 'utf8'));
}

function savePayments(data) {
  fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// -------------------------------------------------------------
// 4. DECORATED MEMBERS LIST (WITH DYNAMIC ACCESS & BIOMETRIC SYNC)
// -------------------------------------------------------------
function getDecoratedMembersList({ search = '', statusFilter = '' } = {}) {
  const members = getMembers();
  const subscriptions = getSubscriptions();
  const payments = getPayments();
  const plans = getPlans();
  const todayStr = getTodayStr();

  // Decorate each member with their full renewal ledger calculation
  const decorated = members.map((m) => {
    // All subscriptions for this member sorted by start_date ASC
    const memberSubs = subscriptions
      .filter((s) => s.member_id === m.id)
      .sort((a, b) => a.start_date.localeCompare(b.start_date));

    // Resolve subscription status dynamically against today's date
    memberSubs.forEach((sub) => {
      sub.status = resolveSubscriptionStatus(sub.start_date, sub.end_date, todayStr);
    });

    // Biometric & Reminders access evaluation: MAX(end_date) across ALL subscriptions
    const access = computeMemberAccess(memberSubs, m.original_join_date);

    // Current active subscription, or most recent
    const activeSub =
      memberSubs.find((s) => s.status === 'active') ||
      memberSubs.find((s) => s.status === 'queued') ||
      memberSubs[memberSubs.length - 1] ||
      null;

    // Queued subscription (if renewed early)
    const queuedSub = memberSubs.find((s) => s.status === 'queued') || null;

    // Payments for this member
    const memberPayments = payments.filter((p) => p.member_id === m.id);
    const totalPaid = memberPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const totalAgreed = memberSubs.reduce((sum, s) => sum + (parseFloat(s.agreed_price) || 0), 0);
    const balanceDue = Math.max(0, totalAgreed - totalPaid);

    return {
      ...m,
      effective_due_date: access.maxEndDate,
      effective_status: access.effectiveStatus, // 'active' or 'expired'
      biometric_status: access.biometricStatus, // 'active' or 'blocked'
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

  // Apply filters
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

  // Sort newest members first so newly enrolled candidates always appear at the top
  filtered.sort((a, b) => Number(b.id) - Number(a.id));

  return filtered;
}

// -------------------------------------------------------------
// 5. MEMBER DETAIL WITH COMPLETE APPEND-ONLY LEDGER
// -------------------------------------------------------------
function getMemberDetail(id) {
  const members = getMembers();
  const member = members.find((m) => String(m.id) === String(id));
  if (!member) return null;

  const subscriptions = getSubscriptions();
  const payments = getPayments();
  const plans = getPlans();
  const todayStr = getTodayStr();

  const memberSubs = subscriptions
    .filter((s) => s.member_id === member.id)
    .sort((a, b) => b.start_date.localeCompare(a.start_date)); // Most recent first

  // Attach payments to their respective subscriptions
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
    all_payments: payments.filter((p) => p.member_id === member.id),
  };
}

// -------------------------------------------------------------
// 6. CREATE MEMBER (WITH ATOMIC INITIAL SUBSCRIPTION & PAYMENT)
// -------------------------------------------------------------
function getNextBiometricId(membersList = null) {
  const members = membersList || getMembers();
  if (members.length === 0) return '1';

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

function createMemberWithInitialPlan({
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
}) {
  const members = getMembers();
  const subscriptions = getSubscriptions();
  const payments = getPayments();
  const plans = getPlans();
  const todayStr = getTodayStr();

  const plan = plans.find((p) => String(p.id) === String(plan_id)) || plans[0];
  const finalPrice = agreed_price ? parseFloat(agreed_price) : plan.default_price;
  const initialAmount = amount_paid !== undefined ? parseFloat(amount_paid) : finalPrice;

  const newMemberId = members.length > 0 ? Math.max(...members.map((m) => m.id)) + 1 : 1;
  const requestedBio = biometric_id ? String(biometric_id).replace(/[^0-9]/g, '') : '';
  const bioAlreadyUsed = requestedBio && members.some((m) => String(m.biometric_id) === requestedBio);
  const resolvedBiometricId =
    requestedBio && !bioAlreadyUsed ? requestedBio : getNextBiometricId(members);

  // 1. Insert Member
  const newMember = {
    id: newMemberId,
    name: name.trim(),
    phone: phone.trim(),
    // Auto-incremented plain numeric ID without prefix or suffix
    biometric_id: resolvedBiometricId,
    email: email ? email.trim() : '',
    age: parseInt(age, 10) || null,
    gender: gender || 'male',
    address: address ? address.trim() : 'Gandevi, Navsari',
    photo_url: photo_url ? String(photo_url) : '',
    consent_accepted: Boolean(consent_accepted),
    consent_timestamp: consent_timestamp || new Date().toISOString(),
    original_join_date: todayStr,
    notes: notes || '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  members.push(newMember);
  saveMembers(members);

  // 2. Insert Initial Subscription (Renewal Ledger Row #1)
  const dateCalc = calculateRenewalDates(null, plan.duration_days, false);
  const newSubId = subscriptions.length > 0 ? Math.max(...subscriptions.map((s) => s.id)) + 1 : 1;

  const newSub = {
    id: newSubId,
    member_id: newMemberId,
    plan_id: plan.id,
    plan_name: plan.name,
    start_date: dateCalc.startDate,
    end_date: dateCalc.endDate,
    agreed_price: finalPrice,
    status: dateCalc.status,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  subscriptions.push(newSub);
  saveSubscriptions(subscriptions);

  // 3. Insert Initial Payment (if payment made)
  if (initialAmount > 0) {
    const newPayId = payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1;
    const newPayment = {
      id: newPayId,
      subscription_id: newSubId,
      member_id: newMemberId,
      amount: initialAmount,
      payment_mode: payment_mode || 'UPI',
      notes: notes || 'Initial subscription payment',
      created_at: new Date().toISOString(),
    };
    payments.push(newPayment);
    savePayments(payments);
  }

  return getMemberDetail(newMemberId);
}

// -------------------------------------------------------------
// 7. APPEND-ONLY RENEWAL (NEVER OVERWRITES OLD RECORDS)
// -------------------------------------------------------------
function renewMemberSubscription({
  member_id,
  plan_id,
  agreed_price,
  payment_mode = 'UPI',
  amount_paid,
  continue_from_last_expiry = false,
  override_dates = null,
  notes = '',
}) {
  const members = getMembers();
  const member = members.find((m) => String(m.id) === String(member_id));
  if (!member) throw new Error('Member not found');

  const plans = getPlans();
  const plan = plans.find((p) => String(p.id) === String(plan_id)) || plans[0];

  const subscriptions = getSubscriptions();
  const payments = getPayments();

  // Find member's most recent end_date
  const memberSubs = subscriptions.filter((s) => s.member_id === member.id);
  const latestEndDate = memberSubs.reduce((max, s) => {
    return !max || s.end_date > max ? s.end_date : max;
  }, null);

  // Automatic Date Calculation (Pure Algorithm)
  const dateCalc = calculateRenewalDates(
    latestEndDate,
    plan.duration_days,
    continue_from_last_expiry,
    override_dates
  );

  const finalPrice = agreed_price !== undefined ? parseFloat(agreed_price) : plan.default_price;
  const payAmount = amount_paid !== undefined ? parseFloat(amount_paid) : finalPrice;

  // Append new row to subscriptions ledger (Never overwrite!)
  const newSubId = subscriptions.length > 0 ? Math.max(...subscriptions.map((s) => s.id)) + 1 : 1;
  const newSubscription = {
    id: newSubId,
    member_id: member.id,
    plan_id: plan.id,
    plan_name: plan.name,
    start_date: dateCalc.startDate,
    end_date: dateCalc.endDate,
    agreed_price: finalPrice,
    status: dateCalc.status,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  subscriptions.push(newSubscription);
  saveSubscriptions(subscriptions);

  // Insert payment receipt linked to this subscription
  let paymentRecord = null;
  if (payAmount > 0) {
    const newPayId = payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1;
    paymentRecord = {
      id: newPayId,
      subscription_id: newSubId,
      member_id: member.id,
      amount: payAmount,
      payment_mode: payment_mode || 'UPI',
      notes: notes || `Renewal for ${plan.name}`,
      created_at: new Date().toISOString(),
    };
    payments.push(paymentRecord);
    savePayments(payments);
  }

  return {
    subscription: newSubscription,
    payment: paymentRecord,
    calculation: dateCalc,
    member: getMemberDetail(member.id),
  };
}

// -------------------------------------------------------------
// 8. ADD INSTALLMENT PAYMENT AGAINST A SUBSCRIPTION
// -------------------------------------------------------------
function addSubscriptionPayment({ subscription_id, amount, payment_mode = 'UPI', notes = '' }) {
  const subscriptions = getSubscriptions();
  const sub = subscriptions.find((s) => String(s.id) === String(subscription_id));
  if (!sub) throw new Error('Subscription not found');

  const payments = getPayments();
  const payAmount = parseFloat(amount);
  if (isNaN(payAmount) || payAmount <= 0) throw new Error('Valid payment amount required');

  const newPayId = payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1;
  const newPayment = {
    id: newPayId,
    subscription_id: sub.id,
    member_id: sub.member_id,
    amount: payAmount,
    payment_mode: payment_mode || 'UPI',
    notes: notes || 'Installment payment',
    created_at: new Date().toISOString(),
  };

  payments.push(newPayment);
  savePayments(payments);

  const subPayments = payments.filter((p) => p.subscription_id === sub.id);
  const totalPaid = subPayments.reduce((sum, p) => sum + p.amount, 0);
  const balance = Math.max(0, sub.agreed_price - totalPaid);

  return {
    payment: newPayment,
    total_paid: totalPaid,
    balance,
    payment_status: balance === 0 ? 'paid' : 'partial',
  };
}

// -------------------------------------------------------------
// 9. DASHBOARD METRICS FROM RENEWAL LEDGER
// -------------------------------------------------------------
function getDashboardMetrics() {
  const members = getDecoratedMembersList();
  const payments = getPayments();
  const subscriptions = getSubscriptions();

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.effective_status === 'active').length;
  const expiredMembers = members.filter((m) => m.effective_status === 'expired').length;
  const queuedRenewals = members.filter((m) => m.has_queued_renewal).length;
  const partialPayments = members.filter((m) => m.payment_status === 'partial').length;

  const totalRevenue = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);

  // Recent 5 payments
  const recentPayments = [...payments]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5)
    .map((p) => {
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
// 10. RESET ALL DATABASE RECORDS TO FRESH START
// -------------------------------------------------------------
function resetToFresh() {
  // Clear members, subscriptions, payments
  if (fs.existsSync(MEMBERS_FILE)) fs.unlinkSync(MEMBERS_FILE);
  if (fs.existsSync(SUBSCRIPTIONS_FILE)) fs.unlinkSync(SUBSCRIPTIONS_FILE);
  if (fs.existsSync(PAYMENTS_FILE)) fs.unlinkSync(PAYMENTS_FILE);
  initFreshData();
}

// -------------------------------------------------------------
// 11. DYNAMIC 4-PHOTO GYM GALLERY
// -------------------------------------------------------------
const DEFAULT_GALLERY = [
  { id: 1, slot: 1, title: 'Strength & Biomechanics Arena', image_url: '/assets/machine2.jpeg', updated_at: new Date().toISOString() },
  { id: 2, slot: 2, title: 'Cardio & Endurance Section', image_url: '/assets/machine_cardio.jpeg', updated_at: new Date().toISOString() },
  { id: 3, slot: 3, title: 'Free Weights & Dumbbell Zone', image_url: '/assets/weight.jpeg', updated_at: new Date().toISOString() },
  { id: 4, slot: 4, title: 'Main Training Floor Overview', image_url: '/assets/about_us.jpg', updated_at: new Date().toISOString() },
];

function getGallery() {
  if (!fs.existsSync(GALLERY_FILE)) {
    fs.writeFileSync(GALLERY_FILE, JSON.stringify(DEFAULT_GALLERY, null, 2));
    return DEFAULT_GALLERY;
  }
  try {
    const raw = fs.readFileSync(GALLERY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_GALLERY;
  } catch (err) {
    return DEFAULT_GALLERY;
  }
}

function saveGallery(gallery) {
  fs.writeFileSync(GALLERY_FILE, JSON.stringify(gallery, null, 2));
}

function updateGallerySlot(slotNum, { image_url, title }) {
  const gallery = getGallery();
  const num = Number(slotNum);
  const index = gallery.findIndex((item) => Number(item.slot || item.id) === num);
  const existing = index !== -1 ? gallery[index] : null;

  const updatedItem = {
    id: num,
    slot: num,
    title: title || (existing ? existing.title : `Gym Floor Picture ${num}`),
    image_url: image_url || (existing ? existing.image_url : '/assets/about_us.jpg'),
    updated_at: new Date().toISOString(),
  };

  if (index !== -1) {
    gallery[index] = { ...gallery[index], ...updatedItem };
  } else {
    gallery.push(updatedItem);
  }
  saveGallery(gallery);
  return updatedItem;
}

module.exports = {
  getUsers,
  saveUsers,
  getPlans,
  savePlans,
  getMembers,
  saveMembers,
  getSubscriptions,
  saveSubscriptions,
  getPayments,
  savePayments,
  getDecoratedMembersList,
  getMemberDetail,
  getNextBiometricId,
  createMemberWithInitialPlan,
  renewMemberSubscription,
  addSubscriptionPayment,
  getDashboardMetrics,
  resetToFresh,
  getGallery,
  saveGallery,
  updateGallerySlot,
};
