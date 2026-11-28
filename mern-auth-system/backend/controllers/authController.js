import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// Utility helper to sign access and refresh tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

// 131: User Registration
export const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const newUser = await User.create({ username, email, password, role });

    res.status(201).json({
      message: 'Registration successful!',
      userId: newUser._id
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 132: User Login & 137: HTTP-Only Cookie Setting
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials.' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials.' });

    const { accessToken, refreshToken } = generateTokens(user);

    // Set Refresh Token in secure HTTP-Only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,                               // Prevents XSS cookie theft
      secure: process.env.NODE_ENV === 'production', // Use HTTPS in production
      sameSite: 'strict',                           // Mitigates CSRF
      maxAge: 7 * 24 * 60 * 60 * 1000               // 7 days
    });

    res.json({
      accessToken,
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 136: Silent Access Token Refresh Endpoint
export const refresh = (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) return res.status(401).json({ message: 'Refresh token missing.' });

  jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired refresh token.' });

    const accessToken = jwt.sign(
      { id: decoded.id, role: decoded.role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '15m' }
    );

    res.json({ accessToken, user: { id: decoded.id, role: decoded.role } });
  });
};

// 138: Logout Endpoint
export const logout = (req, res) => {
  if (!req.cookies?.refreshToken) return res.sendStatus(204);

  // Clear HTTP-Only Cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });

  res.json({ message: 'Logged out successfully.' });
};