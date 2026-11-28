/**
 * DEALFORGE Auth Controller
 * Handles user registration, bcrypt/scrypt password hashing,
 * JWT generation, and profile lookup.
 */

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { store, saveDevStore } = require('../../database/db');
const { JWT_SECRET } = require('../middleware/auth');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash) return false;
  
  if (storedHash.includes(':')) {
    const [salt, expectedHash] = storedHash.split(':');
    const computedHash = crypto.scryptSync(password, salt, 64).toString('hex');
    return computedHash === expectedHash;
  }
  return false;
}

async function register(req, res) {
  try {
    const { name, email, password, role, companyName } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Name, email, password, and role are required.' },
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Please provide a valid email address.' },
      });
    }

    if (!['agency', 'client'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Role must be either "agency" or "client".' },
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Password must be at least 8 characters long.' },
      });
    }

    // Check if email already registered
    const existing = store.users.find(u => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'EMAIL_EXISTS', message: 'An account with this email address already exists.' },
      });
    }

    const userId = crypto.randomUUID();
    const password_hash = hashPassword(password);
    const now = new Date().toISOString();

    const newUser = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      password_hash,
      role,
      created_at: now,
      updated_at: now,
    };

    store.users.push(newUser);

    let agencyProfileId = null;
    if (role === 'agency') {
      agencyProfileId = crypto.randomUUID();
      store.agency_profiles.push({
        id: agencyProfileId,
        user_id: userId,
        company_name: companyName ? companyName.trim() : `${name.trim()}'s Agency`,
        description: 'B2B IT services and software development provider.',
        contact_info: { email: cleanEmail, phone: '' },
        website: '',
        profile_info: { foundedYear: new Date().getFullYear(), teamSize: 5 },
        created_at: now,
        updated_at: now,
      });

      // Default Starter Subscription for Agency
      store.subscriptions.push({
        id: crypto.randomUUID(),
        user_id: userId,
        agency_id: agencyProfileId,
        plan_name: 'starter',
        status: 'active',
        start_date: now.split('T')[0],
        renewal_date: null,
        created_at: now,
        updated_at: now,
      });
    } else {
      // Free client subscription
      store.subscriptions.push({
        id: crypto.randomUUID(),
        user_id: userId,
        agency_id: null,
        plan_name: 'free',
        status: 'active',
        start_date: now.split('T')[0],
        renewal_date: null,
        created_at: now,
        updated_at: now,
      });
    }

    saveDevStore();

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: {
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          agencyProfileId,
          createdAt: newUser.created_at,
        },
      },
    });
  } catch (err) {
    console.error('[Auth Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to register account.' },
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' },
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = store.users.find(u => u.email.toLowerCase() === cleanEmail);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
      });
    }

    let agencyProfileId = null;
    if (user.role === 'agency') {
      const profile = store.agency_profiles.find(p => p.user_id === user.id);
      if (profile) agencyProfileId = profile.id;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          agencyProfileId,
        },
      },
    });
  } catch (err) {
    console.error('[Login Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to authenticate user.' },
    });
  }
}

async function getMe(req, res) {
  try {
    const user = store.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' },
      });
    }

    let agencyProfile = null;
    if (user.role === 'agency') {
      agencyProfile = store.agency_profiles.find(p => p.user_id === user.id) || null;
    }

    const subscription = store.subscriptions.find(s => s.user_id === user.id) || null;

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          agencyProfileId: agencyProfile ? agencyProfile.id : null,
          createdAt: user.created_at,
        },
        agencyProfile,
        subscription,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve profile.' },
    });
  }
}

module.exports = {
  register,
  login,
  getMe,
};
