/* =============================================
   ResumeATS Pro — Cover Letter Generator
   AI-powered, auto-populated from resume state
   ============================================= */

function openCoverLetterModal() {
  // Pre-fill job title from resume state
  const jt = document.getElementById('clJobTitle');
  if (jt && !jt.value && state.personal.jobTitle) jt.value = state.personal.jobTitle;
  openModal('coverLetterModal');
  previewCoverLetter(); // show stub immediately
}

/* ─────────────────────────────────────────────
   COVER LETTER TEMPLATES
───────────────────────────────────────────── */
const CL_TEMPLATES = {
  professional: {
    opening: [
      "I am writing to express my strong interest in the {jobTitle} position at {company}. With {years} of experience in {field}, I am confident that my background aligns well with your team's goals.",
      "Please accept this letter as my formal application for the {jobTitle} role at {company}. My {years} of professional experience in {field} have equipped me with the skills and perspective to make an immediate contribution.",
    ],
    body1: [
      "Throughout my career, I have demonstrated consistent success in {achievement}. My experience has given me a deep understanding of {context}, which I believe is central to the responsibilities of this role.",
      "My professional journey has been defined by a commitment to {achievement}. Working across {context}, I have developed the technical expertise and collaborative approach required to excel in fast-paced environments.",
    ],
    body2: [
      "{company}'s focus on {highlight} resonates strongly with my own professional values. I am particularly excited about the opportunity to contribute to {specific}, and I believe my background would add meaningful value from day one.",
      "What draws me to {company} is the opportunity to {highlight}. I am energized by organizations that prioritize {specific}, and I'm eager to bring my skills in {skills} to help advance those objectives.",
    ],
    closing: [
      "I would be delighted to discuss how my experience can contribute to {company}'s continued success. Thank you for your consideration, and I look forward to the opportunity to speak with you.",
      "I welcome the opportunity to further discuss how my background aligns with your needs. Thank you for taking the time to review my application.",
    ]
  },
  confident: {
    opening: [
      "I'll get straight to the point: I'm the {jobTitle} you've been looking for. With {years} in {field}, I've built a track record of {achievement} — and I'm ready to bring that impact to {company}.",
      "When I saw the {jobTitle} opening at {company}, I knew immediately that it was the right fit. My {years} delivering results in {field} have prepared me for exactly this kind of challenge.",
    ],
    body1: [
      "My career has been defined by results. At my most recent role, I {achievement}, which demonstrates my ability to operate at high levels under real-world conditions.",
      "I don't just do the work — I drive outcomes. My experience in {context} has sharpened my ability to identify high-impact opportunities, prioritize ruthlessly, and execute with precision.",
    ],
    body2: [
      "{company} is building something I want to be part of. The ambition to {highlight} is exactly the kind of challenge I thrive in. I bring not just skills in {skills}, but a mindset built for high performance.",
      "What excites me about {company} is the scale of the problem. I've spent my career solving {context}, and I see a direct line between that experience and the {specific} you're working on.",
    ],
    closing: [
      "I'd welcome a conversation to discuss specifics. I'm confident you'll find it worth 30 minutes.",
      "Let's talk. I'm ready to dive into the details and show you exactly how I can contribute from day one.",
    ]
  },
  enthusiastic: {
    opening: [
      "I was genuinely excited to discover the {jobTitle} opportunity at {company}! Your work in {specific} is something I've admired for some time, and I'd love to bring my {years} of experience in {field} to your team.",
      "Few job postings have caught my attention the way {company}'s {jobTitle} opening has. The combination of {specific} and the collaborative culture you've built is exactly the environment where I do my best work!",
    ],
    body1: [
      "Over the past {years}, I've had the joy of working on {context}, where I discovered my passion for {achievement}. These experiences shaped not just my skills, but my enthusiasm for meaningful, impactful work.",
      "What makes me tick professionally is {achievement} — and I've been fortunate to pursue that across {context}. The energy I bring to this kind of work has consistently translated into strong team outcomes.",
    ],
    body2: [
      "I've followed {company}'s journey in {specific} with great interest, and I believe the timing of this opportunity is perfect. My skills in {skills} would allow me to contribute meaningfully while also growing alongside your talented team.",
      "{company}'s culture of {highlight} is something I actively seek in my work. I thrive when collaboration, curiosity, and purpose are front and center — and from everything I've seen, your team embodies those values.",
    ],
    closing: [
      "Thank you so much for considering my application! I would be thrilled to chat further and explore how we can build something great together.",
      "I genuinely look forward to the chance to connect and learn more about the team. Thank you for your time — this opportunity means a lot to me!",
    ]
  },
  creative: {
    opening: [
      "Here's a fun fact: I've spent {years} helping teams navigate {context} — which is exactly the kind of experience that makes the {jobTitle} role at {company} feel tailor-made for me.",
      "The first time I saw {company}'s work on {specific}, I thought: 'I need to be part of this.' Fast forward to today, and here I am applying for {jobTitle} — with {years} of relevant experience and a lot of enthusiasm.",
    ],
    body1: [
      "My path through {field} hasn't always been linear, but every twist has added a new tool to my kit. The through-line? {achievement}. Whether I was {context}, I brought creativity, rigor, and genuine care for the outcome.",
      "I've built my career at the intersection of {context}. That rare combination allows me to {achievement} — something that's hard to learn, but easy to value once you see it in action.",
    ],
    body2: [
      "What I love about {company} is that you don't just talk about {highlight} — you actually do it. That kind of integrity in your mission is what draws me here, beyond just the role itself.",
      "I've been on teams that moved fast and broke things, and teams that were methodical and thorough. My favorite teams? The ones that do both well. From what I can tell, {company} is one of those teams.",
    ],
    closing: [
      "I'd love to tell you more about my work — and hear about what you're building next. Thanks for taking the time to read this far!",
      "The best way to know if we're a fit is to have a real conversation. I'm looking forward to that chance. Thank you for considering my application.",
    ]
  }
};

