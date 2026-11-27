// ============================================================
// MediCare Hospital — Centralized API Configuration
// ============================================================
// All fetch() calls across every module use this single base URL.
//
// Set VITE_API_URL in the environment used for the Vite build.
// ============================================================

const configuredApiUrl =
  import.meta.env.VITE_API_URL || 'https://medicare-hospital-2-vxft.onrender.com';

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');

