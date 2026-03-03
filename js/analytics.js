/* =============================================
   ResumeATS Pro — Resume Analytics Engine
   Computes deep insights from resume state
   ============================================= */

/* ─────────────────────────────────────────────
   WORD BANKS
───────────────────────────────────────────── */
const ACTION_VERBS = [
  'accelerated','achieved','administered','analyzed','architected','automated',
  'awarded','built','championed','coached','collaborated','consolidated','contributed',
  'coordinated','created','cut','decreased','defined','delivered','demonstrated',
  'designed','developed','directed','drove','enhanced','established','exceeded',
  'executed','expanded','facilitated','founded','generated','grew','guided',
  'implemented','improved','increased','initiated','integrated','launched','led',
  'managed','mentored','modernized','negotiated','optimized','orchestrated',
  'owned','pioneered','presented','produced','reduced','released','resolved',
  'restructured','scaled','secured','shaped','shipped','simplified','solved',
  'spearheaded','streamlined','strengthened','supervised','trained','transformed',
  'unified','validated','won'
];

const CLICHE_LIST = [
  'team player','detail-oriented','hard worker','results-driven','go-getter',
  'synergy','leverage','passionate about','out-of-the-box','thought leader',
  'rock star','ninja','wizard','guru','dynamic','motivated individual',
  'excellent communication skills','strong work ethic','problem solver',
  'fast learner','self-starter','proactive','driven professional',
  'highly motivated','seasoned professional','multitasker'
];

/* ─────────────────────────────────────────────
   OPEN MODAL
───────────────────────────────────────────── */
function openAnalyticsModal() {
  const body = document.getElementById('analyticsBody');
  if (!body) return;
  body.innerHTML = '<div class="analytics-loading"><i class="fas fa-circle-notch fa-spin"></i> Analyzing resume…</div>';
  openModal('analyticsModal');

  // Small delay for perceived "calculation"
  setTimeout(() => {
    const data = computeAnalytics();
    body.innerHTML = renderAnalyticsHTML(data);
    animateBars();
    animateRing(data.score);
  }, 420);
}

