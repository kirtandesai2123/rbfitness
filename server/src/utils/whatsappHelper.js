const { getDecoratedMembersList, getMemberDetail } = require('./dataStore');

/**
 * Generates a structured, predefined WhatsApp fee renewal message for a member.
 * Includes: Member Name, Biometric ID, Current Plan Name, Due Date, Renewal Fee, and Biometric Gate Status.
 */
function generateWhatsAppRenewalPrompt(member) {
  if (!member) throw new Error('Member required');

  const name = member.name || 'Member';
  const rawPhone = member.phone ? String(member.phone).replace(/[^0-9]/g, '') : '';
  const cleanPhone = rawPhone.startsWith('91') ? rawPhone : (rawPhone ? `91${rawPhone}` : '919173082488');
  const biometricId = member.biometric_id || `BIO-${member.id}`;

  // Find the most recent or active subscription
  let currentSub = null;
  if (Array.isArray(member.subscriptions) && member.subscriptions.length > 0) {
    currentSub = member.subscriptions.find((s) => s.status === 'active') || member.subscriptions[0];
  }

  const planName = currentSub?.plan_name || member.active_plan_name || 'Standard Gym Membership';
  const renewalFee = currentSub?.agreed_price || currentSub?.plan_price || 1000;
  const formattedFee = `₹${Number(renewalFee).toLocaleString('en-IN')}`;

  const dueDateStr = member.effective_due_date
    ? new Date(member.effective_due_date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Immediate';

  const daysLeft = typeof member.days_left === 'number' ? member.days_left : 0;

  let urgencyHeadline = '';
  let gateStatus = '';

  if (daysLeft < 0) {
    const overdueDays = Math.abs(daysLeft);
    urgencyHeadline = `⚠️ *Notice: Membership Expired (${overdueDays} day${overdueDays > 1 ? 's' : ''} ago)*`;
    gateStatus = `🚫 *Blocked* (Renew to Reactivate Gate)`;
  } else if (daysLeft === 0) {
    urgencyHeadline = `⏳ *Urgent: Membership Expires TODAY!*`;
    gateStatus = `⚠️ *Expiring Tonight*`;
  } else if (daysLeft <= 3) {
    urgencyHeadline = `⏳ *Notice: Membership Renewal Due in ${daysLeft} Day${daysLeft > 1 ? 's' : ''}*`;
    gateStatus = `🟢 *Active* (Renew early to avoid gate lock)`;
  } else {
    urgencyHeadline = `📅 *Friendly Membership Renewal Reminder*`;
    gateStatus = `🟢 *Active*`;
  }

  const message =
`🏋️ *RB FITNESS GANDEVI — MEMBERSHIP RENEWAL* 🏋️

Dear *${name}* (Biometric ID: *${biometricId}*),

${urgencyHeadline}

This is an official membership renewal notice from *RB Fitness Gandevi* (Atmiya Complex).

📋 *Current Plan:* ${planName}
💰 *Renewal Fee:* ${formattedFee}
📅 *Due Date:* ${dueDateStr}
🔐 *Biometric Gate Status:* ${gateStatus}

Please clear your membership renewal fee to ensure your biometric entry gate access continues without disruption.

💳 *Payment Modes Accepted:* UPI (Google Pay / PhonePe / Paytm) or Cash at the gym counter.

Contact:
• *Akshat Patel* (Head Coach): +91 91730 82488
• *Priyank Patel* (Founder & Director): +91 91730 82488

📍 *RB Fitness*, Atmiya Complex, Near Main Bazar, Gandevi, Gujarat`;

  const encoded = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encoded}`;

  return {
    member_id: member.id,
    name,
    phone: cleanPhone,
    biometric_id: biometricId,
    current_plan_name: planName,
    renewal_fee: renewalFee,
    formatted_fee: formattedFee,
    due_date: dueDateStr,
    days_left: daysLeft,
    gate_status: gateStatus,
    message,
    whatsapp_url: whatsappUrl,
  };
}

/**
 * Retrieves members with their pre-calculated predefined WhatsApp message and direct click-to-chat URL.
 * Pass 'all' or no threshold to include all members (great for client testing & demo).
 */
async function getDueRenewalPrompts(daysThreshold = 'all') {
  const decorated = await getDecoratedMembersList();
  const dueMembers = daysThreshold === 'all' || daysThreshold === undefined || daysThreshold === null || parseInt(daysThreshold, 10) >= 999
    ? decorated
    : decorated.filter((m) => typeof m.days_left === 'number' && m.days_left <= parseInt(daysThreshold, 10));

  return Promise.all(
    dueMembers.map(async (m) => {
      const fullDetail = (await getMemberDetail(m.id)) || m;
      return generateWhatsAppRenewalPrompt(fullDetail);
    })
  );
}

module.exports = {
  generateWhatsAppRenewalPrompt,
  getDueRenewalPrompts,
};
