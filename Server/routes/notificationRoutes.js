const express = require('express');
const router = express.Router();
const {
  getDoctorNotifications,
  markNotificationRead,
  markAllNotificationsRead
} = require('../controllers/notificationController');
const { doctorProtect } = require('../middleware/authMiddleware');

// GET /api/notifications/doctor/:doctorId
router.get('/doctor/:doctorId', doctorProtect, getDoctorNotifications);

// PUT /api/notifications/doctor/:doctorId/read-all
router.put('/doctor/:doctorId/read-all', doctorProtect, markAllNotificationsRead);

// PUT /api/notifications/:id/read
router.put('/:id/read', doctorProtect, markNotificationRead);

module.exports = router;
