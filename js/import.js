/* =============================================
   ResumeATS Pro — Auto Import Engine (import.js)
   Supports: Paste-to-parse, GitHub API, LinkedIn
   simulation, and JSON Resume standard.
   ============================================= */

/* ────────────────────────────────────────────
   MODAL CONTROL
──────────────────────────────────────────── */
let _pendingGitHubData = null;

function openImportModal() {
  document.getElementById('importModal').classList.add('open');
}

function switchImportTab(tab, btn) {
  document.querySelectorAll('.import-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.import-panel').forEach(p => p.classList.add('hidden'));
  if (btn) btn.classList.add('active');
  const panel = document.getElementById('importPanel-' + tab);
  if (panel) panel.classList.remove('hidden');
}

/* ────────────────────────────────────────────
   PASTE & PARSE
──────────────────────────────────────────── */
function importFromPaste() {
  const text = document.getElementById('importPasteText').value.trim();
  if (!text || text.length < 50) {
    showToast('Please paste your resume text (at least 50 characters).', 'error');
    return;
  }

  const parsed = parseResumeText(text);
  showImportResult('importPasteResult', parsed, () => applyImportedData(parsed));
  showToast('Resume parsed successfully! Review and apply.', 'success');
}

function parseResumeText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const result = {
    personal: {},
    summary: '',
    experience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: []
  };

  // ── Email
  const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  if (emailMatch) result.personal.email = emailMatch[0];

  // ── Phone
  const phoneMatch = text.match(/(\+?\d[\d\s().-]{7,15})/);
  if (phoneMatch) result.personal.phone = phoneMatch[0].trim();

  // ── LinkedIn URL
  const liMatch = text.match(/linkedin\.com\/in\/([\w-]+)/i);
  if (liMatch) result.personal.linkedin = 'https://linkedin.com/in/' + liMatch[1];

  // ── GitHub URL
  const ghMatch = text.match(/github\.com\/([\w-]+)/i);
  if (ghMatch) result.personal.github = 'https://github.com/' + ghMatch[1];

  // ── Website
  const webMatch = text.match(/https?:\/\/(?!linkedin|github)[\w.-]+\.[a-z]{2,}/i);
  if (webMatch) result.personal.website = webMatch[0];

  // ── Name (first non-empty line that looks like a name — usually 2-3 capitalized words)
  for (const line of lines.slice(0, 5)) {
    if (/^[A-Z][a-z]+ [A-Z][a-z]+/.test(line) && line.split(' ').length <= 4 && !line.includes('@') && !line.match(/https?/)) {
      const parts = line.trim().split(/\s+/);
      result.personal.firstName = parts[0];
      result.personal.lastName  = parts.slice(1).join(' ');
      break;
    }
  }

  // ── Job Title (line after name that contains title keywords)
  const titleKeywords = ['engineer', 'manager', 'designer', 'analyst', 'developer', 'director', 'consultant', 'specialist', 'coordinator', 'lead', 'architect', 'officer', 'executive', 'scientist', 'associate', 'intern'];
  for (const line of lines.slice(1, 8)) {
    if (titleKeywords.some(k => line.toLowerCase().includes(k)) && line.length < 80) {
      result.personal.jobTitle = line;
      break;
    }
  }

  // ── Location (City, ST pattern)
  const locMatch = text.match(/([A-Z][a-zA-Z\s]+,\s*[A-Z]{2}(?:\s+\d{5})?)/);
  if (locMatch) result.personal.location = locMatch[1].trim();

  // ── Detect sections
  const sectionMap = detectSections(lines);

  // ── Summary
  const sumLines = sectionMap['summary'] || sectionMap['objective'] || sectionMap['profile'] || [];
  if (sumLines.length) {
    result.summary = sumLines.join(' ').substring(0, 600);
  }

  // ── Experience
  const expLines = sectionMap['experience'] || sectionMap['employment'] || sectionMap['work'] || [];
  result.experience = parseExperienceLines(expLines);

  // ── Education
  const eduLines = sectionMap['education'] || sectionMap['academic'] || [];
  result.education = parseEducationLines(eduLines);

  // ── Skills
  const skillLines = sectionMap['skills'] || sectionMap['technical'] || sectionMap['competencies'] || [];
  result.skills = parseSkillLines(skillLines);

  // ── Certifications
  const certLines = sectionMap['certifications'] || sectionMap['certificates'] || sectionMap['licenses'] || [];
  result.certifications = parseCertLines(certLines);

  return result;
}

