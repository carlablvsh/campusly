import { dbGet } from '../db.js';

// Simple session middleware: the client sends the logged-in user's database ID.
export const requireUser = async (req, res, next) => {
  const sessionId = req.headers['x-user-id'];

  if (!sessionId) {
    return res.status(401).json({ error: 'Session missing. Please sign in.' });
  }

  try {
    const user = await dbGet(
      'SELECT id FROM users WHERE id = ?',
      [sessionId]
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid session. Please sign in again.' });
    }

    req.userId = user.id;
    next();
  } catch (err) {
    console.error('Session lookup error:', err);
    return res.status(500).json({ error: 'Unable to validate session.' });
  }
};
