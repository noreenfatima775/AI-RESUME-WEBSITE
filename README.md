# AI Resume Builder

An AI-powered Resume Builder that helps users create professional resumes, improve resume content using AI, analyze ATS compatibility, perform keyword matching against job descriptions, and export resumes as PDF documents.

## Live Demo

### Frontend
https://ai-resume-website-delta.vercel.app/

### Backend API
https://resumeai-eta-seven.vercel.app/

---

# Features

## Resume Builder
- Create professional resumes through an intuitive interface
- Add and manage:
  - Personal Information
  - Education
  - Work Experience
  - Projects
  - Skills
  - Certifications
  - Languages

## AI Resume Enhancement
- Improve resume summaries
- Enhance project descriptions
- Improve work experience bullet points
- Generate ATS-friendly content
- Powered by Groq LLM

## ATS Analysis
- Analyze resume ATS compatibility
- Generate ATS score
- Identify strengths and weaknesses
- Provide improvement suggestions
- Detect missing keywords

## Keyword Matching
- Compare resume against a job description
- Calculate keyword match score
- Identify found keywords
- Highlight missing keywords
- Recommend additional keywords

## Resume Templates
- Modern Template
- Executive Template
- Creative Template

## Export & Storage
- Download resume as PDF
- Print resume
- Copy resume text
- Auto-save using Local Storage
- Load previously saved resumes

## User Experience
- Responsive Design
- Dark Mode
- Live Resume Preview
- Progress Tracking
- Toast Notifications

---

# Technologies Used

## Frontend
- HTML5
- CSS3
- JavaScript (ES6)
- Font Awesome
- html2pdf.js

## Backend
- Node.js
- Express.js
- CORS
- dotenv

## AI Integration
- Groq API
- Llama 3.3 70B Versatile Model

## Deployment
- Vercel (Frontend)
- Vercel (Backend)

---

# Project Structure

```text
Resume-Builder/
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── assets/
│
├── backend/
│   ├── controllers/
│   │   └── aiController.js
│   │
│   ├── routes/
│   │   └── ai.js
│   │
│   ├── server.js
│   ├── package.json
│   ├── vercel.json
│   └── .env
│
└── README.md
```

---

# API Endpoints

## Improve Resume Content

### Request

```http
POST /api/improve
```

### Body

```json
{
  "text": "Experienced web developer...",
  "section": "summary"
}
```

### Response

```json
{
  "improvedText": "Results-driven software developer..."
}
```

---

## ATS Analysis

### Request

```http
POST /api/ats
```

### Body

```json
{
  "resumeData": {}
}
```

### Response

```json
{
  "score": 85,
  "grade": "A",
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "missingKeywords": [],
  "summary": "Strong ATS compatibility."
}
```

---

## Keyword Analysis

### Request

```http
POST /api/keywords
```

### Body

```json
{
  "resumeData": {},
  "jobDescription": "Full Stack Developer..."
}
```

### Response

```json
{
  "matchScore": 80,
  "foundKeywords": [],
  "missingKeywords": [],
  "recommendedKeywords": [],
  "matchSummary": "",
  "topPriority": ""
}
```

---

# Installation

## Clone Repository

```bash
https://github.com/noreenfatima775/AI-RESUME-WEBSITE.git```

```bash
cd Resume-Builder
```

---

# Backend Setup

Navigate to backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
GROQ_API_KEY=your_groq_api_key
PORT=5000
```

Run backend:

```bash
npm run dev
```

or

```bash
node server.js
```

---

# Frontend Setup

Open the frontend directory and run using:

- VS Code Live Server

or

- Any static web server

Frontend will connect to:

```javascript
const API_BASE = "https://resumeai-eta-seven.vercel.app/api";
```

---

# Deployment

## Backend Deployment

Deployed using Vercel:

```text
https://resumeai-eta-seven.vercel.app
```

### Backend Environment Variables

```env
GROQ_API_KEY=your_groq_api_key
```

---

## Frontend Deployment

Deployed using Vercel:

```text
https://ai-resume-website-delta.vercel.app
```

---

# Future Enhancements

- User Authentication
- Resume Database Storage
- Multiple Export Formats
- Resume Sharing Links
- Cover Letter Generator
- AI Interview Preparation
- Job Recommendation System
- Resume Version History

---

# Author

**Noreen Fatima**
**Asiya**
**Khadija**


Bachelor of Science in Software Engineering

Final Year Project (FYP)

---

# License

This project is developed for educational and academic purposes as a Final Year Project.
