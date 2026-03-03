/* =============================================
   ResumeATS Pro — Template Rendering (templates.js)
   ============================================= */

function renderResumePreview() {
  const paper = document.getElementById('resumePaper');
  if (!paper) return;
  const tpl = state.template || 'modern';
  const accent = state.accentColor || '#2563eb';
  const fontSize = state.fontSize || 'medium';

  // Remove old theme classes
  paper.className = 'resume-paper theme-' + tpl + ' resume-font-' + fontSize;
  paper.style.setProperty('--resume-accent', accent);

  // Render based on template
  const renderers = { modern: renderModern, professional: renderProfessional, minimal: renderMinimal, executive: renderExecutive, creative: renderCreative, classic: renderClassic, tech: renderTech, academic: renderAcademic };
  const renderer = renderers[tpl] || renderModern;
  paper.innerHTML = renderer();

  // Update ATS badge score on topbar 
  const score = computeQuickATSScore();
  const badge = document.getElementById('atsScoreBadge');
  if (badge) {
    badge.textContent = score;
    badge.className = 'ats-score-badge' + (score >= 80 ? '' : score >= 60 ? ' warn' : ' danger');
  }
}

// ======================== COMMON SECTIONS HTML ========================
function buildContactRow() {
  const p = state.personal;
  const items = [];
  if (p.email) items.push(`<span><i class="fas fa-envelope"></i>${esc(p.email)}</span>`);
  if (p.phone) items.push(`<span><i class="fas fa-phone"></i>${esc(p.phone)}</span>`);
  if (p.location) items.push(`<span><i class="fas fa-map-marker-alt"></i>${esc(p.location)}</span>`);
  if (p.linkedin) items.push(`<span><i class="fab fa-linkedin"></i>${formatUrl(p.linkedin)}</span>`);
  if (p.github) items.push(`<span><i class="fab fa-github"></i>${formatUrl(p.github)}</span>`);
  if (p.website) items.push(`<span><i class="fas fa-globe"></i>${formatUrl(p.website)}</span>`);
  return `<div class="resume-contact">${items.join('')}</div>`;
}