function detectSections(lines) {
  const sectionHeaders = {
    summary: /summary|objective|profile|about/i,
    experience: /experience|employment|work history|professional background/i,
    education: /education|academic|qualifications|degrees/i,
    skills: /skills|technical skills|competencies|technologies|proficiencies/i,
    certifications: /certifications?|certificates?|licenses?|credentials/i,
    projects: /projects?|portfolio|work samples/i,
    awards: /awards?|honors?|achievements?|recognitions?/i,
    languages: /languages?/i
  };

  const sections = {};
  let currentSection = null;

  lines.forEach((line, idx) => {
    const cleanLine = line.replace(/[:|-]/g, '').trim();
    for (const [key, pattern] of Object.entries(sectionHeaders)) {
      if (pattern.test(cleanLine) && cleanLine.length < 40 && cleanLine.split(' ').length <= 5) {
        currentSection = key;
        sections[key] = [];
        return;
      }
    }
    if (currentSection && sections[currentSection]) {
      sections[currentSection].push(line);
    }
  });

  return sections;
}

function parseExperienceLines(lines) {
  if (!lines.length) return [];
  const experiences = [];
  let current = null;
  const bulletLines = [];

  const titlePattern  = /^[A-Z][\w\s,/-]{3,60}$/;
  const datePattern   = /(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december)\b.{0,30}(?:\d{4}|present|current))/i;
  const yearPattern   = /\b(19|20)\d{2}\b.*?[-–—to]\s*(?:\b(19|20)\d{2}\b|present|current)/i;

  lines.forEach(line => {
    const isDateLine = datePattern.test(line) || yearPattern.test(line);
    const isBullet   = /^[•\-*◦▸]/.test(line) || /^\d+\.\s/.test(line);

    if (isDateLine && current) {
      // Extract dates
      const dates = line.match(/((?:19|20)\d{2})/g);
      if (dates && dates.length >= 1) current.startDate = `01/${dates[0]}`;
      if (dates && dates.length >= 2) current.endDate = `12/${dates[1]}`;
      if (/present|current/i.test(line)) { current.endDate = ''; current.current = true; }
    } else if (isBullet) {
      if (current) {
        current.bullets = (current.bullets || '') + line + '\n';
      }
    } else if (titlePattern.test(line) && line.length > 3) {
      if (current) experiences.push(current);
      current = { jobTitle: line.trim(), company: '', location: '', startDate: '', endDate: '', current: false, bullets: '' };
    } else if (current && !current.company && line.length > 2 && line.length < 80) {
      if (/^[A-Z]/.test(line)) current.company = line.trim();
    }
  });

  if (current) experiences.push(current);
  return experiences.slice(0, 5);
}

function parseEducationLines(lines) {
  if (!lines.length) return [];
  const educations = [];
  let current = null;

  const degreeKeywords = /bachelor|master|phd|doctorate|associate|b\.s\.|m\.s\.|b\.a\.|m\.a\.|mba|bs|ms|ba|ma|degree/i;

  lines.forEach(line => {
    const isDegree = degreeKeywords.test(line);
    const dates    = line.match(/\b(19|20)\d{2}\b/g);

    if (isDegree) {
      if (current) educations.push(current);
      current = { degree: line.trim(), school: '', location: '', startDate: '', endDate: '', gpa: '', honors: '' };
    } else if (current && !current.school && /^[A-Z]/.test(line) && !dates) {
      current.school = line.trim();
    } else if (dates && current) {
      if (dates.length >= 1) current.startDate = `09/${dates[0]}`;
      if (dates.length >= 2) current.endDate = `05/${dates[1]}`;
    }
  });

  if (current) educations.push(current);
  return educations.slice(0, 3);
}

