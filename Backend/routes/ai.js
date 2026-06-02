/**
 * AI Resume Builder - AI Routes
 * Defines all API endpoints for AI-powered features
 */

const express = require('express');
const router = express.Router();
const { improveText, analyzeATS, analyzeKeywords } = require('../controllers/aiController');

// ─── Input Validation Middleware ──────────────────────────────────────────────
const validateBody = (requiredFields) => (req, res, next) => {
  for (const field of requiredFields) {
    if (!req.body[field]) {
      return res.status(400).json({ error: `Missing required field: ${field}` });
    }
  }
  next();
};

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/improve
 * Improve resume text with AI
 * Body: { text: string, section?: string }
 */
router.post('/improve', validateBody(['text']), improveText);

/**
 * POST /api/ats
 * Analyze resume for ATS compatibility
 * Body: { resumeData: object }
 */
router.post('/ats', validateBody(['resumeData']), analyzeATS);

/**
 * POST /api/keywords
 * Match resume against job description
 * Body: { resumeData: object, jobDescription: string }
 */
router.post('/keywords', validateBody(['resumeData', 'jobDescription']), analyzeKeywords);

module.exports = router;