// ============================================
// Mock Data — Simulated backend data for MFA app
// ============================================

/** Mock authenticated user */
export const mockUser = {
  name: "Arjun Sharma",
  email: "arjun@example.com",
  phone: "+91 98765 43210",
  avatar: "AS",
  registeredSince: "Jan 2024",
};

/** Mock login history for the dashboard activity table */
export const mockLoginHistory = [
  { id: 1, date: "2026-06-07 09:32", device: "Chrome / Windows", location: "Bengaluru, IN", status: "Success" },
  { id: 2, date: "2026-06-06 22:15", device: "Safari / iPhone",  location: "Mumbai, IN",    status: "Failed"  },
  { id: 3, date: "2026-06-05 14:08", device: "Firefox / Mac",    location: "Bengaluru, IN", status: "Success" },
];

/** Mock notifications for the dashboard alerts panel */
export const mockNotifications = [
  { id: 1, type: "warning", message: "Failed login attempt detected from Mumbai, IN", time: "2 hours ago",  read: false },
  { id: 2, type: "info",    message: "New device registered: Safari / iPhone",        time: "1 day ago",   read: false },
  { id: 3, type: "success", message: "Face recognition successfully updated",         time: "3 days ago",  read: true  },
  { id: 4, type: "warning", message: "Unusual login time detected — 10:15 PM",        time: "4 days ago",  read: true  },
];

/** Mock session data */
export const mockSessions = [
  { id: 1, device: "Chrome / Windows 11", ip: "192.168.1.42", location: "Bengaluru, IN", active: true,  lastActive: "Now" },
  { id: 2, device: "Safari / iPhone 15",  ip: "10.0.0.15",   location: "Mumbai, IN",    active: false, lastActive: "2 hours ago" },
];

/** Quick stats for the dashboard */
export const mockStats = {
  totalLogins: 142,
  failedAttempts: 7,
  activeSessions: 1,
  lastLogin: "Today, 9:32 AM",
};

/**
 * Simulated OTP send function.
 * Generates a random 6-digit OTP and returns it after a short delay.
 * In production, this would call an API to send via SMS/email.
 */
export const sendOTP = async (contact) => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  console.log(`[DEMO] OTP for ${contact}: ${otp}`);
  return otp;
};

/**
 * Validate email or phone number format
 */
export const validateContact = (contact) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[\d\s-]{7,15}$/;
  if (emailRegex.test(contact)) return { valid: true, type: "email" };
  if (phoneRegex.test(contact.replace(/\s/g, ""))) return { valid: true, type: "phone" };
  return { valid: false, type: null };
};