/* ─────────────────────────────────────────────
   COMPUTE ANALYTICS
───────────────────────────────────────────── */
function computeAnalytics() {
  // ── Content Completeness (40 pts) ──
  const sectionWeights = {
    personal    : 10,
    summary     : 8,
    experience  : 10,
    education   : 6,
    skills      : 6
  };
  let completenessScore = 0;
  const completenessDetail = {};

  // Personal — 5 fields
  const personalFields = ['firstName','lastName','email','phone','location'];
  const personalFilled = personalFields.filter(f => state.personal[f]?.trim()).length;
  const personalPct    = Math.round((personalFilled / personalFields.length) * 100);
  completenessScore += (personalFilled / personalFields.length) * sectionWeights.personal;
  completenessDetail.personal = personalPct;

  // Summary
  const summPct = state.summary?.trim().length > 30 ? 100 : (state.summary?.trim().length > 5 ? 50 : 0);
  completenessScore += (summPct / 100) * sectionWeights.summary;
  completenessDetail.summary = summPct;

  // Experience
  const expPct = state.experience.length >= 2 ? 100 : state.experience.length === 1 ? 60 : 0;
  completenessScore += (expPct / 100) * sectionWeights.experience;
  completenessDetail.experience = expPct;

  // Education
  const eduPct = state.education.length >= 1 ? 100 : 0;
  completenessScore += (eduPct / 100) * sectionWeights.education;
  completenessDetail.education = eduPct;

  // Skills
  const skillPct = state.skills.length >= 6 ? 100 : Math.round((state.skills.length / 6) * 100);
  completenessScore += (skillPct / 100) * sectionWeights.skills;
  completenessDetail.skills = skillPct;

  // ── Word Stats (20 pts) ──
  const allText = gatherAllText();
  const wordCount = countWords(allText);
  let wordScore = 0;
  if (wordCount >= 350 && wordCount <= 700) wordScore = 20;
  else if (wordCount >= 200) wordScore = 12;
  else if (wordCount >= 100) wordScore = 6;

  // ── Action Verbs (20 pts) ──
  const bulletLines  = gatherBulletLines();
  const bulletCount  = bulletLines.length;
  const verbBullets  = bulletLines.filter(line => startsWithActionVerb(line));
  const verbPct      = bulletCount > 0 ? Math.round((verbBullets.length / bulletCount) * 100) : 0;
  const verbScore    = Math.round((verbPct / 100) * 20);

  // ── Cliché Detection (20 pts) ──
  const fullTextLower = allText.toLowerCase();
  const foundCliches  = CLICHE_LIST.filter(c => fullTextLower.includes(c.toLowerCase()));
  const clicheScore   = Math.max(0, 20 - foundCliches.length * 4);

  // ── Total ──
  const totalScore = Math.round(completenessScore + wordScore + verbScore + clicheScore);
  const clampedScore = Math.min(100, Math.max(0, totalScore));

  // ── Readability ──
  const readability = computeReadability(allText);

  // ── Section word counts ──
  const sectionWordCounts = {
    Summary     : countWords(state.summary || ''),
    Experience  : countWords((state.experience || []).map(e => e.bullets || '').join(' ')),
    Skills      : (state.skills || []).length,
    Education   : countWords((state.education || []).map(e => (e.degree||'') + ' ' + (e.field||'')).join(' ')),
    Projects    : countWords((state.projects || []).map(p => p.description || '').join(' ')),
    Certs       : (state.certifications || []).length,
  };

  // ── Full section completeness bars (all 10 sections) ──
  const allSectionBars = [
    { label: 'Personal Info',    pct: personalPct,  count: `${personalFilled}/5 fields` },
    { label: 'Summary',         pct: summPct,      count: `${countWords(state.summary||'')} words` },
    { label: 'Experience',      pct: expPct,       count: `${state.experience.length} entr${state.experience.length !== 1 ? 'ies' : 'y'}` },
    { label: 'Education',       pct: eduPct,       count: `${state.education.length} entr${state.education.length !== 1 ? 'ies' : 'y'}` },
    { label: 'Skills',          pct: skillPct,     count: `${state.skills.length} skills` },
    { label: 'Projects',        pct: state.projects.length ? Math.min(100, state.projects.length * 33) : 0, count: `${state.projects.length} projects` },
    { label: 'Certifications',  pct: state.certifications.length ? 100 : 0, count: `${state.certifications.length} items` },
    { label: 'Languages',       pct: state.languages.length ? 100 : 0, count: `${state.languages.length} items` },
    { label: 'Awards',          pct: state.awards.length ? 100 : 0, count: `${state.awards.length} items` },
    { label: 'Volunteer',       pct: state.volunteer.length ? 100 : 0, count: `${state.volunteer.length} items` },
  ];

  return {
    score         : clampedScore,
    grade         : scoreToGrade(clampedScore),
    completenessScore : Math.round(completenessScore),
    wordScore,
    verbScore,
    clicheScore,
    wordCount,
    verbPct,
    verbBullets   : verbBullets.length,
    bulletCount,
    foundCliches,
    readability,
    sectionWordCounts,
    allSectionBars,
    completenessDetail
  };
}

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function gatherAllText() {
  const parts = [];
  const p = state.personal;
  ['firstName','lastName','jobTitle','email','location','linkedin','website'].forEach(f => { if (p[f]) parts.push(p[f]); });
  if (state.summary) parts.push(state.summary);
  (state.experience || []).forEach(e => { parts.push(e.title||'', e.company||'', e.bullets||''); });
  (state.education  || []).forEach(e => { parts.push(e.degree||'', e.field||'', e.school||''); });
  (state.skills     || []).forEach(s => parts.push(s.name||''));
  (state.projects   || []).forEach(p => parts.push(p.name||'', p.description||''));
  (state.certifications || []).forEach(c => parts.push(c.name||''));
  return parts.join(' ');
}

