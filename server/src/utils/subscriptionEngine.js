// Subscription Engine: Pure Date Mathematics & Append-Only Renewal Ledger
// Guarantees zero date-shift errors, automated renewal calculations, and biometric sync

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDate(str) {
  if (!str) return new Date();
  const [y, m, d] = str.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(dateStr, days) {
  const dt = parseDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatDate(dt);
}

function diffDays(dateStrA, dateStrB) {
  const dtA = parseDate(dateStrA);
  const dtB = parseDate(dateStrB);
  return Math.round((dtA - dtB) / (1000 * 60 * 60 * 24));
}

/**
 * Calculates start and end dates automatically without manual input.
 *
 * @param {string|null} previousEndDate Latest end_date across member's subscriptions
 * @param {number} durationDays Plan duration in days (e.g. 30, 90, 180, 365)
 * @param {boolean} continueFromLastExpiry Grace period option for late renewals
 * @param {object|null} overrideDates Owner manual override { start_date, end_date }
 */
function calculateRenewalDates(previousEndDate, durationDays, continueFromLastExpiry = false, overrideDates = null) {
  const todayStr = getTodayStr();

  // Edge case: Owner manual override
  if (overrideDates && overrideDates.start_date && overrideDates.end_date) {
    const startDate = overrideDates.start_date;
    const endDate = overrideDates.end_date;
    const status = resolveSubscriptionStatus(startDate, endDate, todayStr);
    return {
      startDate,
      endDate,
      status,
      scenario: 'OWNER_OVERRIDE',
      description: 'Manually specified by Gym Owner override.',
    };
  }

  const duration = parseInt(durationDays, 10) || 30;

  // Initial signup (no previous subscription history)
  if (!previousEndDate) {
    const startDate = todayStr;
    const endDate = addDays(startDate, duration);
    return {
      startDate,
      endDate,
      status: 'active',
      scenario: 'INITIAL_SIGNUP',
      description: 'Initial membership signup starting today.',
    };
  }

  // Case A: Early or On-Time Renewal (Latest end_date is today or in the future)
  if (previousEndDate >= todayStr) {
    const startDate = addDays(previousEndDate, 1);
    const endDate = addDays(startDate, duration);
    const status = resolveSubscriptionStatus(startDate, endDate, todayStr);
    return {
      startDate,
      endDate,
      status, // Will be 'queued' if startDate > todayStr
      scenario: 'CASE_A_EARLY_OR_ON_TIME',
      description: `Seamless extension queued from previous expiry (${previousEndDate}). Activates on ${startDate}.`,
    };
  }

  // Case B: Late Renewal (Latest end_date is in the past)
  if (continueFromLastExpiry) {
    // Backdate Option / Grace period: starts day after previous expiry so no free days are given
    const startDate = addDays(previousEndDate, 1);
    const endDate = addDays(startDate, duration);
    const status = resolveSubscriptionStatus(startDate, endDate, todayStr);
    return {
      startDate,
      endDate,
      status,
      scenario: 'CASE_B_LATE_CONTINUE_GRACE',
      description: `Continued from previous expiry (${previousEndDate}). No free days granted.`,
    };
  }

  // Case B Default: Fresh Start beginning today
  const startDate = todayStr;
  const endDate = addDays(startDate, duration);
  return {
    startDate,
    endDate,
    status: 'active',
    scenario: 'CASE_B_LATE_FRESH_START',
    description: 'Fresh renewal starting today (late restart).',
  };
}

/**
 * Resolves whether a subscription is active, queued, or expired relative to today.
 */
function resolveSubscriptionStatus(startDate, endDate, todayStr = getTodayStr()) {
  if (todayStr < startDate) return 'queued';
  if (todayStr > endDate) return 'expired';
  return 'active';
}

/**
 * Biometric gate sync and WhatsApp reminder sync:
 * Always evaluates MAX(end_date) across all subscriptions for a member.
 */
function computeMemberAccess(subscriptions = [], originalJoinDate = null) {
  const todayStr = getTodayStr();

  if (!subscriptions || subscriptions.length === 0) {
    return {
      maxEndDate: originalJoinDate || todayStr,
      isAccessActive: false,
      biometricStatus: 'blocked',
      effectiveStatus: 'expired',
      reminderDue: false,
      suppressReminders: false,
      daysLeft: 0,
      renewalCount: 0,
    };
  }

  // Find max end_date across all member's subscriptions
  const maxEndDate = subscriptions.reduce((max, s) => {
    return !max || s.end_date > max ? s.end_date : max;
  }, null);

  const daysLeft = diffDays(maxEndDate, todayStr);
  const isAccessActive = daysLeft >= 0;

  // Active / Expired / Queued
  let effectiveStatus = 'expired';
  if (isAccessActive) {
    effectiveStatus = 'active';
  }

  return {
    maxEndDate,
    isAccessActive,
    biometricStatus: isAccessActive ? 'active' : 'blocked',
    effectiveStatus,
    reminderDue: !isAccessActive || (daysLeft <= 3 && daysLeft >= 0),
    suppressReminders: daysLeft > 3,
    daysLeft,
    renewalCount: Math.max(0, subscriptions.length - 1),
  };
}

module.exports = {
  getTodayStr,
  parseDate,
  formatDate,
  addDays,
  diffDays,
  calculateRenewalDates,
  resolveSubscriptionStatus,
  computeMemberAccess,
};
