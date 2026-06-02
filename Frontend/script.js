/**
 * ResumeAI — script.js
 * Full frontend logic: form management, live preview, AI calls,
 * LocalStorage, PDF export, templates, dark mode, and more.
 */

'use strict';

/* ═══════════════════════════════════════════════════════════
   CONFIG
═══════════════════════════════════════════════════════════ */
const API_BASE = 'https://resumeai-eta-seven.vercel.app/api';

/* ═══════════════════════════════════════════════════════════
   STATE
═══════════════════════════════════════════════════════════ */
let resumeState = {
  personal: {
    fullName: '', jobTitle: '', email: '', phone: '',
    location: '', linkedin: '', github: '', portfolio: '', summary: ''
  },
  education: [],
  experience: [],
  projects: [],
  skills: { technical: '', soft: '' },
  certifications: [],
  languages: [],
  activeTemplate: 'modern'
};

let educationCounter = 0;
let experienceCounter = 0;
let projectCounter = 0;
let certificationCounter = 0;
let languageCounter = 0;

/* ═══════════════════════════════════════════════════════════
   DOM HELPERS
═══════════════════════════════════════════════════════════ */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const el = (id) => document.getElementById(id);

/* ═══════════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
═══════════════════════════════════════════════════════════ */
function showToast(message, type = 'info', duration = 3500) {
  const container = el('toastContainer');
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa ${icons[type]}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

/* ═══════════════════════════════════════════════════════════
   AI OVERLAY
═══════════════════════════════════════════════════════════ */
function showAIOverlay(msg = 'Analyzing with AI...') {
  el('aiOverlayMsg').textContent = msg;
  el('aiOverlay').classList.remove('hidden');
}
function hideAIOverlay() {
  el('aiOverlay').classList.add('hidden');
}

/* ═══════════════════════════════════════════════════════════
   SIDEBAR NAVIGATION
═══════════════════════════════════════════════════════════ */
function initSidebarNav() {
  $$('.snav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.snav-item').forEach(b => b.classList.remove('active'));
      $$('.form-section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      el('sec-' + btn.dataset.section).classList.add('active');
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   PERSONAL SECTION
═══════════════════════════════════════════════════════════ */
function initPersonalSection() {
  const fields = ['fullName', 'jobTitle', 'email', 'phone', 'location', 'linkedin', 'github', 'portfolio', 'summary'];
  fields.forEach(id => {
    const input = el(id);
    if (!input) return;
    input.addEventListener('input', () => {
      resumeState.personal[id === 'summary' ? 'summary' : id] = input.value;
      updatePreview();
      updateCompletion();
      autoSave();
    });
  });

  // Character counter for summary
  const summaryEl = el('summary');
  summaryEl.addEventListener('input', () => {
    const count = summaryEl.value.length;
    el('summaryCount').textContent = `${count}/600`;
  });

  // Action verb chips
  $$('.av-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const verb = chip.dataset.verb;
      const ta = el('summary');
      const cursorPos = ta.selectionStart;
      const before = ta.value.substring(0, cursorPos);
      const after = ta.value.substring(cursorPos);
      ta.value = before + verb + ' ' + after;
      ta.focus();
      ta.setSelectionRange(cursorPos + verb.length + 1, cursorPos + verb.length + 1);
      ta.dispatchEvent(new Event('input'));
      showToast(`"${verb}" inserted!`, 'success', 1500);
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   EDUCATION ENTRIES
═══════════════════════════════════════════════════════════ */
function createEducationEntry(data = {}) {
  const id = ++educationCounter;
  const entry = {
    id,
    degree: data.degree || '',
    institute: data.institute || '',
    startDate: data.startDate || '',
    endDate: data.endDate || '',
    description: data.description || ''
  };
  resumeState.education.push(entry);

  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.id = id;
  card.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-card-title">Education #${resumeState.education.length}</span>
      <div class="entry-card-actions">
        <button class="btn-delete" title="Remove"><i class="fa fa-trash"></i></button>
      </div>
    </div>
    <div class="form-grid-2">
      <div class="field-group"><label>Degree</label><input type="text" class="edu-degree" placeholder="B.S. Computer Science" value="${escHtml(entry.degree)}" /></div>
      <div class="field-group"><label>Institute</label><input type="text" class="edu-institute" placeholder="MIT" value="${escHtml(entry.institute)}" /></div>
      <div class="field-group"><label>Start Date</label><input type="text" class="edu-start" placeholder="Sep 2018" value="${escHtml(entry.startDate)}" /></div>
      <div class="field-group"><label>End Date</label><input type="text" class="edu-end" placeholder="May 2022 / Present" value="${escHtml(entry.endDate)}" /></div>
    </div>
    <div class="field-group full-width">
      <div class="label-row">
        <label>Description</label>
        <button class="btn-ai entry-ai-btn" data-section="education"><i class="fa fa-wand-magic-sparkles"></i> Improve with AI</button>
      </div>
      <textarea class="edu-desc" rows="2" placeholder="GPA, honors, relevant coursework, thesis...">${escHtml(entry.description)}</textarea>
    </div>`;

  // Event listeners
  const inputs = { degree: '.edu-degree', institute: '.edu-institute', startDate: '.edu-start', endDate: '.edu-end', description: '.edu-desc' };
  Object.entries(inputs).forEach(([field, sel]) => {
    card.querySelector(sel).addEventListener('input', (e) => {
      entry[field] = e.target.value;
      updatePreview(); autoSave();
    });
  });
  card.querySelector('.btn-delete').addEventListener('click', () => {
    resumeState.education = resumeState.education.filter(e => e.id !== id);
    card.remove();
    updatePreview(); autoSave(); updateCompletion();
  });
  card.querySelector('.entry-ai-btn').addEventListener('click', async () => {
    await improveEntryWithAI(entry, 'education', card.querySelector('.edu-desc'));
  });

  el('educationList').appendChild(card);
  updatePreview(); updateCompletion(); autoSave();
}

/* ═══════════════════════════════════════════════════════════
   EXPERIENCE ENTRIES
═══════════════════════════════════════════════════════════ */
function createExperienceEntry(data = {}) {
  const id = ++experienceCounter;
  const entry = {
    id,
    company: data.company || '',
    position: data.position || '',
    startDate: data.startDate || '',
    endDate: data.endDate || '',
    responsibilities: data.responsibilities || ''
  };
  resumeState.experience.push(entry);

  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.id = id;
  card.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-card-title">Experience #${resumeState.experience.length}</span>
      <div class="entry-card-actions">
        <button class="btn-delete" title="Remove"><i class="fa fa-trash"></i></button>
      </div>
    </div>
    <div class="form-grid-2">
      <div class="field-group"><label>Company</label><input type="text" class="exp-company" placeholder="Google" value="${escHtml(entry.company)}" /></div>
      <div class="field-group"><label>Position</label><input type="text" class="exp-position" placeholder="Senior Engineer" value="${escHtml(entry.position)}" /></div>
      <div class="field-group"><label>Start Date</label><input type="text" class="exp-start" placeholder="Jan 2022" value="${escHtml(entry.startDate)}" /></div>
      <div class="field-group"><label>End Date</label><input type="text" class="exp-end" placeholder="Present" value="${escHtml(entry.endDate)}" /></div>
    </div>
    <div class="field-group full-width">
      <div class="label-row">
        <label>Responsibilities & Achievements</label>
        <button class="btn-ai entry-ai-btn" data-section="experience"><i class="fa fa-wand-magic-sparkles"></i> Improve with AI</button>
      </div>
      <textarea class="exp-resp" rows="3" placeholder="• Led migration of monolithic app to microservices, reducing latency by 40%&#10;• Mentored team of 5 engineers...">${escHtml(entry.responsibilities)}</textarea>
    </div>`;

  const inputs = { company: '.exp-company', position: '.exp-position', startDate: '.exp-start', endDate: '.exp-end', responsibilities: '.exp-resp' };
  Object.entries(inputs).forEach(([field, sel]) => {
    card.querySelector(sel).addEventListener('input', (e) => {
      entry[field] = e.target.value;
      updatePreview(); autoSave();
    });
  });
  card.querySelector('.btn-delete').addEventListener('click', () => {
    resumeState.experience = resumeState.experience.filter(e => e.id !== id);
    card.remove();
    updatePreview(); autoSave(); updateCompletion();
  });
  card.querySelector('.entry-ai-btn').addEventListener('click', async () => {
    await improveEntryWithAI(entry, 'experience', card.querySelector('.exp-resp'));
  });

  el('experienceList').appendChild(card);
  updatePreview(); updateCompletion(); autoSave();
}

/* ═══════════════════════════════════════════════════════════
   PROJECT ENTRIES
═══════════════════════════════════════════════════════════ */
function createProjectEntry(data = {}) {
  const id = ++projectCounter;
  const entry = {
    id,
    name: data.name || '',
    technologies: data.technologies || '',
    description: data.description || '',
    github: data.github || '',
    live: data.live || ''
  };
  resumeState.projects.push(entry);

  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.id = id;
  card.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-card-title">Project #${resumeState.projects.length}</span>
      <div class="entry-card-actions">
        <button class="btn-delete" title="Remove"><i class="fa fa-trash"></i></button>
      </div>
    </div>
    <div class="form-grid-2">
      <div class="field-group"><label>Project Name</label><input type="text" class="proj-name" placeholder="E-Commerce Platform" value="${escHtml(entry.name)}" /></div>
      <div class="field-group"><label>Technologies</label><input type="text" class="proj-tech" placeholder="React, Node.js, MongoDB" value="${escHtml(entry.technologies)}" /></div>
      <div class="field-group"><label>GitHub Link</label><input type="url" class="proj-github" placeholder="github.com/you/project" value="${escHtml(entry.github)}" /></div>
      <div class="field-group"><label>Live Link</label><input type="url" class="proj-live" placeholder="yourproject.com" value="${escHtml(entry.live)}" /></div>
    </div>
    <div class="field-group full-width">
      <div class="label-row">
        <label>Description</label>
        <button class="btn-ai entry-ai-btn" data-section="project"><i class="fa fa-wand-magic-sparkles"></i> Improve with AI</button>
      </div>
      <textarea class="proj-desc" rows="3" placeholder="Describe what the project does, your role, and impact...">${escHtml(entry.description)}</textarea>
    </div>`;

  const inputs = { name: '.proj-name', technologies: '.proj-tech', github: '.proj-github', live: '.proj-live', description: '.proj-desc' };
  Object.entries(inputs).forEach(([field, sel]) => {
    card.querySelector(sel).addEventListener('input', (e) => {
      entry[field] = e.target.value;
      updatePreview(); autoSave();
    });
  });
  card.querySelector('.btn-delete').addEventListener('click', () => {
    resumeState.projects = resumeState.projects.filter(e => e.id !== id);
    card.remove();
    updatePreview(); autoSave(); updateCompletion();
  });
  card.querySelector('.entry-ai-btn').addEventListener('click', async () => {
    await improveEntryWithAI(entry, 'project', card.querySelector('.proj-desc'));
  });

  el('projectList').appendChild(card);
  updatePreview(); updateCompletion(); autoSave();
}

/* ═══════════════════════════════════════════════════════════
   CERTIFICATION ENTRIES
═══════════════════════════════════════════════════════════ */
function createCertificationEntry(data = {}) {
  const id = ++certificationCounter;
  const entry = { id, name: data.name || '', issuer: data.issuer || '', date: data.date || '' };
  resumeState.certifications.push(entry);

  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.id = id;
  card.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-card-title">Certification #${resumeState.certifications.length}</span>
      <div class="entry-card-actions"><button class="btn-delete"><i class="fa fa-trash"></i></button></div>
    </div>
    <div class="form-grid-2">
      <div class="field-group"><label>Certification Name</label><input type="text" class="cert-name" placeholder="AWS Solutions Architect" value="${escHtml(entry.name)}" /></div>
      <div class="field-group"><label>Issuing Organization</label><input type="text" class="cert-issuer" placeholder="Amazon Web Services" value="${escHtml(entry.issuer)}" /></div>
      <div class="field-group"><label>Date</label><input type="text" class="cert-date" placeholder="Jan 2024" value="${escHtml(entry.date)}" /></div>
    </div>`;

  const inputs = { name: '.cert-name', issuer: '.cert-issuer', date: '.cert-date' };
  Object.entries(inputs).forEach(([field, sel]) => {
    card.querySelector(sel).addEventListener('input', (e) => {
      entry[field] = e.target.value;
      updatePreview(); autoSave();
    });
  });
  card.querySelector('.btn-delete').addEventListener('click', () => {
    resumeState.certifications = resumeState.certifications.filter(e => e.id !== id);
    card.remove();
    updatePreview(); autoSave();
  });

  el('certificationList').appendChild(card);
  updatePreview(); autoSave();
}

/* ═══════════════════════════════════════════════════════════
   LANGUAGE ENTRIES
═══════════════════════════════════════════════════════════ */
function createLanguageEntry(data = {}) {
  const id = ++languageCounter;
  const entry = { id, language: data.language || '', proficiency: data.proficiency || 'Fluent' };
  resumeState.languages.push(entry);

  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.id = id;
  card.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-card-title">Language #${resumeState.languages.length}</span>
      <div class="entry-card-actions"><button class="btn-delete"><i class="fa fa-trash"></i></button></div>
    </div>
    <div class="form-grid-2">
      <div class="field-group"><label>Language</label><input type="text" class="lang-name" placeholder="English" value="${escHtml(entry.language)}" /></div>
      <div class="field-group"><label>Proficiency</label>
        <select class="lang-level">
          <option value="Native" ${entry.proficiency==='Native'?'selected':''}>Native</option>
          <option value="Fluent" ${entry.proficiency==='Fluent'?'selected':''}>Fluent</option>
          <option value="Advanced" ${entry.proficiency==='Advanced'?'selected':''}>Advanced</option>
          <option value="Intermediate" ${entry.proficiency==='Intermediate'?'selected':''}>Intermediate</option>
          <option value="Basic" ${entry.proficiency==='Basic'?'selected':''}>Basic</option>
        </select>
      </div>
    </div>`;

  card.querySelector('.lang-name').addEventListener('input', (e) => { entry.language = e.target.value; updatePreview(); autoSave(); });
  card.querySelector('.lang-level').addEventListener('change', (e) => { entry.proficiency = e.target.value; updatePreview(); autoSave(); });
  card.querySelector('.btn-delete').addEventListener('click', () => {
    resumeState.languages = resumeState.languages.filter(e => e.id !== id);
    card.remove();
    updatePreview(); autoSave();
  });

  el('languageList').appendChild(card);
  updatePreview(); autoSave();
}

/* ═══════════════════════════════════════════════════════════
   SKILLS SECTION
═══════════════════════════════════════════════════════════ */
function initSkillsSection() {
  el('technicalSkills').addEventListener('input', (e) => {
    resumeState.skills.technical = e.target.value;
    updatePreview(); autoSave(); updateCompletion();
  });
  el('softSkills').addEventListener('input', (e) => {
    resumeState.skills.soft = e.target.value;
    updatePreview(); autoSave();
  });
}

/* ═══════════════════════════════════════════════════════════
   AI IMPROVEMENTS
═══════════════════════════════════════════════════════════ */
async function callImproveAPI(text, section) {
  const res = await fetch(`${API_BASE}/improve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, section })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'API error');
  }
  return (await res.json()).improvedText;
}

async function improveFieldWithAI(targetId, section) {
  const textarea = el(targetId);
  if (!textarea || textarea.value.trim().length < 5) {
    showToast('Please enter some text first (min 5 characters)', 'error'); return;
  }
  showAIOverlay('✨ Improving your text with AI...');
  try {
    const improved = await callImproveAPI(textarea.value, section);
    textarea.value = improved;
    textarea.dispatchEvent(new Event('input'));
    showToast('Text improved with AI!', 'success');
  } catch (err) {
    showToast(err.message || 'AI improvement failed', 'error');
  } finally {
    hideAIOverlay();
  }
}

async function improveEntryWithAI(entry, section, textarea) {
  const textField = section === 'experience' ? 'responsibilities' : 'description';
  if (!textarea || textarea.value.trim().length < 5) {
    showToast('Please enter some text first (min 5 characters)', 'error'); return;
  }
  showAIOverlay('✨ Improving with AI...');
  try {
    const improved = await callImproveAPI(textarea.value, section);
    textarea.value = improved;
    entry[textField] = improved;
    updatePreview(); autoSave();
    showToast('Improved with AI!', 'success');
  } catch (err) {
    showToast(err.message || 'AI improvement failed', 'error');
  } finally {
    hideAIOverlay();
  }
}

function initGlobalAIButtons() {
  $$('.btn-ai[data-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      improveFieldWithAI(btn.dataset.target, btn.dataset.section);
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   ATS ANALYSIS
═══════════════════════════════════════════════════════════ */
async function runATSAnalysis() {
  if (!resumeState.personal.fullName || !resumeState.personal.summary) {
    showToast('Please fill in at least your name and summary for ATS analysis', 'error'); return;
  }
  showAIOverlay('🤖 Running ATS analysis...');
  try {
    const res = await fetch(`${API_BASE}/ats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeData: resumeState })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'ATS API error');
    }
    const data = await res.json();
    renderATSResults(data);
    showToast('ATS analysis complete!', 'success');
  } catch (err) {
    showToast(err.message || 'ATS analysis failed', 'error');
    el('atsResults').innerHTML = `<div class="ats-placeholder"><div class="placeholder-icon"><i class="fa fa-exclamation-triangle"></i></div><p>${err.message}</p></div>`;
  } finally {
    hideAIOverlay();
  }
}

function renderATSResults(data) {
  const pct = Math.min(100, Math.max(0, data.score || 0));
  const degrees = Math.round(pct * 3.6);

  const strengths = (data.strengths || []).map(s => `<li><span class="check">✔</span> ${escHtml(s)}</li>`).join('');
  const weaknesses = (data.weaknesses || []).map(w => `<li><span class="cross">✘</span> ${escHtml(w)}</li>`).join('');
  const suggestions = (data.suggestions || []).map(s => `<li><span class="arrow">→</span> ${escHtml(s)}</li>`).join('');
  const missing = (data.missingKeywords || []).map(k => `<span class="kw-chip kw-missing">${escHtml(k)}</span>`).join('');

  el('atsResults').innerHTML = `
    <div class="ats-score-card">
      <div class="ats-score-header">
        <div class="score-circle" style="--pct:${degrees}deg">
          <span class="score-number">${pct}<small style="font-size:0.55em">/100</small></span>
        </div>
        <div class="score-details">
          <h3>ATS Score: ${pct}/100</h3>
          <div class="score-grade">${data.grade || 'B'}</div>
          <p style="margin-top:0.5rem">${escHtml(data.summary || '')}</p>
        </div>
      </div>
      <div class="ats-columns">
        <div><p class="ats-col-title">✔ Strengths</p><ul class="ats-list">${strengths}</ul></div>
        <div><p class="ats-col-title">✘ Weaknesses</p><ul class="ats-list">${weaknesses}</ul></div>
        <div style="margin-top:0.75rem"><p class="ats-col-title">→ Suggestions</p><ul class="ats-list">${suggestions}</ul></div>
        <div style="margin-top:0.75rem"><p class="ats-col-title">Missing Keywords</p><div class="keyword-chips">${missing}</div></div>
      </div>
    </div>`;
}

/* ═══════════════════════════════════════════════════════════
   KEYWORD ANALYSIS
═══════════════════════════════════════════════════════════ */
async function runKeywordAnalysis() {
  const jdText = el('jobDescription').value.trim();
  if (!jdText || jdText.length < 20) {
    showToast('Please paste a job description (min 20 characters)', 'error'); return;
  }
  if (!resumeState.personal.fullName) {
    showToast('Please fill in your resume first', 'error'); return;
  }
  showAIOverlay('🔍 Matching keywords...');
  try {
    const res = await fetch(`${API_BASE}/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeData: resumeState, jobDescription: jdText })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Keywords API error');
    }
    const data = await res.json();
    renderKeywordResults(data);
    showToast('Keyword analysis complete!', 'success');
  } catch (err) {
    showToast(err.message || 'Keyword analysis failed', 'error');
  } finally {
    hideAIOverlay();
  }
}

function renderKeywordResults(data) {
  const score = Math.min(100, Math.max(0, data.matchScore || 0));
  const found = (data.foundKeywords || []).map(k => `<span class="kw-chip kw-found">${escHtml(k)}</span>`).join('');
  const missing = (data.missingKeywords || []).map(k => `<span class="kw-chip kw-missing">${escHtml(k)}</span>`).join('');
  const recommended = (data.recommendedKeywords || []).map(k => `<span class="kw-chip kw-recommended">${escHtml(k)}</span>`).join('');

  el('keywordsResults').innerHTML = `
    <div class="ats-score-card">
      <h3 style="font-size:1.1rem;margin-bottom:0.5rem">Match Score: ${score}%</h3>
      <div class="match-score-bar"><div class="match-score-fill" style="width:${score}%"></div></div>
      <p style="font-size:13px;color:var(--text-2);margin-bottom:1rem">${escHtml(data.matchSummary || '')}</p>
      ${data.topPriority ? `<p style="font-size:13px;font-weight:600;color:var(--accent);margin-bottom:1rem">🎯 Top Priority: <em>${escHtml(data.topPriority)}</em></p>` : ''}
      <div class="ats-columns">
        <div><p class="ats-col-title">✔ Found</p><div class="keyword-chips">${found}</div></div>
        <div><p class="ats-col-title">✘ Missing</p><div class="keyword-chips">${missing}</div></div>
        <div style="margin-top:0.75rem"><p class="ats-col-title">💡 Recommended</p><div class="keyword-chips">${recommended}</div></div>
      </div>
    </div>`;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATES
═══════════════════════════════════════════════════════════ */
function initTemplates() {
  $$('.template-card').forEach(card => {
    card.addEventListener('click', () => {
      $$('.template-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      resumeState.activeTemplate = card.dataset.template;
      updatePreview();
      showToast(`Template changed to "${card.querySelector('.template-name').textContent}"`, 'info', 1800);
      autoSave();
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   LIVE PREVIEW RENDERER
═══════════════════════════════════════════════════════════ */
function updatePreview() {
  const preview = el('resumePreview');
  const t = resumeState.activeTemplate;

  // Switch template class
  preview.className = `resume-preview template-${t}`;

  if (t === 'creative') {
    renderCreativeTemplate(preview);
  } else {
    renderStandardTemplate(preview, t);
  }
}

function renderStandardTemplate(preview, t) {
  const p = resumeState.personal;
  const isExec = t === 'executive';

  let html = '';

  if (isExec) {
    html += `<div class="rv-header-bg">
      <div class="rv-name">${escHtml(p.fullName) || 'Your Name'}</div>
      <div class="rv-title">${escHtml(p.jobTitle) || 'Your Title'}</div>
      <div class="rv-contacts-exec">
        ${p.email ? `<span>✉ ${escHtml(p.email)}</span>` : ''}
        ${p.phone ? `<span>📞 ${escHtml(p.phone)}</span>` : ''}
        ${p.location ? `<span>📍 ${escHtml(p.location)}</span>` : ''}
        ${p.linkedin ? `<span>🔗 ${escHtml(p.linkedin)}</span>` : ''}
      </div>
    </div>`;
  } else {
    html += `<div class="rv-name">${escHtml(p.fullName) || 'Your Name'}</div>
    <div class="rv-title">${escHtml(p.jobTitle) || 'Your Title'}</div>
    <div class="rv-contacts">
      ${p.email ? `<span>✉ ${escHtml(p.email)}</span>` : ''}
      ${p.phone ? `<span>📞 ${escHtml(p.phone)}</span>` : ''}
      ${p.location ? `<span>📍 ${escHtml(p.location)}</span>` : ''}
      ${p.linkedin ? `<span>🔗 ${escHtml(p.linkedin)}</span>` : ''}
      ${p.github ? `<span>⌥ ${escHtml(p.github)}</span>` : ''}
    </div>`;
  }

  if (p.summary) {
    html += `<div class="rv-section-title first">Summary</div><div class="rv-summary">${escHtml(p.summary)}</div>`;
  }

  if (resumeState.experience.length) {
    html += `<div class="rv-section-title">Experience</div>`;
    resumeState.experience.forEach(exp => {
      html += `<div class="rv-entry">
        <div class="rv-entry-header">
          <span class="rv-entry-title">${escHtml(exp.position) || 'Position'}</span>
          <span class="rv-entry-date">${escHtml(exp.startDate)}${exp.endDate ? ' – ' + escHtml(exp.endDate) : ''}</span>
        </div>
        <div class="rv-entry-sub">${escHtml(exp.company)}</div>
        ${exp.responsibilities ? `<div class="rv-entry-desc">${escHtml(exp.responsibilities).replace(/\n/g, '<br/>')}</div>` : ''}
      </div>`;
    });
  }

  if (resumeState.education.length) {
    html += `<div class="rv-section-title">Education</div>`;
    resumeState.education.forEach(edu => {
      html += `<div class="rv-entry">
        <div class="rv-entry-header">
          <span class="rv-entry-title">${escHtml(edu.degree) || 'Degree'}</span>
          <span class="rv-entry-date">${escHtml(edu.startDate)}${edu.endDate ? ' – ' + escHtml(edu.endDate) : ''}</span>
        </div>
        <div class="rv-entry-sub">${escHtml(edu.institute)}</div>
        ${edu.description ? `<div class="rv-entry-desc">${escHtml(edu.description)}</div>` : ''}
      </div>`;
    });
  }

  if (resumeState.projects.length) {
    html += `<div class="rv-section-title">Projects</div>`;
    resumeState.projects.forEach(proj => {
      html += `<div class="rv-entry">
        <div class="rv-entry-header">
          <span class="rv-entry-title">${escHtml(proj.name) || 'Project'}</span>
        </div>
        ${proj.technologies ? `<div class="rv-entry-sub">${escHtml(proj.technologies)}</div>` : ''}
        ${proj.description ? `<div class="rv-entry-desc">${escHtml(proj.description)}</div>` : ''}
      </div>`;
    });
  }

  if (resumeState.skills.technical || resumeState.skills.soft) {
    html += `<div class="rv-section-title">Skills</div>`;
    if (resumeState.skills.technical) {
      const chips = resumeState.skills.technical.split(',').map(s => s.trim()).filter(Boolean);
      html += `<div class="rv-skills">${chips.map(s => `<span class="rv-skill-chip">${escHtml(s)}</span>`).join('')}</div>`;
    }
    if (resumeState.skills.soft) {
      html += `<div class="rv-entry-desc" style="margin-top:3px">${escHtml(resumeState.skills.soft)}</div>`;
    }
  }

  if (resumeState.certifications.length) {
    html += `<div class="rv-section-title">Certifications</div>`;
    resumeState.certifications.forEach(cert => {
      html += `<div class="rv-cert-item"><span>${escHtml(cert.name)} — ${escHtml(cert.issuer)}</span><span>${escHtml(cert.date)}</span></div>`;
    });
  }

  if (resumeState.languages.length) {
    html += `<div class="rv-section-title">Languages</div>`;
    resumeState.languages.forEach(lang => {
      html += `<div class="rv-lang-item"><span>${escHtml(lang.language)}</span><span>${escHtml(lang.proficiency)}</span></div>`;
    });
  }

  preview.innerHTML = html;
}

function renderCreativeTemplate(preview) {
  const p = resumeState.personal;
  let sidebarHtml = `
    <div class="rv-name">${escHtml(p.fullName) || 'Your Name'}</div>
    <div class="rv-title">${escHtml(p.jobTitle) || 'Title'}</div>
    ${p.email ? `<div class="cv-sidebar-section">Contact</div><div style="font-size:7.5px;color:rgba(255,255,255,0.8)">${escHtml(p.email)}</div>` : ''}
    ${p.phone ? `<div style="font-size:7.5px;color:rgba(255,255,255,0.8)">${escHtml(p.phone)}</div>` : ''}
    ${p.location ? `<div style="font-size:7.5px;color:rgba(255,255,255,0.8)">${escHtml(p.location)}</div>` : ''}`;

  if (resumeState.skills.technical) {
    const chips = resumeState.skills.technical.split(',').map(s => s.trim()).filter(Boolean);
    sidebarHtml += `<div class="cv-sidebar-section" style="margin-top:8px">Skills</div>`;
    chips.forEach(s => {
      sidebarHtml += `<div style="font-size:7px;color:rgba(255,255,255,0.85);padding:1.5px 0">${escHtml(s)}</div>`;
    });
  }

  if (resumeState.languages.length) {
    sidebarHtml += `<div class="cv-sidebar-section" style="margin-top:8px">Languages</div>`;
    resumeState.languages.forEach(l => {
      sidebarHtml += `<div style="font-size:7px;color:rgba(255,255,255,0.85)">${escHtml(l.language)} <span style="opacity:0.6">${escHtml(l.proficiency)}</span></div>`;
    });
  }

  let mainHtml = '';
  if (p.summary) {
    mainHtml += `<div class="rv-section-title">Summary</div><div class="rv-summary">${escHtml(p.summary)}</div>`;
  }
  if (resumeState.experience.length) {
    mainHtml += `<div class="rv-section-title">Experience</div>`;
    resumeState.experience.forEach(exp => {
      mainHtml += `<div class="rv-entry">
        <div class="rv-entry-header">
          <span class="rv-entry-title">${escHtml(exp.position)}</span>
          <span class="rv-entry-date">${escHtml(exp.startDate)}${exp.endDate ? '–' + escHtml(exp.endDate) : ''}</span>
        </div>
        <div class="rv-entry-sub">${escHtml(exp.company)}</div>
        ${exp.responsibilities ? `<div class="rv-entry-desc">${escHtml(exp.responsibilities).replace(/\n/g, '<br/>')}</div>` : ''}
      </div>`;
    });
  }
  if (resumeState.education.length) {
    mainHtml += `<div class="rv-section-title">Education</div>`;
    resumeState.education.forEach(edu => {
      mainHtml += `<div class="rv-entry">
        <div class="rv-entry-header"><span class="rv-entry-title">${escHtml(edu.degree)}</span><span class="rv-entry-date">${escHtml(edu.startDate)}${edu.endDate?'–'+escHtml(edu.endDate):''}</span></div>
        <div class="rv-entry-sub">${escHtml(edu.institute)}</div>
      </div>`;
    });
  }
  if (resumeState.projects.length) {
    mainHtml += `<div class="rv-section-title">Projects</div>`;
    resumeState.projects.forEach(proj => {
      mainHtml += `<div class="rv-entry">
        <span class="rv-entry-title">${escHtml(proj.name)}</span>
        ${proj.technologies ? `<div class="rv-entry-sub">${escHtml(proj.technologies)}</div>` : ''}
        ${proj.description ? `<div class="rv-entry-desc">${escHtml(proj.description)}</div>` : ''}
      </div>`;
    });
  }

  preview.innerHTML = `<div class="cv-sidebar">${sidebarHtml}</div><div class="cv-main">${mainHtml}</div>`;
}

/* ═══════════════════════════════════════════════════════════
   COMPLETION PERCENTAGE
═══════════════════════════════════════════════════════════ */
function updateCompletion() {
  let total = 0, filled = 0;
  const checks = [
    resumeState.personal.fullName,
    resumeState.personal.email,
    resumeState.personal.jobTitle,
    resumeState.personal.phone,
    resumeState.personal.location,
    resumeState.personal.summary,
    resumeState.education.length > 0,
    resumeState.experience.length > 0,
    resumeState.skills.technical
  ];
  checks.forEach(v => { total++; if (v) filled++; });
  const pct = Math.round((filled / total) * 100);
  el('completionBar').style.width = pct + '%';
  el('completionPct').textContent = pct + '%';
}

/* ═══════════════════════════════════════════════════════════
   LOCAL STORAGE
═══════════════════════════════════════════════════════════ */
function autoSave() {
  try {
    localStorage.setItem('resumeai_data', JSON.stringify(resumeState));
  } catch (e) { /* silent fail */ }
}

function saveResume() {
  autoSave();
  showToast('Resume saved to browser storage!', 'success');
}

function loadResume() {
  try {
    const saved = localStorage.getItem('resumeai_data');
    if (!saved) { showToast('No saved resume found', 'info'); return; }
    const data = JSON.parse(saved);
    restoreState(data);
    showToast('Resume loaded successfully!', 'success');
  } catch (e) {
    showToast('Failed to load resume data', 'error');
  }
}

function clearResume() {
  if (!confirm('Clear all resume data? This cannot be undone.')) return;
  localStorage.removeItem('resumeai_data');
  location.reload();
}

function restoreState(data) {
  // Personal
  if (data.personal) {
    Object.entries(data.personal).forEach(([k, v]) => {
      resumeState.personal[k] = v;
      const input = el(k);
      if (input) { input.value = v; input.dispatchEvent(new Event('input')); }
    });
  }
  // Skills
  if (data.skills) {
    resumeState.skills = data.skills;
    if (el('technicalSkills')) el('technicalSkills').value = data.skills.technical || '';
    if (el('softSkills')) el('softSkills').value = data.skills.soft || '';
  }
  // Collections
  if (data.education) data.education.forEach(e => createEducationEntry(e));
  if (data.experience) data.experience.forEach(e => createExperienceEntry(e));
  if (data.projects) data.projects.forEach(e => createProjectEntry(e));
  if (data.certifications) data.certifications.forEach(e => createCertificationEntry(e));
  if (data.languages) data.languages.forEach(e => createLanguageEntry(e));
  // Template
  if (data.activeTemplate) {
    resumeState.activeTemplate = data.activeTemplate;
    $$('.template-card').forEach(c => {
      c.classList.toggle('active', c.dataset.template === data.activeTemplate);
    });
  }
  updatePreview();
  updateCompletion();
}

/* ═══════════════════════════════════════════════════════════
   PDF DOWNLOAD
═══════════════════════════════════════════════════════════ */
function downloadPDF() {
  const element = document.getElementById("resumePreview");

  const name = resumeState?.personal?.fullName || "Resume";

  const opt = {
    margin: 0,
    filename: `${name.replace(/\s+/g, "_")}_Resume.pdf`,

    image: {
      type: "jpeg",
      quality: 1
    },

    html2canvas: {
      scale: 2,
      useCORS: true,
      scrollX: 0,
      scrollY: 0
    },

    jsPDF: {
      unit: "px",
      format: [794, 1123],   // 🔥 EXACT A4
      orientation: "portrait"
    }
  };

  html2pdf().set(opt).from(element).save();
}

/* ═══════════════════════════════════════════════════════════
   COPY RESUME TEXT
═══════════════════════════════════════════════════════════ */
function copyResumeText() {
  const text = el('resumePreview').innerText;
  navigator.clipboard.writeText(text).then(() => {
    showToast('Resume text copied to clipboard!', 'success');
  }).catch(() => {
    showToast('Could not copy to clipboard', 'error');
  });
}

/* ═══════════════════════════════════════════════════════════
   DARK MODE
═══════════════════════════════════════════════════════════ */
function initDarkMode() {
  const saved = localStorage.getItem('resumeai_theme');
  if (saved === 'dark') setTheme('dark');

  el('btnDarkMode').addEventListener('click', () => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('resumeai_theme', theme);
  el('btnDarkMode').innerHTML = theme === 'dark' ? '<i class="fa fa-sun"></i>' : '<i class="fa fa-moon"></i>';
}

/* ═══════════════════════════════════════════════════════════
   UTILITY
═══════════════════════════════════════════════════════════ */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ═══════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  initSidebarNav();
  initPersonalSection();
  initSkillsSection();
  initGlobalAIButtons();
  initTemplates();

  // Add buttons
  el('addEducation').addEventListener('click', () => createEducationEntry());
  el('addExperience').addEventListener('click', () => createExperienceEntry());
  el('addProject').addEventListener('click', () => createProjectEntry());
  el('addCertification').addEventListener('click', () => createCertificationEntry());
  el('addLanguage').addEventListener('click', () => createLanguageEntry());

  // Toolbar buttons
  el('btnSave').addEventListener('click', saveResume);
  el('btnLoad').addEventListener('click', loadResume);
  el('btnClear').addEventListener('click', clearResume);
  el('btnDownloadPDF').addEventListener('click', downloadPDF);
  el('btnPrint').addEventListener('click', () => window.print());
  el('btnCopyText').addEventListener('click', copyResumeText);

  // ATS & Keywords
  el('btnAnalyzeATS').addEventListener('click', runATSAnalysis);
  el('btnAnalyzeKeywords').addEventListener('click', runKeywordAnalysis);

  // Auto-load saved data
  const saved = localStorage.getItem('resumeai_data');
  if (saved) {
    try {
      restoreState(JSON.parse(saved));
      showToast('Your resume was restored from last session', 'info', 2500);
    } catch (e) { /* ignore corrupt data */ }
  }

  // Initial preview
  updatePreview();
  updateCompletion();
});