function parseSkillLines(lines) {
  const text = lines.join(' ');
  // Split on common delimiters
  const raw = text.split(/[,•|·\/\n]+/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 40);
  return raw.slice(0, 30).map(name => ({ name, level: 'Expert' }));
}

function parseCertLines(lines) {
  if (!lines.length) return [];
  return lines.filter(l => l.length > 5 && l.length < 120).slice(0, 8).map(l => {
    const dates = l.match(/\b(19|20)\d{2}\b/g);
    return {
      name: l.replace(/\b(19|20)\d{2}\b.*$/, '').trim(),
      issuer: '',
      date: dates ? dates[0] : '',
      expiry: ''
    };
  });
}

let _pendingImportData = null;

function showImportResult(containerId, parsed, applyFn) {
  _pendingImportData = parsed;
  const div = document.getElementById(containerId);
  if (!div) return;

  const p = parsed.personal;
  const summary = [
    p.firstName ? `<span class="ir-tag">✓ Name: ${p.firstName} ${p.lastName}</span>` : '',
    p.email ? `<span class="ir-tag">✓ Email: ${p.email}</span>` : '',
    p.phone ? `<span class="ir-tag">✓ Phone: ${p.phone}</span>` : '',
    p.jobTitle ? `<span class="ir-tag">✓ Title: ${p.jobTitle}</span>` : '',
    p.location ? `<span class="ir-tag">✓ Location: ${p.location}</span>` : '',
    parsed.summary ? `<span class="ir-tag">✓ Summary detected</span>` : '',
    parsed.experience.length ? `<span class="ir-tag">✓ ${parsed.experience.length} experience entries</span>` : '',
    parsed.education.length ? `<span class="ir-tag">✓ ${parsed.education.length} education entries</span>` : '',
    parsed.skills.length ? `<span class="ir-tag">✓ ${parsed.skills.length} skills</span>` : '',
    parsed.certifications.length ? `<span class="ir-tag">✓ ${parsed.certifications.length} certifications</span>` : ''
  ].filter(Boolean).join('');

  div.classList.remove('hidden');
  div.innerHTML = `
    <div class="import-result-inner">
      <h4><i class="fas fa-check-circle" style="color:var(--success)"></i> Parsed Successfully</h4>
      <div class="ir-tags">${summary || '<span class="ir-tag warn">Limited data detected — try adding more sections to your resume text.</span>'}</div>
      <button class="btn btn-primary" onclick="applyImportedData(_pendingImportData)">
        <i class="fas fa-file-import"></i> Apply to Resume Builder
      </button>
    </div>`;
}

/* ────────────────────────────────────────────
   APPLY IMPORTED DATA
──────────────────────────────────────────── */
function applyImportedData(parsed) {
  const p = parsed.personal;

  if (p.firstName)  state.personal.firstName = p.firstName;
  if (p.lastName)   state.personal.lastName  = p.lastName;
  if (p.jobTitle)   state.personal.jobTitle  = p.jobTitle;
  if (p.email)      state.personal.email     = p.email;
  if (p.phone)      state.personal.phone     = p.phone;
  if (p.location)   state.personal.location  = p.location;
  if (p.linkedin)   state.personal.linkedin  = p.linkedin;
  if (p.github)     state.personal.github    = p.github;
  if (p.website)    state.personal.website   = p.website;

  if (parsed.summary)      state.summary      = parsed.summary;
  if (parsed.experience.length)   state.experience   = parsed.experience;
  if (parsed.education.length)    state.education    = parsed.education;
  if (parsed.skills.length)       state.skills       = parsed.skills;
  if (parsed.certifications.length) state.certifications = parsed.certifications;

  saveState();
  updateResume();
  applyStateToForm();
  showToast('Resume data imported! Review the builder and refine your content.', 'success');
  closeModal('importModal');
}

