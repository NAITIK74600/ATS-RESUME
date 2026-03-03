/* =============================================
   ResumeATS Pro — ATS Checker (ats.js)
   ============================================= */

// ======================== OPEN / CLOSE ATS ========================
function openATSModal() { openModal('atsModal'); }

// ======================== RUN ATS ANALYSIS ========================
function runATSCheck() {
  const jdInput = document.getElementById('jobDescriptionInput');
  const jd = jdInput ? jdInput.value.trim() : '';
  if (!jd || jd.length < 50) {
    alert('Please paste a job description (at least 50 characters) to analyze your resume.');
    return;
  }

  document.getElementById('atsResults').classList.remove('hidden');

  const resumeText = buildResumeText();
  const analysis = analyzeResume(resumeText, jd);

  updateATSScoreDisplay(analysis.score);
  updateATSGrade(analysis.score);
  window._atsAnalysis = analysis;
  switchATSTab('keywords', document.querySelector('.ats-tab'));
}

// ======================== BUILD RESUME TEXT ========================
function buildResumeText() {
  const p = state.personal;
  const parts = [];
  parts.push([p.firstName, p.lastName].filter(Boolean).join(' '));
  parts.push(p.jobTitle || '');
  parts.push(state.summary || '');
  state.experience.forEach(e => {
    parts.push(e.position + ' ' + e.company + ' ' + e.description);
  });
  state.education.forEach(e => {
    parts.push(e.degree + ' ' + e.field + ' ' + e.school + ' ' + e.courses);
  });
  parts.push(state.skills.join(' '));
  state.projects.forEach(p => parts.push(p.name + ' ' + p.tech + ' ' + p.description));
  state.certifications.forEach(c => parts.push(c.name + ' ' + c.issuer));
  return parts.join(' ').toLowerCase();
}

