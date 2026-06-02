/**
 * AI Resume Builder - Express Server
 * Entry point for the backend API
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5500', 'http://127.0.0.1:5500', '*'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api', aiRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'running',
    message: 'AI Resume Builder API is live',
    version: '1.0.0',
    endpoints: {
      improve: 'POST /api/improve',
      ats: 'POST /api/ats',
      keywords: 'POST /api/keywords'
    }
  });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// ─── Start Server ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 AI Resume Builder API running on http://localhost:${PORT}`);
  console.log(`📋 Endpoints available:`);
  console.log(`   POST /api/improve  - Improve resume text with AI`);
  console.log(`   POST /api/ats      - Analyze ATS score`);
  console.log(`   POST /api/keywords - Match job description keywords\n`);
});