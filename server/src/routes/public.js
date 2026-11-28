const router = require('express').Router();
const publicController = require('../controllers/publicController');

router.get('/gym-info', publicController.getGymInfo);
router.get('/plans', publicController.getPlans);
router.get('/facilities', publicController.getFacilities);
router.get('/trainers', publicController.getTrainers);

// Reception Desk QR Code Self-Enrollment
router.get('/qr-config', publicController.getQREnrollConfig);
router.post('/qr-enroll', publicController.submitQREnroll);

// Public Gym Floor Gallery
router.get('/gallery', publicController.getGallery);

module.exports = router;
