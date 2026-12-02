const router = require('express').Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

// All admin routes require auth + admin role
router.use(authMiddleware, adminMiddleware);

// Dashboard Metrics
router.get('/dashboard', adminController.getDashboard);

// Plans
router.get('/plans', adminController.getPlans);

// Members CRUD
router.get('/members', adminController.getMembers);
router.get('/members/next-id', adminController.getNextMemberId);
router.get('/members/:id', adminController.getMember);

router.post(
  '/members',
  [
    body('name').trim().notEmpty().withMessage('Member name is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
  ],
  adminController.createMember
);

router.put(
  '/members/:id',
  [body('name').trim().notEmpty().withMessage('Member name is required')],
  adminController.updateMember
);

router.delete('/members/:id', adminController.deleteMember);

// Automated Renewal Endpoints (Append-Only Ledger)
router.get('/members/:id/renewal-preview', adminController.previewRenewal);
router.post('/members/:id/renew', adminController.renewMember);

// Payments (Installments & partial payments linked to subscriptions)
router.post('/subscriptions/:id/payments', adminController.addPayment);

// Predefined WhatsApp Fee Renewal Message Prompts (Current Plan & Fee Details)
router.get('/members/:id/whatsapp-reminder', adminController.getMemberWhatsAppReminder);
router.get('/reminders/due', adminController.getDueWhatsAppReminders);

// Dynamic 4-Photo Gym Floor Gallery Management
router.get('/gallery', adminController.getGallery);
router.put('/gallery/:slot', adminController.updateGallerySlot);

module.exports = router;
