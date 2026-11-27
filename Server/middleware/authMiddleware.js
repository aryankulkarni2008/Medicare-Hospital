const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const Admin = require('../models/Admin');
const Doctor = require('../models/Doctor');

const extractBearerToken = (req) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    const token = req.headers.authorization.split(' ')[1];
    if (token && token !== 'undefined' && token !== 'null') {
      return token;
    }
  }
  return null;
};

const protect = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const patient = await Patient.findById(decoded.id).select('-password');
    if (!patient) {
      return res.status(401).json({ message: 'Not authorized as a patient' });
    }
    req.patient = patient;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const adminProtect = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Not authorized as admin, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      return res.status(401).json({ message: 'Not authorized as admin' });
    }
    req.admin = admin;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized as admin, token failed' });
  }
};

const doctorProtect = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized as a doctor. Please log in again.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const doctor = await Doctor.findById(decoded.id).select('-password');
    if (!doctor) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized as a doctor. Please log in again.',
      });
    }
    req.doctor = doctor;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized as a doctor. Please log in again.',
    });
  }
};

// Allows either an authenticated Patient or an authenticated Admin
const patientOrAdminProtect = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-password');
    if (admin) {
      req.admin = admin;
      return next();
    }
    const patient = await Patient.findById(decoded.id).select('-password');
    if (patient) {
      req.patient = patient;
      return next();
    }
    return res.status(401).json({ message: 'Not authorized' });
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Allows either an authenticated Doctor or an authenticated Patient
const doctorOrPatientProtect = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const doctor = await Doctor.findById(decoded.id).select('-password');
    if (doctor) {
      req.doctor = doctor;
      return next();
    }
    const patient = await Patient.findById(decoded.id).select('-password');
    if (patient) {
      req.patient = patient;
      return next();
    }
    return res.status(401).json({ message: 'Not authorized' });
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Allows public registration ONLY for the first admin; requires adminProtect afterwards
const firstAdminOrAdminProtect = async (req, res, next) => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      return next();
    }
    return adminProtect(req, res, next);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  protect,
  adminProtect,
  doctorProtect,
  patientOrAdminProtect,
  doctorOrPatientProtect,
  firstAdminOrAdminProtect,
};