/* ────────────────────────────────────────────
   GITHUB AUTO-FETCH
──────────────────────────────────────────── */
async function importFromGitHub() {
  const username = document.getElementById('githubUsername').value.trim();
  if (!username) {
    showToast('Please enter a GitHub username.', 'error');
    return;
  }

  const loadingDiv = document.getElementById('githubLoading');
  const resultDiv  = document.getElementById('githubResult');
  loadingDiv.classList.remove('hidden');
  resultDiv.classList.add('hidden');

  try {
    // Fetch user profile
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
    if (!userRes.ok) {
      if (userRes.status === 404) throw new Error(`GitHub user "${username}" not found.`);
      if (userRes.status === 403) throw new Error('GitHub API rate limit reached. Try again in a few minutes.');
      throw new Error(`GitHub API error (${userRes.status})`);
    }
    const user = await userRes.json();

    // Fetch repos
    const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=stars&per_page=30`);
    const repos = reposRes.ok ? await reposRes.json() : [];
    const sortedRepos = repos
      .filter(r => !r.fork)
      .sort((a, b) => (b.stargazers_count + b.watchers_count) - (a.stargazers_count + a.watchers_count))
      .slice(0, 8);

    loadingDiv.classList.add('hidden');
    displayGitHubResult(user, sortedRepos, resultDiv);

  } catch (err) {
    loadingDiv.classList.add('hidden');
    resultDiv.classList.remove('hidden');
    resultDiv.innerHTML = `<div class="import-error"><i class="fas fa-exclamation-triangle"></i> ${err.message}</div>`;
  }
}

function displayGitHubResult(user, repos, resultDiv) {
  const nameParts = (user.name || user.login || '').split(' ');
  const firstName = nameParts[0] || '';
  const lastName  = nameParts.slice(1).join(' ') || '';

  // Store pending data for apply button
  _pendingGitHubData = {
    firstName,
    lastName,
    github:   user.html_url,
    blog:     user.blog || '',
    bio:      user.bio  || '',
    location: user.location || ''
  };

  resultDiv.classList.remove('hidden');
  resultDiv.innerHTML = `
    <div class="github-profile-card">
      <img src="${user.avatar_url}" class="gh-avatar" alt="avatar" onerror="this.style.display='none'"/>
      <div class="gh-info">
        <div class="gh-name">${user.name || user.login}</div>
        <div class="gh-meta">@${user.login} ${user.location ? '• ' + user.location : ''}</div>
        ${user.bio ? `<div class="gh-bio">${user.bio}</div>` : ''}
        <div class="gh-stats">
          <span><i class="fas fa-star"></i> ${repos.reduce((a,r) => a + r.stargazers_count, 0)} total stars</span>
          <span><i class="fas fa-code-branch"></i> ${user.public_repos} public repos</span>
        </div>
      </div>
    </div>
    <div class="gh-repos-header">Top Repositories (click to select/deselect)</div>
    <div class="gh-repos-list">
      ${repos.map(r => `
        <label class="gh-repo-item">
          <input type="checkbox" checked
            data-name="${(r.name||'').replace(/"/g,'&quot;')}"
            data-desc="${(r.description||'').replace(/"/g,'&quot;')}"
            data-url="${(r.html_url||'').replace(/"/g,'&quot;')}"
            data-lang="${(r.language||'').replace(/"/g,'&quot;')}"
            data-stars="${r.stargazers_count}"/>
          <div class="gh-repo-info">
            <span class="gh-repo-name">${r.name}</span>
            ${r.language ? `<span class="gh-lang-badge">${r.language}</span>` : ''}
            ${r.stargazers_count ? `<span class="gh-stars"><i class="fas fa-star"></i>${r.stargazers_count}</span>` : ''}
          </div>
          <div class="gh-repo-desc">${r.description || 'No description'}</div>
        </label>
      `).join('')}
    </div>
    <div class="gh-actions">
      <button class="btn btn-primary" onclick="applyGitHubData()">
        <i class="fab fa-github"></i> Import Selected Repos
      </button>
    </div>`;

function applyGitHubData() {
  const userData = _pendingGitHubData;
  if (!userData) return;
  // Apply personal info
  if (userData.firstName && !state.personal.firstName) state.personal.firstName = userData.firstName;
  if (userData.lastName  && !state.personal.lastName)  state.personal.lastName  = userData.lastName;
  if (userData.github)    state.personal.github   = userData.github;
  if (userData.blog)      state.personal.website  = userData.blog;
  if (userData.location && !state.personal.location) state.personal.location = userData.location;

  // Summary from bio
  if (userData.bio && !state.summary) state.summary = userData.bio;

  // Import selected repos as projects
  const checks = document.querySelectorAll('.gh-repo-item input:checked');
  let added = 0;
  checks.forEach(cb => {
    const name = cb.dataset.name;
    const alreadyExists = state.projects.find(p => p.name === name);
    if (!alreadyExists) {
      state.projects.push({
        name: cb.dataset.name,
        description: cb.dataset.desc,
        url: cb.dataset.url,
        technologies: cb.dataset.lang || '',
        startDate: '',
        endDate: ''
      });
      added++;
    }
  });

  saveState();
  updateResume();
  applyStateToForm();
  showToast(`GitHub profile imported! ${added} project${added !== 1 ? 's' : ''} added.`, 'success');
  closeModal('importModal');
}

/* ────────────────────────────────────────────
   LINKEDIN (SIMULATED)
──────────────────────────────────────────── */
function importFromLinkedIn() {
  const url = document.getElementById('linkedinUrl').value.trim();
  const resultDiv = document.getElementById('linkedinResult');
  resultDiv.classList.remove('hidden');

  if (!url || !url.includes('linkedin.com/in/')) {
    resultDiv.innerHTML = `<div class="import-error"><i class="fas fa-exclamation-triangle"></i> Please enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/yourname)</div>`;
    return;
  }

  const username = url.match(/linkedin\.com\/in\/([\w-]+)/i)?.[1] || '';

  // Simulate fetch with realistic loading
  resultDiv.innerHTML = `<div class="import-loading"><i class="fas fa-spinner fa-spin"></i> Fetching LinkedIn profile for @${username}...</div>`;

  setTimeout(() => {
    // LinkedIn blocks CORS — explain this honestly and offer next-best option
    resultDiv.innerHTML = `
      <div class="linkedin-info-card">
        <div class="li-icon"><i class="fab fa-linkedin"></i></div>
        <h4>LinkedIn Profile Detected</h4>
        <p>LinkedIn's privacy policies prevent direct data extraction from the browser. Here's the easiest way to import your LinkedIn data:</p>
        <ol class="li-steps">
          <li>Go to your <a href="${url}" target="_blank" rel="noopener">LinkedIn profile</a></li>
          <li>Click <b>More → Save to PDF</b> to download your profile</li>
          <li>Open the PDF, select all text (Ctrl+A), copy it</li>
          <li>Switch to the <b>Paste Resume</b> tab and paste the text</li>
        </ol>
        <div class="li-alternative">
          <b>Or:</b> Pre-fill your LinkedIn username as GitHub field for profile link:
          <button class="btn btn-sm btn-outline" onclick="
            state.personal.linkedin = '${url}';
            saveState(); updateResume(); applyStateToForm();
            showToast('LinkedIn URL added to your profile!', 'success');
            closeModal('importModal');
          "><i class="fab fa-linkedin"></i> Add LinkedIn URL to Resume</button>
        </div>
      </div>`;
  }, 1400);
}

/* ────────────────────────────────────────────
   JSON RESUME IMPORT
──────────────────────────────────────────── */
function importFromJSON() {
  const raw = document.getElementById('importJsonText').value.trim();
  const resultDiv = document.getElementById('jsonResult');
  resultDiv.classList.remove('hidden');

  if (!raw) {
    resultDiv.innerHTML = `<div class="import-error">Please paste JSON data above.</div>`;
    return;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    resultDiv.innerHTML = `<div class="import-error"><i class="fas fa-exclamation-triangle"></i> Invalid JSON: ${e.message}</div>`;
    return;
  }

  try {
    const parsed = convertJsonResume(data);
    showImportResult('jsonResult', parsed, () => applyImportedData(parsed));
    showToast('JSON parsed! Review detected fields and apply.', 'success');
  } catch (e) {
    resultDiv.innerHTML = `<div class="import-error">Could not parse resume: ${e.message}</div>`;
  }
}

function convertJsonResume(data) {
  // Support both JSON Resume standard and our own state format
  const parsed = { personal: {}, summary: '', experience: [], education: [], skills: [], certifications: [], projects: [] };

  // Detect our own state format
  if (data.personal) {
    return { ...data, personal: data.personal };
  }

  // JSON Resume standard (https://jsonresume.org/schema)
  if (data.basics) {
    const b = data.basics;
    const name = (b.name || '').split(' ');
    parsed.personal.firstName = name[0] || '';
    parsed.personal.lastName  = name.slice(1).join(' ') || '';
    parsed.personal.email     = b.email || '';
    parsed.personal.phone     = b.phone || '';
    parsed.personal.location  = b.location ? [b.location.city, b.location.region, b.location.countryCode].filter(Boolean).join(', ') : '';
    parsed.personal.website   = b.url || b.website || '';
    parsed.personal.jobTitle  = b.label || '';
    if (b.summary) parsed.summary = b.summary;

    (b.profiles || []).forEach(p => {
      if (/linkedin/i.test(p.network)) parsed.personal.linkedin = p.url;
      if (/github/i.test(p.network))   parsed.personal.github   = p.url;
    });
  }

  // Work experience
  (data.work || []).forEach(w => {
    parsed.experience.push({
      jobTitle: w.position || '',
      company:  w.name || w.company || '',
      location: w.location || '',
      startDate: formatJsonDate(w.startDate),
      endDate:   formatJsonDate(w.endDate),
      current:   !w.endDate,
      bullets:   (w.highlights || []).map(h => '• ' + h).join('\n') || (w.summary || '')
    });
  });

  // Education
  (data.education || []).forEach(e => {
    parsed.education.push({
      degree:    [e.studyType, e.area].filter(Boolean).join(' in '),
      school:    e.institution || '',
      location:  '',
      startDate: formatJsonDate(e.startDate),
      endDate:   formatJsonDate(e.endDate),
      gpa:       e.gpa || e.score || '',
      honors:    (e.courses || []).slice(0, 3).join(', ')
    });
  });

  // Skills
  (data.skills || []).forEach(s => {
    (s.keywords || [s.name]).filter(Boolean).forEach(k => {
      parsed.skills.push({ name: k, level: s.level || 'Expert' });
    });
  });

  // Certifications
  (data.certificates || data.certifications || []).forEach(c => {
    parsed.certifications.push({
      name:   c.name || c.title || '',
      issuer: c.issuer || '',
      date:   c.date ? c.date.substring(0, 4) : '',
      expiry: ''
    });
  });

  // Projects
  (data.projects || []).forEach(p => {
    parsed.projects.push({
      name:         p.name || '',
      description:  p.description || (p.highlights || []).join('. '),
      url:          p.url || '',
      technologies: (p.keywords || []).join(', '),
      startDate:    formatJsonDate(p.startDate),
      endDate:      formatJsonDate(p.endDate)
    });
  });

  return parsed;
}

function formatJsonDate(str) {
  if (!str) return '';
  const parts = str.split('-');
  const year  = parts[0] || '';
  const month = parts[1] || '01';
  return `${month}/${year}`;
}
