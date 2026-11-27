const Notification = require('../models/Notification');

// @desc    Get all notifications for a specific doctor
// @route   GET /api/notifications/doctor/:doctorId
// @access  Private (Doctor owner)
const getDoctorNotifications = async (req, res) => {
  try {
    const { doctorId } = req.params;
    if (req.doctor.doctorId !== doctorId && req.doctor._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Forbidden: cannot access another doctor\'s notifications.' });
    }
    const notifications = await Notification.find({ doctorId: req.doctor.doctorId }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private (Doctor owner)
const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params; // this is the custom notificationId
    const notification = await Notification.findOne({ notificationId: id });
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    if (notification.doctorId !== req.doctor.doctorId) {
      return res.status(403).json({ message: 'Forbidden: cannot modify another doctor\'s notification.' });
    }

    notification.read = true;
    await notification.save();

    res.json({ message: 'Notification marked as read', notification });
  } catch (error) {
    console.error('Error marking notification read:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Mark all notifications as read for a doctor
// @route   PUT /api/notifications/doctor/:doctorId/read-all
// @access  Private (Doctor owner)
const markAllNotificationsRead = async (req, res) => {
  try {
    const { doctorId } = req.params;
    if (req.doctor.doctorId !== doctorId && req.doctor._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Forbidden: cannot modify another doctor\'s notifications.' });
    }
    await Notification.updateMany({ doctorId: req.doctor.doctorId, read: false }, { read: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications read:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = {
  getDoctorNotifications,
  markNotificationRead,
  markAllNotificationsRead
};