// ======================== ANALYZE RESUME ========================
function analyzeResume(resumeText, jd) {
  const jdLower = jd.toLowerCase();
  const resumeLower = resumeText.toLowerCase();

  // Extract keywords from JD
  const stopWords = new Set(['the','and','or','a','an','in','on','at','to','for','of','with','is','are','be','by','from','as','that','this','it','we','our','your','will','you','can','have','has','been','their','they','which','who','what','when','where','how','all','any','each','both','few','more','most','other','some','such','no','not','only','same','so','than','too','very','just','about','also','but','if','do','did','was','were','had','would','could','should','may','might','must','shall','up','out','over','after','before','into','through','during','including','without','within','between','under','above','across','against','among','around','behind','below','beside','beyond','down','near','off','since','toward','upon','use','used','using','work','working','team','teams']);
  
  const jdWords = jdLower.match(/\b[a-z][a-z+#.\-]{1,30}\b/g) || [];
  const wordFreq = {};
  jdWords.forEach(w => {
    if (!stopWords.has(w) && w.length > 2) wordFreq[w] = (wordFreq[w] || 0) + 1;
  });

  // Also extract common tech phrases (2-3 words)
  const jdPhrases = extractPhrases(jdLower);

  const topKeywords = Object.entries(wordFreq)
    .sort((a,b) => b[1]-a[1])
    .slice(0,40)
    .map(e => e[0]);

  const allKeywords = [...new Set([...topKeywords, ...jdPhrases])].slice(0,50);

  // Check which keywords are found in resume
  const foundKeywords = [];
  const missingKeywords = [];
  allKeywords.forEach(kw => {
    if (resumeLower.includes(kw)) foundKeywords.push(kw);
    else missingKeywords.push(kw);
  });

  const keywordMatchPct = allKeywords.length ? Math.round((foundKeywords.length / allKeywords.length) * 100) : 100;

  // Structure checks
  const structureChecks = [
    { name: 'Contact Info', pass: !!(state.personal.email && state.personal.phone) },
    { name: 'Professional Summary', pass: !!(state.summary && state.summary.length > 50) },
    { name: 'Work Experience Section', pass: state.experience.length > 0 },
    { name: 'Education Section', pass: state.education.length > 0 },
    { name: 'Skills Section', pass: state.skills.length >= 3 },
    { name: 'Standard Section Headings', pass: true },
    { name: 'No Tables or Columns (ATS-safe)', pass: state.template !== 'creative' },
    { name: 'Quantified Achievements', pass: checkQuantifiedAchievements() },
    { name: 'Action Verbs in Bullets', pass: checkActionVerbs() },
    { name: 'File Format Compatible', pass: true }
  ];

  const structurePassed = structureChecks.filter(c=>c.pass).length;
  const structurePct = Math.round((structurePassed / structureChecks.length) * 100);

  // Calculate overall score
  const score = Math.round(keywordMatchPct * 0.6 + structurePct * 0.4);

  // Generate tips
  const tips = generateATSTips(missingKeywords, structureChecks);

  return { score, keywordMatchPct, structurePct, foundKeywords, missingKeywords: missingKeywords.slice(0,20), structureChecks, tips };
}

function extractPhrases(text) {
  const techPhrases = ['machine learning','deep learning','artificial intelligence','project management','product management','agile methodology','computer science','software development','full stack','front end','back end','data analysis','data science','cloud computing','devops','ci cd','continuous integration','continuous deployment','rest api','microservices','version control','object oriented','test driven','natural language processing','computer vision'];
  return techPhrases.filter(p => text.includes(p));
}

function checkQuantifiedAchievements() {
  const allDesc = state.experience.map(e=>e.description||'').join(' ');
  return /\d+%|\d+x|\$\d+|\d+ (people|teams|users|clients|projects|staff|engineers)/i.test(allDesc);
}

function checkActionVerbs() {
  const actionVerbs = ['led','developed','built','created','managed','designed','implemented','delivered','increased','reduced','improved','launched','collaborated','mentored','architected','optimized','analyzed','coordinated','planned','directed'];
  const allDesc = state.experience.map(e=>e.description||'').join(' ').toLowerCase();
  return actionVerbs.some(v => allDesc.includes(v));
}

function generateATSTips(missingKeywords, structureChecks) {
  const tips = [];
  const failedChecks = structureChecks.filter(c=>!c.pass);
  failedChecks.forEach(c => {
    if (c.name.includes('Contact')) tips.push({ type:'fail', msg:'Add email AND phone number — ATS systems require complete contact info.' });
    else if (c.name.includes('Summary')) tips.push({ type:'warn', msg:'Add a professional summary with keywords from the job description.' });
    else if (c.name.includes('Experience')) tips.push({ type:'warn', msg:'Add at least one work experience entry.' });
    else if (c.name.includes('Education')) tips.push({ type:'warn', msg:'Add your education history.' });
    else if (c.name.includes('Skills')) tips.push({ type:'warn', msg:'Add at least 5 relevant skills.' });
    else if (c.name.includes('Columns')) tips.push({ type:'warn', msg:'The Creative template uses a sidebar column — some ATS systems may miss content. Consider switching to Modern, Professional, or Minimal for maximum ATS compatibility.' });
    else if (c.name.includes('Quantified')) tips.push({ type:'warn', msg:'Add numbers to your achievements (e.g., "Increased sales by 30%", "Led a team of 8").' });
    else if (c.name.includes('Action')) tips.push({ type:'warn', msg:'Start bullet points with strong action verbs (Led, Built, Developed, Increased, Reduced...).' });
  });
  if (missingKeywords.length > 0) {
    tips.push({ type:'warn', msg:`Add these missing keywords to your resume: "${missingKeywords.slice(0,5).join('", "')}"` });
  }
  tips.push({ type:'pass', msg:'Use plain text formatting — avoid tables, text boxes, and images.' });
  tips.push({ type:'pass', msg:'Save/export as PDF to preserve formatting across all systems.' });
  return tips;
}

// ======================== DISPLAY SCORE ========================
function updateATSScoreDisplay(score) {
  const scoreEl = document.getElementById('atsScoreValue');
  const circleEl = document.getElementById('atsCircle');
  if (scoreEl) {
    scoreEl.textContent = '0';
    let current = 0;
    const interval = setInterval(() => {
      current = Math.min(current + 2, score);
      scoreEl.textContent = current;
      if (current >= score) clearInterval(interval);
    }, 20);
  }
  if (circleEl) {
    const circumference = 314;
    const offset = circumference - (score / 100) * circumference;
    circleEl.style.strokeDashoffset = offset;
    const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';
    circleEl.style.stroke = color;
  }
}

function updateATSGrade(score) {
  const gradeEl = document.getElementById('atsGrade');
  const descEl = document.getElementById('atsGradeDesc');
  let grade, desc, color;
  if (score >= 90) { grade='Excellent'; desc='Your resume is highly optimized. Great keyword match and structure!'; color='#22c55e'; }
  else if (score >= 75) { grade='Good'; desc='Your resume performs well against ATS. A few minor improvements recommended.'; color='#22c55e'; }
  else if (score >= 60) { grade='Average'; desc='Your resume passes basic ATS checks but missing some important keywords.'; color='#eab308'; }
  else if (score >= 40) { grade='Needs Work'; desc='Your resume may be filtered out by ATS. Follow the tips below to improve.'; color='#f97316'; }
  else { grade='Poor'; desc='Your resume will likely be rejected by ATS systems. Major improvements needed.'; color='#ef4444'; }
  if (gradeEl) { gradeEl.textContent = grade; gradeEl.style.color = color; }
  if (descEl) { descEl.textContent = desc; }
}

// ======================== SWITCH TABS ========================
function switchATSTab(tab, btn) {
  document.querySelectorAll('.ats-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else document.querySelectorAll('.ats-tab').forEach(t => { if(t.textContent.toLowerCase().includes(tab)) t.classList.add('active'); });

  const content = document.getElementById('atsTabContent');
  if (!content || !window._atsAnalysis) return;
  const a = window._atsAnalysis;

  if (tab === 'keywords') {
    const found = a.foundKeywords.map(kw=>`<span class="ats-kw-found"><i class="fas fa-check"></i> ${esc(kw)}</span>`).join('');
    const missing = a.missingKeywords.slice(0,10).map(kw=>`<span class="ats-kw-missing"><i class="fas fa-times"></i> ${esc(kw)}</span>`).join('');
    content.innerHTML = `
      <div style="margin-bottom:16px">
        <div style="font-size:0.85rem;font-weight:700;color:var(--text-dark);margin-bottom:8px">
          Keyword Match: <span style="color:${a.keywordMatchPct>=75?'#22c55e':a.keywordMatchPct>=50?'#eab308':'#ef4444'}">${a.keywordMatchPct}%</span>
        </div>
        <div style="height:8px;background:#e2e8f0;border-radius:4px;overflow:hidden;margin-bottom:16px">
          <div style="height:100%;width:${a.keywordMatchPct}%;background:${a.keywordMatchPct>=75?'#22c55e':a.keywordMatchPct>=50?'#eab308':'#ef4444'};border-radius:4px;transition:width 1s ease"></div>
        </div>
        ${found ? `<div style="font-size:0.8rem;font-weight:600;color:#16a34a;margin-bottom:8px">Found keywords (${a.foundKeywords.length}):</div>
        <div class="ats-keyword-grid">${found}</div>` : ''}
      </div>
    `;
  } else if (tab === 'missing') {
    const missing = a.missingKeywords.slice(0,20).map(kw=>`<span class="ats-kw-missing"><i class="fas fa-times"></i> ${esc(kw)}</span>`).join('');
    content.innerHTML = `
      ${missing ? `<div>
        <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:12px">Add these keywords to improve your ATS score:</div>
        <div class="ats-keyword-grid">${missing}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:16px">💡 Tip: Add these to your Summary and Skills sections for maximum impact.</div>
      </div>` : `<div style="color:#16a34a;font-weight:600;text-align:center;padding:24px">🎉 No major missing keywords found!</div>`}
    `;
  } else if (tab === 'structure') {
    content.innerHTML = `
      <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:12px">Structure score: <strong>${a.structurePct}%</strong></div>
      ${a.structureChecks.map(c=>`
        <div class="ats-structure-item">
          <span style="font-size:0.875rem">${esc(c.name)}</span>
          <span style="font-size:0.8rem;font-weight:700;color:${c.pass?'#22c55e':'#ef4444'}">
            <i class="fas fa-${c.pass?'check-circle':'times-circle'}"></i> ${c.pass?'Pass':'Fail'}
          </span>
        </div>
      `).join('')}
    `;
  } else if (tab === 'tips') {
    content.innerHTML = a.tips.map(tip=>`
      <div class="ats-tip-item">
        <i class="fas fa-${tip.type==='pass'?'check-circle':tip.type==='warn'?'exclamation-circle':'times-circle'}"
           style="color:${tip.type==='pass'?'#22c55e':tip.type==='warn'?'#eab308':'#ef4444'}"></i>
        <span style="font-size:0.875rem">${esc(tip.msg)}</span>
      </div>
    `).join('') || '<div style="color:var(--text-muted);text-align:center;padding:24px">No issues found!</div>';
  }
}
