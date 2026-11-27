// ============================================================
// MediCare Hospital — Auth Service
// All API calls use the centralized API_BASE_URL so that
// switching environments only
// requires updating the VITE_API_URL environment variable.
// ============================================================

import { API_BASE_URL } from '../config/api';

// DOCTOR_CREDENTIALS demo removed, now using real backend

export const authService = {
  // ─── PATIENT AUTH ─────────────────────────────────────────
  async authenticatePatient(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/patients/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const user = {
          id: data._id,
          name: data.fullName,
          email: data.email,
          role: data.role,
          token: data.token,
          isAuthenticated: true,
        };
        localStorage.setItem('medicare_patient_user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, message: data.message || 'Invalid email or password.' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  async registerPatient(patientData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/patients/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patientData),
      });

      const data = await response.json();

      if (response.ok) {
        const user = {
          id: data._id,
          name: data.fullName,
          email: data.email,
          role: 'patient',
          token: data.token,
          isAuthenticated: true,
        };
        localStorage.setItem('medicare_patient_user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, message: data.message || 'Registration failed.' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  getCurrentPatient() {
    const userStr = localStorage.getItem('medicare_patient_user');
    if (userStr) {
      try { return JSON.parse(userStr); } catch (e) { return null; }
    }
    return null;
  },

  // Kept for backward compatibility with existing PatientPortal.jsx
  getCurrentUser() {
    return this.getCurrentPatient();
  },

  isLoggedIn() {
    return !!this.getCurrentPatient()?.token;
  },

  logoutPatient() {
    localStorage.removeItem('medicare_patient_user');
    localStorage.removeItem('medicare_patient_profile');
  },

  // ─── APPOINTMENTS ─────────────────────────────────────────
  async createAppointment(appointmentData) {
    try {
      const patient = this.getCurrentPatient();
      const headers = {
        'Content-Type': 'application/json',
      };
      if (patient?.token) {
        headers['Authorization'] = `Bearer ${patient.token}`;
      }

      const response = await fetch(`${API_BASE_URL}/api/appointments`, {
        method: 'POST',
        headers,
        body: JSON.stringify(appointmentData),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, data };
      } else {
        return { success: false, message: data.message || 'Failed to create appointment.' };
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  async cancelPatientAppointment(appointmentId) {
    try {
      const patient = this.getCurrentPatient();
      const headers = {
        'Content-Type': 'application/json',
      };
      if (patient?.token) {
        headers['Authorization'] = `Bearer ${patient.token}`;
      }

      const response = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: 'Cancelled', reason: 'Cancelled by patient' }),
      });

      const data = await response.json();
      if (response.ok) {
        return { success: true, data };
      }
      return { success: false, message: data.message || 'Failed to cancel appointment.' };
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  // ─── ADMIN AUTH ───────────────────────────────────────────
  async authenticateAdmin(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const user = {
          id: data._id,
          name: data.fullName,
          email: data.email,
          role: data.role,
          token: data.token,
          isAuthenticated: true,
        };
        localStorage.setItem('medicare_admin_user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, message: data.message || 'Invalid email or password.' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  async registerAdmin(adminData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });

      const data = await response.json();

      if (response.ok) {
        const user = {
          id: data._id,
          name: data.fullName,
          email: data.email,
          role: 'admin',
          token: data.token,
          isAuthenticated: true,
        };
        localStorage.setItem('medicare_admin_user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, message: data.message || 'Registration failed.' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  getCurrentAdmin() {
    const userStr = localStorage.getItem('medicare_admin_user');
    if (userStr) {
      try { return JSON.parse(userStr); } catch (e) { return null; }
    }
    return null;
  },

  isAdminLoggedIn() {
    return !!this.getCurrentAdmin()?.token;
  },

  logoutAdmin() {
    localStorage.removeItem('medicare_admin_user');
  },

  // ─── DOCTOR AUTH ──────────────────────────────────────────
  async authenticateDoctor(doctorId, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/doctors/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ doctorId, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const user = {
          id: data._id,
          name: data.fullName,
          email: data.email,
          doctorId: data.doctorId,
          role: data.role,
          token: data.token,
          isAuthenticated: true,
        };
        localStorage.setItem('medicare_doctor_user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, message: data.message || 'Invalid Doctor ID or password.' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  async registerDoctorRequest(doctorData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/doctors/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(doctorData),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Registration request failed.' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Server error. Please try again later.' };
    }
  },

  async getDoctors() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/doctors`);
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch doctors');
        return [];
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      return [];
    }
  },

  async getDoctorById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/doctors/${id}`);
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch doctor by id');
        return null;
      }
    } catch (error) {
      console.error('Error fetching doctor by id:', error);
      return null;
    }
  },

  // ─── ADMIN PATIENTS & APPOINTMENTS ────────────────────────
  async getPatients() {
    try {
      const admin = this.getCurrentAdmin();
      const headers = {};
      if (admin?.token) {
        headers['Authorization'] = `Bearer ${admin.token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/patients`, { headers });
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch patients:', response.status);
        return [];
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
      return [];
    }
  },

  async getPatientById(id) {
    try {
      const admin = this.getCurrentAdmin();
      const headers = {};
      if (admin?.token) {
        headers['Authorization'] = `Bearer ${admin.token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/patients/${id}`, { headers });
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch patient by id:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Error fetching patient by id:', error);
      return null;
    }
  },

  async getAllAppointments() {
    try {
      const admin = this.getCurrentAdmin();
      const headers = {};
      if (admin?.token) {
        headers['Authorization'] = `Bearer ${admin.token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/appointments`, { headers });
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch appointments:', response.status);
        return [];
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      return [];
    }
  },

  async getPatientAppointments(patientId) {
    try {
      const token = this.getCurrentPatient()?.token || this.getCurrentAdmin()?.token;
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/appointments/patient/${patientId}`, { headers });
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch patient appointments:', response.status);
        return [];
      }
    } catch (error) {
      console.error('Error fetching patient appointments:', error);
      return [];
    }
  },

  // ─── ADMIN DOCTOR REQUESTS ──────────────────────────────────
  async getDoctorRequests() {
    try {
      const admin = this.getCurrentAdmin();
      const headers = {};
      if (admin?.token) {
        headers['Authorization'] = `Bearer ${admin.token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/admin/requests/doctors`, { headers });
      if (response.ok) {
        return await response.json();
      } else {
        console.error('Failed to fetch doctor requests');
        return [];
      }
    } catch (error) {
      console.error('Error fetching doctor requests:', error);
      return [];
    }
  },

  async acceptDoctorRequest(id) {
    try {
      const admin = this.getCurrentAdmin();
      const headers = {};
      if (admin?.token) {
        headers['Authorization'] = `Bearer ${admin.token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/admin/requests/doctors/${id}/accept`, {
        method: 'POST',
        headers,
      });
      const data = await response.json();
      return { success: response.ok, message: data.message };
    } catch (error) {
      console.error('Accept request error:', error);
      return { success: false, message: 'Server error.' };
    }
  },

  async rejectDoctorRequest(id) {
    try {
      const admin = this.getCurrentAdmin();
      const headers = {};
      if (admin?.token) {
        headers['Authorization'] = `Bearer ${admin.token}`;
      }
      const response = await fetch(`${API_BASE_URL}/api/admin/requests/doctors/${id}/reject`, {
        method: 'POST',
        headers,
      });
      const data = await response.json();
      return { success: response.ok, message: data.message };
    } catch (error) {
      console.error('Reject request error:', error);
      return { success: false, message: 'Server error.' };
    }
  },

  // ─── DOCTOR AVAILABILITY ──────────────────────────────────
  async getDoctorAvailability(doctorId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/availability/doctor/${doctorId}`);
      const text = await response.text();
      try {
        const data = JSON.parse(text);
        return data;
      } catch (e) {
        console.error('Non-JSON response from getDoctorAvailability:', text);
        return null;
      }
    } catch (error) {
      console.error('Error fetching doctor availability:', error);
      return null;
    }
  },

  async getMyAvailability() {
    try {
      const doctor = this.getCurrentDoctor();
      const token = doctor?.token;

      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API_BASE_URL}/api/availability/me`, { headers });
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Non-JSON response from getMyAvailability:', text);
        return null;
      }
    } catch (error) {
      console.error('Error fetching my availability:', error);
      return null;
    }
  },

  async updateDoctorAvailability(availabilityData) {
    try {
      const doctor = this.getCurrentDoctor();
      const token = doctor?.token;

      const headers = {
        'Content-Type': 'application/json',
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API_BASE_URL}/api/availability`, {
        method: 'POST',
        headers,
        body: JSON.stringify(availabilityData),
      });

      const text = await response.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Non-JSON response from updateDoctorAvailability:', text);
        return { success: false, message: 'Invalid response from server.' };
      }

      if (response.ok && (data.success || data.availability)) {
        return { success: true, data };
      } else {
        return { success: false, message: data.message || 'Failed to update availability.' };
      }
    } catch (error) {
      console.error('Error updating availability:', error);
      return { success: false, message: 'Server error. Please try again.' };
    }
  },

  async getDoctorSlots(doctorId, date) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/availability/doctor/${doctorId}/slots?date=${date}`);
      const text = await response.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Non-JSON response from getDoctorSlots:', text);
      }

      if (response.ok && data) {
        return data;
      } else {
        return {
          available: false,
          message: data?.message || 'Doctor is not available on this day.',
          slots: [],
        };
      }
    } catch (error) {
      console.error('Error fetching doctor slots:', error);
      return { available: false, message: 'Unable to load time slots.', slots: [] };
    }
  },

  getCurrentDoctor() {
    const userStr = localStorage.getItem('medicare_doctor_user');
    if (userStr) {
      try { return JSON.parse(userStr); } catch (e) { return null; }
    }
    return null;
  },

  isDoctorLoggedIn() {
    return !!this.getCurrentDoctor()?.token;
  },

  logoutDoctor() {
    localStorage.removeItem('medicare_doctor_user');
  }
};

