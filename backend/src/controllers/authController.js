import { mockUser, mockStats, mockLoginHistory, mockNotifications, mockSessions } from '../utils/mockData.js';

export const getUserData = (req, res) => {
  res.json({
    user: mockUser,
    stats: mockStats,
    history: mockLoginHistory,
    notifications: mockNotifications,
    sessions: mockSessions
  });
};

export const login = (req, res) => {
  const { contact } = req.body;
  // Simulate login logic
  res.json({ success: true, message: `Login initiated for ${contact}` });
};
