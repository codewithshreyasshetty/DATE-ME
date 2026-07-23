const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'responses.json');
// Change this (or set an ADMIN_KEY env var) before deploying anywhere public.
const ADMIN_KEY = process.env.ADMIN_KEY || 'changeme';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- storage helpers -------------------------------------------------
function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]');
}

function readResponses() {
  ensureDataFile();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeResponses(list) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// --- routes ------------------------------------------------------------

// Record the final answer (date, time, food chosen on the planner screen)
app.post('/api/submit', (req, res) => {
  const { answer, date, time, food } = req.body || {};

  if (!date || !time || !food) {
    return res.status(400).json({ error: 'date, time, and food are required' });
  }

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    answer: answer === 'no' ? 'no' : 'yes',
    date: String(date).slice(0, 200),
    time: String(time).slice(0, 200),
    food: String(food).slice(0, 200),
    submittedAt: new Date().toISOString(),
    ip: req.ip,
  };

  const responses = readResponses();
  responses.push(entry);
  writeResponses(responses);

  res.status(201).json({ success: true, entry });
});

// View all recorded answers (simple key-based protection — this is a toy
// project, not real auth, so don't put anything sensitive behind it)
app.get('/api/responses', (req, res) => {
  if (req.query.key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized. Pass ?key=YOUR_ADMIN_KEY' });
  }
  res.json(readResponses());
});

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`✔ Server running at http://localhost:${PORT}`);
  console.log(`  Frontend:     http://localhost:${PORT}/`);
  console.log(`  Admin view:   http://localhost:${PORT}/api/responses?key=${ADMIN_KEY}`);
});
