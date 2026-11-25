require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) { console.error('Set MONGODB_URI and JWT_SECRET in backend/.env'); process.exit(1); }
const app = express();
app.use(cors({ origin: (process.env.FRONTEND_URL || 'http://localhost:3000').split(',') }));
app.use(express.json({ limit: '200kb' }));

app.get('/health', (req, res) => res.json({ ok: true }));
app.get('/api/time', (req, res) => res.json({ now: Date.now() }));      // clients sync their timers to this
app.use('/api/auth', require('./routes/auth'));
app.use('/api/problems', require('./routes/problems'));
app.use('/api/contests', require('./routes/contests'));
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {            // eslint-disable-line no-unused-vars
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => app.listen(process.env.PORT || 4000, () => console.log('Codlance API on :' + (process.env.PORT || 4000))))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
