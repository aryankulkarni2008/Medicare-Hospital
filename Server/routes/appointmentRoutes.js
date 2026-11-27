const express = require('express');
const router = express.Router();
const {
  createAppointmentRequest,
  getAllAppointments,
  getDoctorAppointments,
  getPatientAppointments,
  updateAppointmentStatus
} = require('../controllers/appointmentController');
const {
  protect,
  adminProtect,
  doctorProtect,
  patientOrAdminProtect,
  doctorOrPatientProtect,
} = require('../middleware/authMiddleware');

// GET /api/appointments (Admin only)
router.get('/', adminProtect, getAllAppointments);

// POST /api/appointments (Authenticated Patient)
router.post('/', protect, createAppointmentRequest);

// GET /api/appointments/doctor/:doctorId (Authenticated Doctor)
router.get('/doctor/:doctorId', doctorProtect, getDoctorAppointments);

// GET /api/appointments/patient/:patientId (Authenticated Patient owner or Admin)
router.get('/patient/:patientId', patientOrAdminProtect, getPatientAppointments);

// PUT /api/appointments/:id/status (Authenticated Doctor or Patient owner cancelling)
router.put('/:id/status', doctorOrPatientProtect, updateAppointmentStatus);

module.exports = router;