/* ─────────────────────────────────────────────
   BUILD LETTER TEXT
───────────────────────────────────────────── */
function buildCoverLetter(company, manager, jobTitle, highlights, tone, length) {
  const p      = state.personal;
  const name   = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Your Name';
  const years  = estimateExperienceYears();
  const field  = p.jobTitle || jobTitle || 'my field';

  // Pick skills string from top 3 skills
  const skillsStr = state.skills.slice(0, 4).map(s => s.name).join(', ') || 'relevant technologies';

  // Achievement from first experience entry
  const achievement = state.experience.length
    ? buildAchievement(state.experience[0])
    : 'delivering measurable results and driving team success';

  // Context from experience
  const context = state.experience.length
    ? `${state.experience[0].company || 'industry-leading organizations'}`
    : 'diverse organizations';

  // Specific interest from highlights field or fallback
  const specific = highlights || `building innovative solutions in ${field}`;

  const T = CL_TEMPLATES[tone] || CL_TEMPLATES.professional;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  const vars = { jobTitle, company, years: `${years}+ year${years !== 1 ? 's' : ''}`, field, achievement, context, specific, skills: skillsStr, highlight: specific };

  const opening = fillCLTemplate(pick(T.opening), vars);
  const b1      = fillCLTemplate(pick(T.body1),   vars);
  const b2      = fillCLTemplate(pick(T.body2),   vars);
  const closing = fillCLTemplate(pick(T.closing),  vars);

  const paragraphs = length === 'short'
    ? [opening, b1, closing]
    : length === 'long'
    ? [opening, b1, b2, closing, `I am especially excited about the prospect of joining ${company} because of the opportunity to ${specific}. I believe my background in ${skillsStr} positions me well to contribute from day one.`]
    : [opening, b1, b2, closing];

  return { name, jobTitle, company, manager, paragraphs };
}

function fillCLTemplate(tpl, vars) {
  return tpl.replace(/\{(\w+)\}/g, (_, key) => vars[key] || key);
}

function estimateExperienceYears() {
  if (!state.experience.length) return 0;
  let totalMonths = 0;
  state.experience.forEach(exp => {
    const start = parseDateToYear(exp.startDate);
    const end   = exp.current ? new Date().getFullYear() + new Date().getMonth() / 12 : parseDateToYear(exp.endDate);
    if (start && end) totalMonths += Math.max(0, (end - start) * 12);
  });
  return Math.round(totalMonths / 12);
}

function parseDateToYear(dateStr) {
  if (!dateStr) return null;
  // Handle MM/YYYY or YYYY formats
  const parts = dateStr.split('/');
  if (parts.length === 2) return parseInt(parts[1]) + parseInt(parts[0]) / 12;
  if (parts.length === 1) return parseInt(parts[0]);
  return null;
}

function buildAchievement(exp) {
  if (!exp) return 'delivering measurable results';
  const bullets = (exp.bullets || '').split('\n').filter(b => b.trim().length > 10);
  if (bullets.length) {
    // Extract a strong snippet
    const first = bullets[0].replace(/^[•\-*▸]\s*/, '').trim();
    return first.length > 80 ? first.substring(0, 80) + '...' : first;
  }
  return `leading impactful initiatives at ${exp.company || 'top organizations'}`;
}

