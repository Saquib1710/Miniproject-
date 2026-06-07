export const mockUser = {
  name: "Arjun Sharma",
  email: "arjun@example.com",
  phone: "+91 98765 43210",
  avatar: "AS",
  registeredSince: "Jan 2024",
};

export const mockLoginHistory = [
  { id: 1, date: "2026-06-07 09:32", device: "Chrome / Windows", location: "Bengaluru, IN", status: "Success" },
  { id: 2, date: "2026-06-06 22:15", device: "Safari / iPhone",  location: "Mumbai, IN",    status: "Failed"  },
  { id: 3, date: "2026-06-05 14:08", device: "Firefox / Mac",    location: "Bengaluru, IN", status: "Success" },
];

export const mockNotifications = [
  { id: 1, type: "warning", message: "Failed login attempt detected from Mumbai, IN", time: "2 hours ago",  read: false },
  { id: 2, type: "info",    message: "New device registered: Safari / iPhone",        time: "1 day ago",   read: false },
  { id: 3, type: "success", message: "Face recognition successfully updated",         time: "3 days ago",  read: true  },
  { id: 4, type: "warning", message: "Unusual login time detected — 10:15 PM",        time: "4 days ago",  read: true  },
];

export const mockSessions = [
  { id: 1, device: "Chrome / Windows 11", ip: "192.168.1.42", location: "Bengaluru, IN", active: true,  lastActive: "Now" },
  { id: 2, device: "Safari / iPhone 15",  ip: "10.0.0.15",   location: "Mumbai, IN",    active: false, lastActive: "2 hours ago" },
];

export const mockStats = {
  totalLogins: 142,
  failedAttempts: 7,
  activeSessions: 1,
  lastLogin: "Today, 9:32 AM",
};
