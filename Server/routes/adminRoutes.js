const express = require('express');
const router = express.Router();
const {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  getDoctorRequests,
  acceptDoctorRequest,
  rejectDoctorRequest
} = require('../controllers/adminController');
const { adminProtect, firstAdminOrAdminProtect } = require('../middleware/authMiddleware');

router.post('/register', firstAdminOrAdminProtect, registerAdmin);
router.post('/login', loginAdmin);
router.get('/profile', adminProtect, getAdminProfile);

router.get('/requests/doctors', adminProtect, getDoctorRequests);
router.post('/requests/doctors/:id/accept', adminProtect, acceptDoctorRequest);
router.post('/requests/doctors/:id/reject', adminProtect, rejectDoctorRequest);

module.exports = router;
