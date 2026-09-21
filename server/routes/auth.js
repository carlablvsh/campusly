import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dbRun, dbGet, dbAll } from '../db.js';
import { requireUser } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import os from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = process.env.UPLOADS_DIR || path.join(os.tmpdir(), 'campusly_uploads');

try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
} catch (err) {
  console.warn('Avatar uploadDir initialization warning:', err.message);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (jpg, png, webp, gif) are allowed.'));
    }
  }
});

const router = express.Router();

// Register Route - no email verification code required
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required.' });
  }

  try {
    const existingUser = await dbGet('SELECT * FROM users WHERE email = ? OR username = ?', [email, username]);
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = crypto.randomUUID();

    // Accounts are active immediately. No OTP/email verification step.
    await dbRun(
      'INSERT INTO users (id, username, email, password_hash) VALUES (?, ?, ?, ?)',
      [userId, username, email, passwordHash]
    );

    const user = {
      id: userId,
      username,
      email,
      avatar_url: null,
      hasGeminiKey: false
    };

    res.status(201).json({
      message: 'Account created successfully! Welcome to Campusly.',
      user
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// Login Route
router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email/username and password are required.' });
  }

  try {
    const cleanInput = String(email).trim();
    const user = await dbGet(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)',
      [cleanInput, cleanInput]
    );

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // The client uses the user's database ID as a simple session identifier.
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        hasGeminiKey: !!user.gemini_api_key
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// Update Profile Username (Authenticated)
router.put('/profile', requireUser, async (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ error: 'Username is required.' });
  }

  try {
    // Check if username is already taken by another user
    const existing = await dbGet('SELECT id FROM users WHERE username = ? AND id != ?', [username, req.userId]);
    if (existing) {
      return res.status(400).json({ error: 'Username is already taken.' });
    }

    await dbRun('UPDATE users SET username = ? WHERE id = ?', [username, req.userId]);

    const updatedUser = await dbGet('SELECT id, username, email, avatar_url FROM users WHERE id = ?', [req.userId]);
    res.json({ user: updatedUser });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Server error updating profile username.' });
  }
});

// Update Password (Authenticated)
router.put('/password', requireUser, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required.' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }

  try {
    // Fetch current user hash
    const user = await dbGet('SELECT password_hash FROM users WHERE id = ?', [req.userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Match current password
    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect current password.' });
    }

    // Hash and store new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await dbRun('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, req.userId]);

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Update password error:', err);
    res.status(500).json({ error: 'Server error updating password.' });
  }
});

// Get Current User Profile (Authenticated)
router.get('/me', requireUser, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, username, email, avatar_url, gemini_api_key FROM users WHERE id = ?', [req.userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        hasGeminiKey: !!user.gemini_api_key
      }
    });
  } catch (err) {
    console.error('Fetch profile error:', err);
    res.status(500).json({ error: 'Server error fetching user profile.' });
  }
});

// Save or Update Gemini API Key (Authenticated)
router.post('/gemini-key', requireUser, async (req, res) => {
  const { gemini_api_key } = req.body;

  if (gemini_api_key === undefined) {
    return res.status(400).json({ error: 'gemini_api_key is required.' });
  }

  try {
    const keyToSave = gemini_api_key ? gemini_api_key.trim() : null;
    await dbRun('UPDATE users SET gemini_api_key = ? WHERE id = ?', [keyToSave, req.userId]);
    res.json({ message: 'Gemini API key updated successfully.', hasGeminiKey: !!keyToSave });
  } catch (err) {
    console.error('Update Gemini key error:', err);
    res.status(500).json({ error: 'Server error updating Gemini key.' });
  }
});

// Remove Gemini API Key (Authenticated)
router.delete('/gemini-key', requireUser, async (req, res) => {
  try {
    await dbRun('UPDATE users SET gemini_api_key = NULL WHERE id = ?', [req.userId]);
    res.json({ message: 'Gemini API key removed successfully.', hasGeminiKey: false });
  } catch (err) {
    console.error('Delete Gemini key error:', err);
    res.status(500).json({ error: 'Server error removing Gemini key.' });
  }
});

// Upload Profile Picture (Authenticated)
router.post('/avatar', requireUser, (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Image upload failed.' });
    }
    next();
  });
}, async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: 'Please upload an image file.' });
  }

  try {
    // Read the file data and convert to base64
    const fileData = fs.readFileSync(file.path);
    const base64Image = fileData.toString('base64');
    const avatarUrl = `data:${file.mimetype};base64,${base64Image}`;

    // Update avatar_url in the database
    await dbRun('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, req.userId]);

    // Delete the temp file from disk
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    const updatedUser = await dbGet('SELECT id, username, email, avatar_url FROM users WHERE id = ?', [req.userId]);
    res.json({ user: updatedUser });
  } catch (err) {
    console.error('Upload avatar error:', err);
    if (file && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (unlinkErr) {
        // ignore
      }
    }
    res.status(500).json({ error: err.message || 'Server error uploading profile picture.' });
  }
});

// Delete Account (Authenticated)
router.delete('/account', requireUser, async (req, res) => {
  try {
    await dbRun('PRAGMA foreign_keys = ON;');
    
    // First, let's select and delete note files from the disk
    const userNotes = await dbAll('SELECT file_name FROM notes WHERE user_id = ?', [req.userId]);
    for (const note of userNotes) {
      const filePath = path.join(uploadDir, note.file_name);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    // Delete the user from the database. Cascade will clean up everything else!
    await dbRun('DELETE FROM users WHERE id = ?', [req.userId]);

    res.json({ message: 'Account and all associated data deleted successfully.' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ error: 'Server error deleting account.' });
  }
});

export default router;
