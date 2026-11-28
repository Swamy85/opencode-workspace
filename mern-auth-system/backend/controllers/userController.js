import User from '../models/User.js';

// Fetch protected profile data
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Fetch protected admin statistics
export const getAdminStats = async (req, res) => {
  res.json({
    message: 'Welcome Admin! Protected System Statistics Area Unlocked.',
    serverStats: { status: 'Healthy', uptime: process.uptime() }
  });
};