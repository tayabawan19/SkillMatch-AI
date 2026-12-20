const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper: creates a login token that contains only the user id and expires in 7 days (Lab 12).
function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Helper: the user fields that are safe to send to the browser (never the password hash).
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, university: user.university };
}

// POST /api/auth/register: validates input, hashes the password with bcrypt, saves the user (Lab 12/15).
async function register(req, res) {
  try {
    const { name, email, password, university } = req.body;

    // typeof checks stop objects like { "$ne": null } from reaching MongoDB (NoSQL injection, Lab 15).
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Name, email and password are required.' });
    }
    if (university !== undefined && typeof university !== 'string') {
      return res.status(400).json({ success: false, error: 'University must be text.' });
    }
    if (name.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Name must be at least 2 characters.' });
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters.' });
    }

    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }

    // bcrypt adds a random salt and hashes the password 2^10 times (cost 10).
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.trim(),
      password: hash,
      university: (university || '').trim(),
    });

    res.status(201).json({ success: true, data: { token: createToken(user._id), user: publicUser(user) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Could not create the account.' });
  }
}

// POST /api/auth/login: checks email + password and returns a JWT (Lab 12/15).
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    // bcrypt.compare hashes the typed password the same way and compares the results.
    const passwordOk = user ? await bcrypt.compare(password, user.password) : false;

    // Same message for "no such email" and "wrong password", so attackers cannot guess emails.
    if (!user || !passwordOk) {
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }

    res.json({ success: true, data: { token: createToken(user._id), user: publicUser(user) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Could not log in.' });
  }
}

// GET /api/auth/me (protected): returns the logged-in user's details.
async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }
    res.json({ success: true, data: publicUser(user) });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load your account.' });
  }
}

module.exports = { register, login, getMe };
