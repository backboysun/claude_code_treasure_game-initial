import { Router } from 'express';
import db from '../db.js';
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, (req: AuthRequest, res) => {
  const { score } = req.body ?? {};
  if (typeof score !== 'number') {
    return res.status(400).json({ error: 'Score must be a number' });
  }
  db.prepare('INSERT INTO scores (user_id, score) VALUES (?, ?)').run(req.userId, score);
  res.json({ ok: true });
});

router.get('/', requireAuth, (req: AuthRequest, res) => {
  const scores = db
    .prepare('SELECT score, played_at FROM scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 10')
    .all(req.userId);
  res.json(scores);
});

router.get('/leaderboard', (_req, res) => {
  const leaders = db
    .prepare(`
      SELECT u.username, MAX(s.score) AS best_score, COUNT(s.id) AS games_played
      FROM scores s
      JOIN users u ON s.user_id = u.id
      GROUP BY u.id
      ORDER BY best_score DESC
      LIMIT 10
    `)
    .all();
  res.json(leaders);
});

export default router;