function gatherBulletLines() {
  const lines = [];
  (state.experience || []).forEach(exp => {
    const raw = exp.bullets || '';
    raw.split('\n').forEach(line => {
      const clean = line.replace(/^[•\-*▸►\s]+/, '').trim();
      if (clean.length > 5) lines.push(clean);
    });
  });
  return lines;
}

function startsWithActionVerb(line) {
  const firstWord = line.split(/\s+/)[0]?.toLowerCase() || '';
  return ACTION_VERBS.includes(firstWord);
}

function countWords(text) {
  return (text || '').trim().split(/\s+/).filter(w => w.length > 1).length;
}

function countSentences(text) {
  return (text || '').split(/[.!?]+/).filter(s => s.trim().length > 4).length || 1;
}

function computeReadability(text) {
  const words     = countWords(text);
  const sentences = countSentences(text);
  const syllables = estimateSyllables(text);
  if (words < 20) return { grade: 'N/A', fk: null, label: 'Not enough text', color: '#94a3b8' };
  const fk = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
  const grade = Math.round(Math.max(1, Math.min(20, fk)));
  let label, color;
  if (grade <= 8)       { label = 'Very Easy'; color = '#22c55e'; }
  else if (grade <= 11) { label = 'Easy'; color = '#84cc16'; }
  else if (grade <= 14) { label = 'Moderate'; color = '#f59e0b'; }
  else                  { label = 'Complex'; color = '#ef4444'; }
  return { grade, fk: fk.toFixed(1), label, color };
}

function estimateSyllables(text) {
  // Simple vowel-group estimation
  return (text.toLowerCase().match(/[aeiouy]{1,2}/g) || []).length;
}

function scoreToGrade(score) {
  if (score >= 90) return { letter: 'A+', color: '#22c55e', label: 'Excellent' };
  if (score >= 80) return { letter: 'A',  color: '#84cc16', label: 'Great' };
  if (score >= 70) return { letter: 'B',  color: '#f59e0b', label: 'Good' };
  if (score >= 60) return { letter: 'C',  color: '#f97316', label: 'Fair' };
  return              { letter: 'D',  color: '#ef4444', label: 'Needs Work' };
}

