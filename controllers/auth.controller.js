import db from '../models/index.js';
import generateToken from '../utils/generateToken.js';

const User = db.user;
const ADMIN_ROLES = ['owner', 'admin', 'editor', 'support'];

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  addresses: user.addresses || [],
  isActive: user.isActive,
});

const login = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const { password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !user.isActive || !(await user.matchPassword(password))) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: sanitizeUser(user),
      accessToken: token,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Login failed.' });
  }
};

const adminLogin = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const { password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.isActive || !ADMIN_ROLES.includes(user.role)) {
      return res.status(403).json({ success: false, message: 'Access Denied: Admin privileges required.' });
    }

    const token = generateToken(user._id);
    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      user: sanitizeUser(user),
      accessToken: token,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Admin login failed.' });
  }
};

const register = async (req, res) => {
  try {
    const { name, password, phone } = req.body;
    const email = String(req.body.email || '').toLowerCase().trim();

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Mass-assignment protection: always force role = 'user'
    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: 'user',
    });

    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: sanitizeUser(user),
      accessToken: token,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Registration failed.' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      user: sanitizeUser(user),
    });
  } catch {
    return res.status(500).json({ success: false, message: 'Could not fetch profile.' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (req.body.name) user.name = req.body.name;
    if (req.body.email) user.email = req.body.email.toLowerCase().trim();
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (Array.isArray(req.body.addresses)) user.addresses = req.body.addresses;
    if (req.body.password) user.password = req.body.password;

    const updatedUser = await user.save();
    const token = generateToken(updatedUser._id);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: sanitizeUser(updatedUser),
      accessToken: token,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export default { login, adminLogin, register, getProfile, updateProfile };
