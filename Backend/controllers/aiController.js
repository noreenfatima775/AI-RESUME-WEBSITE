/**
 * AI Resume Builder - AI Controller
 * Handles all Groq API interactions for resume enhancement
 */

const Groq = require('groq-sdk');

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// ─── Helper: Call Groq ──────────────────────────────────────────────────────
async function callAI(systemPrompt, userPrompt, maxTokens = 800) {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      max_tokens: maxTokens,
      temperature: 0.7
    });

    return completion.choices[0].message.content.trim();
  } catch (err) {
    console.log("🔥 GROQ ERROR:", err.message);
    throw err;
  }
}

// ─── Improve Text ───────────────────────────────────────────────────────────
const improveText = async (req, res) => {
  try {
    const { text, section } = req.body;

    if (!text || text.trim().length < 5) {
      return res.status(400).json({
        error: "Please provide text to improve (minimum 5 characters)."
      });
    }

    const sectionHints = {
      summary: "professional summary or objective statement",
      experience: "work experience bullet points or job responsibilities",
      skills: "technical and professional skills section",
      project: "project description",
      education: "education section description",
      certifications: "certifications section",
      default: "resume section"
    };

    const hint = sectionHints[section] || sectionHints.default;

    const systemPrompt =
      "You are an expert resume writer and career coach. Improve resume content to be ATS-friendly, professional, and impactful. Return ONLY improved text.";

    const userPrompt = `Improve this ${hint}:\n\n${text}`;

    const improvedText = await callAI(systemPrompt, userPrompt, 600);

    res.json({ improvedText });

  } catch (err) {
    console.error("improveText error:", err.message);
    res.status(500).json({ error: "Failed to improve text" });
  }
};

// ─── ATS Analysis ────────────────────────────────────────────────────────────
const analyzeATS = async (req, res) => {
  try {
    const { resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({ error: "Resume data is required" });
    }

    const systemPrompt =
      "You are an ATS expert. Return ONLY valid JSON.";

    const userPrompt = `
Analyze this resume and return JSON:

{
  "score": 0-100,
  "grade": "A+/A/B+/B/C+/C/D",
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "missingKeywords": [],
  "summary": ""
}

Resume:
${JSON.stringify(resumeData)}
`;

    const result = await callAI(systemPrompt, userPrompt, 1000);

    const cleaned = result.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    res.json(parsed);

  } catch (err) {
    console.error("analyzeATS error:", err.message);
    res.status(500).json({ error: "ATS analysis failed" });
  }
};

// ─── Keyword Matching ────────────────────────────────────────────────────────
const analyzeKeywords = async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;

    if (!resumeData || !jobDescription) {
      return res.status(400).json({ error: "Missing data" });
    }

    const systemPrompt =
      "You are an ATS keyword matcher. Return ONLY JSON.";

    const userPrompt = `
Compare resume with job description.

Return JSON:
{
  "matchScore": 0-100,
  "foundKeywords": [],
  "missingKeywords": [],
  "recommendedKeywords": [],
  "matchSummary": "",
  "topPriority": ""
}

Resume:
${JSON.stringify(resumeData)}

Job Description:
${jobDescription}
`;

    const result = await callAI(systemPrompt, userPrompt, 900);

    const cleaned = result.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    res.json(parsed);

  } catch (err) {
    console.error("analyzeKeywords error:", err.message);
    res.status(500).json({ error: "Keyword analysis failed" });
  }
};

module.exports = {
  improveText,
  analyzeATS,
  analyzeKeywords
};