/* ─────────────────────────────────────────────
   RENDER HTML
───────────────────────────────────────────── */
function renderAnalyticsHTML(d) {
  const circum = 2 * Math.PI * 46; // r=46 → ~289
  const dash   = circum.toFixed(1);
  const offset = (circum - (d.score / 100) * circum).toFixed(1);

  const statCards = [
    { icon: 'fa-spell-check', label: 'Content',     value: `${d.completenessScore}/40`,  note: 'Section completeness', color: '#6366f1' },
    { icon: 'fa-align-left',  label: 'Word Count',  value: d.wordCount,                   note: wordCountLabel(d.wordCount), color: '#0ea5e9' },
    { icon: 'fa-bolt',        label: 'Action Verbs', value: `${d.verbPct}%`,              note: `${d.verbBullets}/${d.bulletCount} bullets`,  color: '#22c55e' },
    { icon: 'fa-ban',         label: 'Clichés Found', value: d.foundCliches.length,        note: d.foundCliches.length === 0 ? 'None — great job!' : 'Detected below', color: d.foundCliches.length === 0 ? '#22c55e' : '#f97316' },
  ];

  const ringColor = d.grade.color;

  return `
    <!-- Score Ring + Grade -->
    <div class="analytics-hero">
      <div class="analytics-ring-wrap">
        <svg viewBox="0 0 100 100" class="analytics-ring-svg">
          <circle cx="50" cy="50" r="46" fill="none" stroke="#e2e8f0" stroke-width="7"/>
          <circle cx="50" cy="50" r="46" fill="none"
            stroke="${ringColor}" stroke-width="7"
            stroke-dasharray="${dash}"
            stroke-dashoffset="${dash}"
            stroke-linecap="round"
            transform="rotate(-90 50 50)"
            id="analyticsRingCircle"
            data-target-offset="${offset}"/>
        </svg>
        <div class="analytics-ring-label">
          <span class="analytics-ring-score" id="analyticsScoreNum">0</span>
          <span class="analytics-ring-pct">/100</span>
        </div>
      </div>
      <div class="analytics-grade-block">
        <div class="analytics-grade-letter" style="color:${ringColor}">${d.grade.letter}</div>
        <div class="analytics-grade-label">${d.grade.label}</div>
        <div class="analytics-grade-sub">Resume Strength Score</div>
        <div class="analytics-score-breakdown">
          ${renderScoreBreakdown(d)}
        </div>
      </div>
    </div>

    <!-- 4 Stat Cards -->
    <div class="analytics-grid">
      ${statCards.map(c => `
        <div class="analytics-card">
          <div class="analytics-card-icon" style="color:${c.color}"><i class="fas ${c.icon}"></i></div>
          <div class="analytics-card-body">
            <div class="analytics-card-value">${c.value}</div>
            <div class="analytics-card-label">${c.label}</div>
            <div class="analytics-card-note">${c.note}</div>
          </div>
        </div>`).join('')}
    </div>

    <!-- Section Completeness -->
    <div class="analytics-section-title"><i class="fas fa-tasks"></i> Section Completeness</div>
    <div class="analytics-bars">
      ${d.allSectionBars.map(s => `
        <div class="analytics-bar-row">
          <div class="analytics-bar-label">${s.label}</div>
          <div class="analytics-bar-track">
            <div class="analytics-bar-fill" data-pct="${s.pct}" style="width:0%;background:${barColor(s.pct)}"></div>
          </div>
          <div class="analytics-bar-pct">${s.pct}%</div>
          <div class="analytics-bar-count">${s.count}</div>
        </div>`).join('')}
    </div>

    <!-- Readability -->
    <div class="analytics-section-title"><i class="fas fa-book-open"></i> Readability</div>
    <div class="analytics-readability-card">
      <div class="analytics-readability-main">
        Flesch-Kincaid Grade Level: 
        <strong style="color:${d.readability.color}">${d.readability.grade === 'N/A' ? 'N/A' : `Grade ${d.readability.grade}`}</strong>
        <span class="analytics-tag ${readabilityTagClass(d.readability.label)}">${d.readability.label}</span>
      </div>
      <div class="analytics-readability-note">
        ${d.readability.label === 'Complex' 
          ? 'Consider simplifying some sentences for better ATS parsing and recruiter readability.'
          : d.readability.label === 'N/A'
          ? 'Add more content to get a readability score.'
          : 'Readability level is appropriate for professional resumes.'}
      </div>
    </div>

    <!-- Action Verbs Analysis -->
    <div class="analytics-section-title"><i class="fas fa-bolt"></i> Action Verb Analysis</div>
    <div class="analytics-verb-section">
      ${d.bulletCount === 0
        ? '<div class="analytics-empty-note">No experience bullets found. Add bullets to your experience to analyze action verbs.</div>'
        : `<div class="analytics-verb-summary">
            <strong>${d.verbBullets}</strong> of <strong>${d.bulletCount}</strong> bullets start with strong action verbs
            <span class="analytics-tag ${verbTagClass(d.verbPct)}">${verbLabel(d.verbPct)}</span>
           </div>
           ${d.verbPct < 80 ? `<div class="analytics-verb-tip"><i class="fas fa-lightbulb"></i> 
             Try starting more bullets with: <span class="analytics-verb-examples">${getRandomVerbs(6).join(', ')}</span></div>` : ''}
           `}
    </div>

    <!-- Cliché Detector -->
    <div class="analytics-section-title"><i class="fas fa-ban"></i> Cliché Detector</div>
    <div class="analytics-cliche-section">
      ${d.foundCliches.length === 0
        ? '<div class="analytics-good-note"><i class="fas fa-check-circle"></i> No clichés detected. Your language feels fresh and specific!</div>'
        : `<div class="analytics-cliche-warning">Found <strong>${d.foundCliches.length}</strong> overused phrase${d.foundCliches.length > 1 ? 's' : ''} — consider replacing with concrete achievements:</div>
           <div class="analytics-cliche-list">${d.foundCliches.map(c => `<span class="analytics-tag analytics-tag-bad">${c}</span>`).join('')}</div>
           <div class="analytics-verb-tip"><i class="fas fa-lightbulb"></i> Replace vague phrases with specific, quantified impact statements.</div>`}
    </div>

    <!-- Word Count Breakdown -->
    <div class="analytics-section-title"><i class="fas fa-align-left"></i> Word Count by Section</div>
    <div class="analytics-word-grid">
      ${Object.entries(d.sectionWordCounts).map(([k,v]) => `
        <div class="analytics-word-item">
          <div class="analytics-word-val">${v}</div>
          <div class="analytics-word-key">${k}</div>
        </div>`).join('')}
    </div>
  `;
}

