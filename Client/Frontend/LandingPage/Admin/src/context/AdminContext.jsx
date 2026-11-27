import React, { createContext, useContext, useState } from 'react';
import {
  initialAdminProfile,
  initialHospitalInfo,
  initialDoctors,
  initialDoctorRequests,
  initialAppointments,
  initialNotifications,
  initialActivities
} from '../data/adminMockData';
import { API_BASE_URL } from '../../../src/config/api';
import { authService } from '../../../src/services/authService';

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [adminProfile, setAdminProfile] = useState(initialAdminProfile);
  const [hospitalInfo, setHospitalInfo] = useState(initialHospitalInfo);
  const [doctors, setDoctors] = useState(initialDoctors);
  const [doctorRequests, setDoctorRequests] = useState(initialDoctorRequests);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activities, setActivities] = useState(initialActivities);
  const [alertMessage, setAlertMessage] = useState(null);

  React.useEffect(() => {
    const fetchRealData = async () => {
      try {
        const adminUser = authService.getCurrentAdmin();
        const token = adminUser?.token;
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        // Fetch real patients
        const resPatients = await fetch(`${API_BASE_URL}/api/patients`, { headers });
        if (resPatients.ok) {
          const data = await resPatients.json();
          const mappedPatients = data.map(p => ({
            id: p._id,
            name: p.fullName,
            email: p.email,
            phone: p.phone,
            dob: new Date(p.dateOfBirth).toLocaleDateString(),
            gender: p.gender,
            regDate: new Date(p.createdAt).toLocaleDateString(),
            status: 'Active',
            photo: "https://ui-avatars.com/api/?name=" + encodeURIComponent(p.fullName) + "&background=random",
          }));
          setPatients(mappedPatients);
        }

        // Fetch real appointments to populate dashboard counts
        const resAppts = await fetch(`${API_BASE_URL}/api/appointments`, { headers });
        if (resAppts.ok) {
          const apptData = await resAppts.json();
          const mappedAppts = apptData.map(a => ({
            id: a._id,
            patientId: a.patientId,
            doctorId: a.doctorId,
            date: a.date,
            status: a.status
          }));
          setAppointments(mappedAppts);
        }

        // Fetch real approved doctors
        const docs = await authService.getDoctors();
        if (Array.isArray(docs)) {
          const mappedDocs = docs.map(d => ({
            id: d.doctorId || d._id,
            doctorId: d.doctorId,
            name: d.fullName,
            email: d.email,
            phone: d.phoneNumber,
            age: d.age,
            gender: d.gender,
            address: d.address,
            specialty: d.specialization,
            department: d.department,
            experience: d.yearsOfExperience,
            fee: 150,
            degree: d.medicalDegree,
            college: d.medicalCollege,
            licenseNumber: d.registrationLicenceNumber,
            previousClinic: d.previousHospital || 'N/A',
            about: `Dr. ${d.fullName} is a specialist in ${d.specialization} with ${d.yearsOfExperience} years of experience.`,
            status: 'Active',
            photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
          }));
          setDoctors(mappedDocs);
        }

        // Fetch real pending doctor requests
        const reqs = await authService.getDoctorRequests();
        if (Array.isArray(reqs)) {
          const mappedReqs = reqs.map(r => ({
            id: r._id,
            name: r.fullName,
            age: r.age,
            gender: r.gender,
            email: r.email,
            phone: r.phoneNumber,
            address: r.address,
            specialty: r.specialization,
            experience: r.yearsOfExperience,
            degree: r.medicalDegree,
            college: r.medicalCollege,
            licenseNumber: r.registrationLicenceNumber,
            preferredDepartment: r.department,
            previousClinic: r.previousHospital || 'N/A',
            preferredDoctorId: r.preferredDoctorId,
            status: 'Pending',
            photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
          }));
          setDoctorRequests(mappedReqs);
        }
      } catch (err) {
        console.error("Failed to fetch real data in context:", err);
      }
    };
    fetchRealData();
  }, []);

  // Show a temp alert message
  const showAlert = (message, type = 'success') => {
    setAlertMessage({ message, type });
    setTimeout(() => {
      setAlertMessage(null);
    }, 4000);
  };

  const approveDoctorRequest = async (requestId) => {
    const request = doctorRequests.find(r => r.id === requestId);
    if (!request) return;

    const result = await authService.acceptDoctorRequest(requestId);
    if (!result.success) {
      showAlert(result.message || "Failed to approve doctor request.", "error");
      return;
    }

    // 1. Create a new doctor from request info
    const newDoctor = {
      id: request.preferredDoctorId || `doc_${Date.now()}`,
      doctorId: request.preferredDoctorId,
      name: request.name,
      email: request.email,
      phone: request.phone,
      age: request.age,
      gender: request.gender,
      address: request.address,
      specialty: request.specialty,
      department: request.preferredDepartment || "General Medicine",
      experience: request.experience,
      fee: 150,
      degree: request.degree,
      college: request.college,
      licenseNumber: request.licenseNumber,
      previousClinic: request.previousClinic || "N/A",
      about: `Dr. ${request.name} is a specialist in ${request.specialty} with ${request.experience} years of experience. Joined Medicare Hospital recently.`,
      status: "Active",
      photo: request.photo || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300"
    };

    // 2. Update Doctors List
    setDoctors(prev => [...prev, newDoctor]);

    // 3. Update Request Status to Approved
    setDoctorRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'Approved' } : r));

    // 4. Log Admin Activity
    const newActivity = {
      id: `act_${Date.now()}`,
      type: "success",
      title: "Doctor Request Approved",
      message: `${request.name} was approved as an active doctor in ${newDoctor.department}.`,
      timestamp: "Just now"
    };
    setActivities(prev => [newActivity, ...prev]);

    // 5. Add internal admin notification
    const newNotif = {
      id: `notif_${Date.now()}`,
      type: "doctor_approved",
      title: "Doctor Approved",
      message: `${request.name} is now active on the panel.`,
      timestamp: "Just now",
      isRead: false,
      relatedDoctorId: newDoctor.id
    };
    setNotifications(prev => [newNotif, ...prev]);

    showAlert("Doctor request approved successfully.", "success");
  };

  const rejectDoctorRequest = async (requestId) => {
    const request = doctorRequests.find(r => r.id === requestId);
    if (!request) return;

    const result = await authService.rejectDoctorRequest(requestId);
    if (!result.success) {
      showAlert(result.message || "Failed to reject doctor request.", "error");
      return;
    }

    // 1. Update Request Status to Rejected
    setDoctorRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'Rejected' } : r));

    // 2. Log Admin Activity
    const newActivity = {
      id: `act_${Date.now()}`,
      type: "danger",
      title: "Doctor Request Rejected",
      message: `Registration request from ${request.name} was rejected.`,
      timestamp: "Just now"
    };
    setActivities(prev => [newActivity, ...prev]);

    // 3. Add notification
    const newNotif = {
      id: `notif_${Date.now()}`,
      type: "doctor_rejected",
      title: "Doctor Request Rejected",
      message: `${request.name}'s registration request was declined.`,
      timestamp: "Just now",
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    showAlert("Doctor request rejected.", "error");
  };

  const markNotificationRead = (notificationId) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    showAlert("All notifications marked as read.", "success");
  };

  const updateHospitalInfo = (newInfo) => {
    setHospitalInfo(prev => ({ ...prev, ...newInfo }));
    showAlert("Hospital information updated successfully.", "success");
  };

  const updateAdminProfile = (newProfile) => {
    setAdminProfile(prev => ({ ...prev, ...newProfile }));
    showAlert("Admin profile updated successfully.", "success");
  };

  return (
    <AdminContext.Provider value={{
      adminProfile,
      hospitalInfo,
      doctors,
      doctorRequests,
      patients,
      appointments,
      notifications,
      activities,
      alertMessage,
      showAlert,
      approveDoctorRequest,
      rejectDoctorRequest,
      markNotificationRead,
      markAllNotificationsRead,
      updateHospitalInfo,
      updateAdminProfile
    }}>
      {children}
      {alertMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center p-4 rounded-lg shadow-lg border transition-all duration-300 animate-slide-in bg-white border-med-border">
          <div className={`w-3 h-3 rounded-full mr-3 ${alertMessage.type === 'success' ? 'bg-status-success' : 'bg-status-rejected'}`}></div>
          <span className="text-med-navy font-medium text-sm">{alertMessage.message}</span>
        </div>
      )}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