/* ─────────────────────────────────────────────
   PREVIEW
───────────────────────────────────────────── */
function previewCoverLetter() {
  const company   = document.getElementById('clCompany')?.value.trim()     || '{{Company}}';
  const manager   = document.getElementById('clManager')?.value.trim()     || 'Hiring Team';
  const jobTitle  = document.getElementById('clJobTitle')?.value.trim()    || '{{Job Title}}';
  const highlights = document.getElementById('clJobHighlights')?.value.trim() || '';
  const tone      = document.getElementById('clTone')?.value               || 'professional';
  const length    = document.getElementById('clLength')?.value             || 'medium';

  const doc = document.getElementById('clPreviewDoc');
  if (!doc) return;

  if (!company.trim() && !jobTitle.trim()) {
    doc.innerHTML = '<div class="cl-placeholder"><i class="fas fa-envelope-open-text"></i><p>Fill in the details on the left — your cover letter will appear here instantly.</p></div>';
    return;
  }

  const letter = buildCoverLetter(company, manager, jobTitle, highlights, tone, length);
  const p = state.personal;
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const contactParts = [p.email, p.phone, p.location].filter(Boolean);

  doc.innerHTML = `
    <div class="cl-doc-header">
      <div class="cl-doc-name">${letter.name}</div>
      ${contactParts.length ? `<div class="cl-doc-contact">${contactParts.join(' | ')}</div>` : ''}
      ${p.linkedin ? `<div class="cl-doc-contact">${p.linkedin}</div>` : ''}
    </div>
    <div class="cl-doc-date">${dateStr}</div>
    <div class="cl-doc-company">
      ${manager !== 'Hiring Team' ? `${manager}<br>` : ''}
      ${company}<br>
    </div>
    <div class="cl-doc-salutation">Dear ${manager !== 'Hiring Team' ? manager : 'Hiring Team'},</div>
    <div class="cl-doc-body">
      ${letter.paragraphs.map(p => `<p>${p}</p>`).join('')}
    </div>
    <div class="cl-doc-closing">Sincerely,</div>
    <div class="cl-doc-signature">${letter.name}</div>
  `;
}

function generateCoverLetter() {
  previewCoverLetter();
  const company  = document.getElementById('clCompany')?.value.trim();
  const jobTitle = document.getElementById('clJobTitle')?.value.trim();
  if (!company || !jobTitle) {
    showToast('Please enter at least the Company Name and Job Title.', 'error');
    return;
  }
  showToast('Cover letter generated! Review and copy or export to PDF.', 'success');
}

/* ─────────────────────────────────────────────
   EXPORT
───────────────────────────────────────────── */
function copyCoverLetter() {
  const doc = document.getElementById('clPreviewDoc');
  if (!doc || doc.querySelector('.cl-placeholder')) {
    showToast('Please generate a cover letter first.', 'error'); return;
  }
  // Get plain text
  const text = doc.innerText;
  navigator.clipboard.writeText(text).then(() => showToast('Cover letter copied to clipboard!', 'success'));
}

function exportCoverLetterPDF() {
  const doc = document.getElementById('clPreviewDoc');
  if (!doc || doc.querySelector('.cl-placeholder')) {
    showToast('Please generate a cover letter first.', 'error'); return;
  }

  const p = state.personal;
  const company = document.getElementById('clCompany')?.value || 'Company';

  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Cover Letter</title>
  <link href="https://fonts.googleapis.com/css2?family=Georgia:wght@400;700&display=swap" rel="stylesheet"/>
  <style>
    body { font-family: Georgia, serif; font-size: 13px; line-height: 1.8; color: #1a1a1a; max-width: 750px; margin: 40px auto; padding: 0 40px; }
    .cl-doc-name { font-size: 16px; font-weight: 700; margin-bottom: 4px; }
    .cl-doc-contact { font-size: 12px; color: #555; }
    .cl-doc-date, .cl-doc-company, .cl-doc-salutation { margin: 14px 0 4px; }
    .cl-doc-body p { margin-bottom: 14px; text-align: justify; }
    .cl-doc-closing { margin-top: 24px; }
    .cl-doc-signature { margin-top: 36px; font-weight: 700; }
  </style></head><body>
  ${doc.innerHTML}
  </body></html>`);
  win.document.close();
  setTimeout(() => { win.focus(); win.print(); }, 500);
}