/* ─────────────────────────────────────────────
   RENDER HELPERS
───────────────────────────────────────────── */
function renderScoreBreakdown(d) {
  const parts = [
    { label: 'Content', pts: d.completenessScore, max: 40 },
    { label: 'Volume',  pts: d.wordScore,          max: 20 },
    { label: 'Verbs',   pts: d.verbScore,           max: 20 },
    { label: 'Language',pts: d.clicheScore,         max: 20 },
  ];
  return parts.map(p => `
    <div class="analytics-breakdown-row">
      <span class="analytics-breakdown-label">${p.label}</span>
      <span class="analytics-breakdown-pts">${p.pts}/${p.max}</span>
    </div>`).join('');
}

function barColor(pct) {
  if (pct >= 80) return '#22c55e';
  if (pct >= 50) return '#f59e0b';
  return '#ef4444';
}

function wordCountLabel(n) {
  if (n < 100) return 'Too short';
  if (n < 250) return 'Below recommended';
  if (n <= 700) return 'Ideal range';
  return 'May be too long';
}

function readabilityTagClass(label) {
  if (label === 'Very Easy' || label === 'Easy') return 'analytics-tag-good';
  if (label === 'Moderate') return 'analytics-tag-warn';
  if (label === 'Complex') return 'analytics-tag-bad';
  return '';
}

function verbTagClass(pct) {
  if (pct >= 80) return 'analytics-tag-good';
  if (pct >= 50) return 'analytics-tag-warn';
  return 'analytics-tag-bad';
}

function verbLabel(pct) {
  if (pct >= 80) return 'Strong';
  if (pct >= 50) return 'Needs Work';
  return 'Weak';
}

function getRandomVerbs(n) {
  const shuffled = [...ACTION_VERBS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n).map(v => v.charAt(0).toUpperCase() + v.slice(1));
}

/* ─────────────────────────────────────────────
   ANIMATIONS
───────────────────────────────────────────── */
function animateRing(score) {
  const circle   = document.getElementById('analyticsRingCircle');
  const numEl    = document.getElementById('analyticsScoreNum');
  if (!circle || !numEl) return;

  const target   = parseFloat(circle.dataset.targetOffset);
  const circum   = parseFloat(circle.getAttribute('stroke-dasharray'));
  const duration = 1200;
  const start    = performance.now();

  function frame(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);

    circle.style.strokeDashoffset = (circum - eased * (circum - target)).toFixed(2);
    numEl.textContent = Math.round(eased * score);

    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function animateBars() {
  const bars = document.querySelectorAll('.analytics-bar-fill');
  bars.forEach((bar, i) => {
    const pct = parseInt(bar.dataset.pct);
    setTimeout(() => { bar.style.width = pct + '%'; }, i * 70);
  });
}