function formatUrl(url) {
  return esc(url.replace(/^https?:\/\//,'').replace(/^www\./,''));
}

function buildSummarySection() {
  if (!state.summary) return '';
  return `<div class="resume-section">
    <div class="resume-section-title">Professional Summary</div>
    <div class="resume-summary">${esc(state.summary)}</div>
  </div>`;
}

function buildExperienceSection() {
  if (!state.experience.length) return '';
  const entries = state.experience.map(exp => {
    const bullets = (exp.description || '').split('\n').map(l=>l.trim()).filter(l=>l);
    const bulletHtml = bullets.length ? `<ul class="resume-entry-bullets">${bullets.map(b=>`<li>${esc(b.replace(/^[•·\-*]\s*/,''))}</li>`).join('')}</ul>` : '';
    const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.current);
    const subtitle = [esc(exp.company), esc(exp.location)].filter(Boolean).join(' · ');
    return `<div class="resume-entry">
      <div class="resume-entry-header">
        <div class="resume-entry-title">${esc(exp.position) || 'Position'}</div>
        ${dateRange ? `<div class="resume-entry-date">${dateRange}</div>` : ''}
      </div>
      ${subtitle ? `<div class="resume-entry-subtitle">${subtitle}</div>` : ''}
      ${bulletHtml}
    </div>`;
  }).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Work Experience</div>
    ${entries}
  </div>`;
}

function buildEducationSection() {
  if (!state.education.length) return '';
  const entries = state.education.map(edu => {
    const degreeField = [esc(edu.degree), esc(edu.field)].filter(Boolean).join(' in ');
    const dateRange = formatDateRange(edu.startDate, edu.endDate, false);
    const extras = [];
    if (edu.gpa) extras.push('GPA: ' + esc(edu.gpa));
    if (edu.honors) extras.push(esc(edu.honors));
    if (edu.courses) extras.push('Relevant Courses: ' + esc(edu.courses));
    return `<div class="resume-entry">
      <div class="resume-entry-header">
        <div class="resume-entry-title">${degreeField || 'Degree'}</div>
        ${dateRange ? `<div class="resume-entry-date">${dateRange}</div>` : ''}
      </div>
      <div class="resume-entry-subtitle">${esc(edu.school) || 'University'}</div>
      ${extras.map(e=>`<div style="font-size:11.5px;color:#555;">${e}</div>`).join('')}
    </div>`;
  }).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Education</div>
    ${entries}
  </div>`;
}

function buildSkillsSection() {
  if (!state.skills.length) return '';
  const tags = state.skills.map(s=>`<span class="resume-skill-tag">${esc(s)}</span>`).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Skills</div>
    <div class="resume-skills-list">${tags}</div>
  </div>`;
}

function buildProjectsSection() {
  if (!state.projects.length) return '';
  const entries = state.projects.map(proj => {
    const bullets = (proj.description||'').split('\n').map(l=>l.trim()).filter(l=>l);
    const bulletHtml = bullets.length ? `<ul class="resume-entry-bullets">${bullets.map(b=>`<li>${esc(b.replace(/^[•·\-*]\s*/,''))}</li>`).join('')}</ul>` : '';
    const dateRange = formatDateRange(proj.startDate, proj.endDate, false);
    const subtitle = [esc(proj.role), esc(proj.tech)].filter(Boolean).join(' · ');
    return `<div class="resume-entry">
      <div class="resume-entry-header">
        <div class="resume-entry-title">${esc(proj.name)||'Project'}</div>
        ${dateRange ? `<div class="resume-entry-date">${dateRange}</div>` : ''}
      </div>
      ${subtitle ? `<div class="resume-entry-subtitle">${subtitle}</div>` : ''}
      ${proj.url ? `<div style="font-size:11px;color:#2563eb;margin-bottom:4px;">${esc(proj.url)}</div>` : ''}
      ${bulletHtml}
    </div>`;
  }).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Projects</div>
    ${entries}
  </div>`;
}

function buildCertificationsSection() {
  if (!state.certifications.length) return '';
  const entries = state.certifications.map(cert => `
    <div class="resume-entry">
      <div class="resume-entry-header">
        <div class="resume-entry-title">${esc(cert.name)||'Certification'}</div>
        ${cert.date ? `<div class="resume-entry-date">${formatDate(cert.date)}</div>` : ''}
      </div>
      <div class="resume-entry-subtitle">${esc(cert.issuer)||''}</div>
    </div>
  `).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Certifications</div>
    ${entries}
  </div>`;
}

function buildLanguagesSection() {
  if (!state.languages.length) return '';
  const items = state.languages.map(l=>`<span class="resume-skill-tag"><b>${esc(l.language)}</b> (${esc(l.proficiency)})</span>`).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Languages</div>
    <div class="resume-skills-list">${items}</div>
  </div>`;
}

function buildAwardsSection() {
  if (!state.awards.length) return '';
  const entries = state.awards.map(a => `
    <div class="resume-entry">
      <div class="resume-entry-header">
        <div class="resume-entry-title">${esc(a.title)||'Award'}</div>
        ${a.date ? `<div class="resume-entry-date">${formatDate(a.date)}</div>` : ''}
      </div>
      <div class="resume-entry-subtitle">${esc(a.issuer)||''}</div>
      ${a.description ? `<div style="font-size:12px;color:#555;margin-top:2px;">${esc(a.description)}</div>` : ''}
    </div>
  `).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Awards & Achievements</div>
    ${entries}
  </div>`;
}

function buildVolunteerSection() {
  if (!state.volunteer.length) return '';
  const entries = state.volunteer.map((v, i) => {
    const bullets = (v.description||'').split('\n').map(l=>l.trim()).filter(l=>l);
    const bulletHtml = bullets.length ? `<ul class="resume-entry-bullets">${bullets.map(b=>`<li>${esc(b.replace(/^[•·\-*]\s*/,''))}</li>`).join('')}</ul>` : '';
    const dateRange = formatDateRange(v.startDate, v.endDate, false);
    return `<div class="resume-entry">
      <div class="resume-entry-header">
        <div class="resume-entry-title">${esc(v.role)||'Role'}</div>
        ${dateRange ? `<div class="resume-entry-date">${dateRange}</div>` : ''}
      </div>
      <div class="resume-entry-subtitle">${esc(v.org)||''}</div>
      ${bulletHtml}
    </div>`;
  }).join('');
  return `<div class="resume-section">
    <div class="resume-section-title">Volunteer Experience</div>
    ${entries}
  </div>`;
}

// ======================== TEMPLATE RENDERERS ========================

function renderModern() {
  const p = state.personal;
  const name = [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Your Name';
  return `
    <div class="resume-header">
      <div class="resume-name">${esc(name)}</div>
      ${p.jobTitle ? `<div class="resume-job-title">${esc(p.jobTitle)}</div>` : ''}
      ${buildContactRow()}
    </div>
    ${buildSummarySection()}
    ${buildExperienceSection()}
    ${buildEducationSection()}
    ${buildSkillsSection()}
    ${buildProjectsSection()}
    ${buildCertificationsSection()}
    ${buildAwardsSection()}
    ${buildLanguagesSection()}
    ${buildVolunteerSection()}
  `;
}

function renderProfessional() {
  const p = state.personal;
  const name = [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Your Name';
  return `
    <div class="resume-header">
      <div class="resume-name">${esc(name)}</div>
      ${p.jobTitle ? `<div class="resume-job-title">${esc(p.jobTitle)}</div>` : ''}
      ${buildContactRow()}
    </div>
    <div class="resume-body">
      ${buildSummarySection()}
      ${buildExperienceSection()}
      ${buildEducationSection()}
      ${buildSkillsSection()}
      ${buildProjectsSection()}
      ${buildCertificationsSection()}
      ${buildAwardsSection()}
      ${buildLanguagesSection()}
      ${buildVolunteerSection()}
    </div>
  `;
}

function renderMinimal() {
  const p = state.personal;
  const name = [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Your Name';
  return `
    <div class="resume-header">
      <div class="resume-name">${esc(name)}</div>
      ${p.jobTitle ? `<div class="resume-job-title">${esc(p.jobTitle)}</div>` : ''}
      ${buildContactRow()}
    </div>
    ${buildSummarySection()}
    ${buildExperienceSection()}
    ${buildEducationSection()}
    ${buildSkillsSection()}
    ${buildProjectsSection()}
    ${buildCertificationsSection()}
    ${buildAwardsSection()}
    ${buildLanguagesSection()}
    ${buildVolunteerSection()}
  `;
}

function renderExecutive() {
  const p = state.personal;
  const name = [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Your Name';
  return `
    <div class="resume-header">
      <div class="resume-name">${esc(name)}</div>
      ${p.jobTitle ? `<div class="resume-job-title">${esc(p.jobTitle)}</div>` : ''}
      ${buildContactRow()}
    </div>
    <div class="resume-body">
      ${buildSummarySection()}
      ${buildExperienceSection()}
      ${buildEducationSection()}
      ${buildSkillsSection()}
      ${buildProjectsSection()}
      ${buildCertificationsSection()}
      ${buildAwardsSection()}
      ${buildLanguagesSection()}
      ${buildVolunteerSection()}
    </div>
  `;
}

function renderCreative() {
  const p = state.personal;
  const name = [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Your Name';
  // Build sidebar contact info
  const contactItems = [];
  if (p.email) contactItems.push(`<span><i class="fas fa-envelope"></i>${esc(p.email)}</span>`);
  if (p.phone) contactItems.push(`<span><i class="fas fa-phone"></i>${esc(p.phone)}</span>`);
  if (p.location) contactItems.push(`<span><i class="fas fa-map-marker-alt"></i>${esc(p.location)}</span>`);
  if (p.linkedin) contactItems.push(`<span><i class="fab fa-linkedin"></i>${formatUrl(p.linkedin)}</span>`);
  if (p.github) contactItems.push(`<span><i class="fab fa-github"></i>${formatUrl(p.github)}</span>`);

  const sidebarSkills = state.skills.slice(0,10).map(s=>`<span class="sidebar-skill-tag">${esc(s)}</span>`).join('');

  const sidebar = `
    <div class="resume-sidebar">
      <div class="resume-avatar"><i class="fas fa-user"></i></div>
      <div class="resume-name">${esc(name)}</div>
      ${p.jobTitle ? `<div class="resume-job-title">${esc(p.jobTitle)}</div>` : ''}
      ${contactItems.length ? `<div class="sidebar-section-title" style="margin-top:16px">Contact</div><div class="sidebar-contact">${contactItems.join('')}</div>` : ''}
      ${state.skills.length ? `<div class="sidebar-section-title">Skills</div><div class="sidebar-skills">${sidebarSkills}</div>` : ''}
      ${state.languages.length ? `<div class="sidebar-section-title">Languages</div><div class="sidebar-skills">${state.languages.map(l=>`<span class="sidebar-skill-tag">${esc(l.language)}</span>`).join('')}</div>` : ''}
    </div>
  `;

  const main = `
    <div class="resume-main">
      ${buildSummarySection()}
      ${buildExperienceSection()}
      ${buildEducationSection()}
      ${buildProjectsSection()}
      ${buildCertificationsSection()}
      ${buildAwardsSection()}
      ${buildVolunteerSection()}
    </div>
  `;

  return sidebar + main;
}


// ======================== CLASSIC TEMPLATE ========================
function renderClassic() {
  const p = state.personal;
  return `
  <div class="resume-header" style="text-align:center;padding:14px 0 10px">
    <div class="resume-name">${esc(p.firstName||'')} ${esc(p.lastName||'')}</div>
    ${p.jobTitle ? `<div class="resume-title">${esc(p.jobTitle)}</div>` : ''}
    <div class="contact-row">${buildContactItemsInline()}</div>
  </div>
  <div class="resume-body" style="padding:0 24px 24px">
    ${buildSummarySection()}
    ${buildExperienceSection()}
    ${buildEducationSection()}
    ${buildSkillsSection()}
    ${buildProjectsSection()}
    ${buildCertificationsSection()}
    ${buildLanguagesSection()}
    ${buildAwardsSection()}
    ${buildVolunteerSection()}
  </div>`;
}

// ======================== TECH DARK TEMPLATE ========================
function renderTech() {
  const p = state.personal;
  return `
  <div class="resume-header" style="padding:18px 24px 12px;border-bottom:1px solid #30363d">
    <div class="resume-name">${esc(p.firstName||'')} ${esc(p.lastName||'')}</div>
    ${p.jobTitle ? `<div class="resume-title">${esc(p.jobTitle)}</div>` : ''}
    <div class="contact-row">${buildTechContactItems()}</div>
  </div>
  <div class="resume-body" style="padding:0 24px 24px">
    ${buildSummarySection()}
    ${buildExperienceSection()}
    ${buildProjectsSection()}
    ${buildSkillsSection()}
    ${buildEducationSection()}
    ${buildCertificationsSection()}
    ${buildLanguagesSection()}
    ${buildAwardsSection()}
    ${buildVolunteerSection()}
  </div>`;
}

// ======================== ACADEMIC TEMPLATE ========================
function renderAcademic() {
  const p = state.personal;
  return `
  <div class="resume-header" style="text-align:center;padding:14px 0 10px">
    <div class="resume-name">${esc(p.firstName||'')} ${esc(p.lastName||'')}</div>
    ${p.jobTitle ? `<div class="resume-title">${esc(p.jobTitle)}</div>` : ''}
    <div class="contact-row">${buildContactItemsInline()}</div>
  </div>
  <div class="resume-body" style="padding:0 24px 24px">
    ${buildEducationSection()}
    ${buildSummarySection()}
    ${buildExperienceSection()}
    ${buildProjectsSection()}
    ${buildSkillsSection()}
    ${buildCertificationsSection()}
    ${buildAwardsSection()}
    ${buildPublications()}
    ${buildLanguagesSection()}
    ${buildVolunteerSection()}
  </div>`;
}

// Helper: inline contact items for Classic/Academic
function buildContactItemsInline() {
  const p = state.personal;
  const items = [];
  if (p.email) items.push(`<span><i class="fas fa-envelope"></i> ${esc(p.email)}</span>`);
  if (p.phone) items.push(`<span><i class="fas fa-phone"></i> ${esc(p.phone)}</span>`);
  if (p.location) items.push(`<span><i class="fas fa-map-marker-alt"></i> ${esc(p.location)}</span>`);
  if (p.linkedin) items.push(`<span><i class="fab fa-linkedin"></i> ${formatUrl(p.linkedin)}</span>`);
  if (p.github) items.push(`<span><i class="fab fa-github"></i> ${formatUrl(p.github)}</span>`);
  if (p.website) items.push(`<span><i class="fas fa-globe"></i> ${formatUrl(p.website)}</span>`);
  return items.join(' | ');
}

// Helper: tech-theme contact items
function buildTechContactItems() {
  const p = state.personal;
  const items = [];
  if (p.email) items.push(`<span class="contact-item"><i class="fas fa-envelope"></i> ${esc(p.email)}</span>`);
  if (p.phone) items.push(`<span class="contact-item"><i class="fas fa-phone"></i> ${esc(p.phone)}</span>`);
  if (p.location) items.push(`<span class="contact-item"><i class="fas fa-map-marker-alt"></i> ${esc(p.location)}</span>`);
  if (p.linkedin) items.push(`<span class="contact-item"><i class="fab fa-linkedin"></i> ${formatUrl(p.linkedin)}</span>`);
  if (p.github) items.push(`<span class="contact-item"><i class="fab fa-github"></i> ${formatUrl(p.github)}</span>`);
  if (p.website) items.push(`<span class="contact-item"><i class="fas fa-globe"></i> ${formatUrl(p.website)}</span>`);
  return items.join('');
}

// Helper: publications section (Academic only)
function buildPublications() {
  if (!state.certifications || !state.certifications.length) return '';
  return '';
}

// ======================== QUICK ATS SCORE ========================
function computeQuickATSScore() {
  let score = 100;
  const p = state.personal;
  if (!p.email) score -= 20;
  if (!p.phone) score -= 10;
  if (!p.jobTitle) score -= 10;
  if (!state.summary || state.summary.length < 50) score -= 10;
  if (!state.experience.length) score -= 15;
  if (!state.education.length) score -= 10;
  if (state.skills.length < 5) score -= 15;
  if (state.skills.length === 0) score -= 10;
  return Math.max(0, score);
}
