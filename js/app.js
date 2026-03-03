/* =============================================
   ResumeATS Pro — Core App Logic (app.js)
   ============================================= */

// ======================== STATE ========================
let state = {
  template: 'modern',
  accentColor: '#2563eb',
  fontSize: 'medium',
  resumeName: 'My Resume',
  personal: { firstName:'', lastName:'', jobTitle:'', email:'', phone:'', location:'', linkedin:'', github:'', website:'' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  awards: [],
  volunteer: [],
  activeSections: ['personal','summary','experience','education','skills','projects','certifications','languages','awards','volunteer']
};

let autosaveTimer = null;
let fontSizeIndex = 1;
const fontSizes = ['small','medium','large'];
const fontLabels = ['Small','Medium','Large'];
let currentZoom = 100;

// ======================== INIT ========================
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateResume();
  setupNameEditor();
  loadSkillCategory('tech', document.querySelector('.sc-tab'));
  updateQualityChecks();
  initNavbarScroll(); // for landing page
});

function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
  document.getElementById('hamburger')?.addEventListener('click', () => {
    document.getElementById('navLinks')?.classList.toggle('open');
  });
}

// ======================== SAVE / LOAD ========================
function saveState() {
  localStorage.setItem('resumeState', JSON.stringify(state));
  setAutosaveStatus('saved');
}

function loadState() {
  const saved = localStorage.getItem('resumeState');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
      applyStateToForm();
      applyTemplate(state.template);
      setAccentColorFromState();
      fontSizeIndex = fontSizes.indexOf(state.fontSize);
      if (fontSizeIndex < 0) fontSizeIndex = 1;
      document.getElementById('fontSizeDisplay').textContent = fontLabels[fontSizeIndex];
      document.getElementById('resumeName').value = state.resumeName || 'My Resume';
    } catch(e) { console.warn('State load failed', e); }
  }
}

function applyStateToForm() {
  // Personal
  const p = state.personal;
  setVal('firstName', p.firstName); setVal('lastName', p.lastName);
  setVal('jobTitle', p.jobTitle); setVal('email', p.email);
  setVal('phone', p.phone); setVal('location', p.location);
  setVal('linkedin', p.linkedin); setVal('github', p.github);
  setVal('website', p.website);
  // Summary
  const summaryEl = document.getElementById('summary');
  if (summaryEl) { summaryEl.value = state.summary || ''; countChars(summaryEl, 'summaryCounter', 400); }
  // Repeatable sections
  renderExperienceList();
  renderEducationList();
  renderSkillTags();
  renderProjectsList();
  renderCertificationsList();
  renderLanguagesList();
  renderAwardsList();
  renderVolunteerList();
  updatePersonalProgress();
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || '';
}

function triggerAutosave() {
  clearTimeout(autosaveTimer);
  setAutosaveStatus('saving');
  autosaveTimer = setTimeout(() => { saveState(); updateQualityChecks(); }, 800);
}

function setAutosaveStatus(status) {
  const el = document.getElementById('autosaveIndicator');
  if (!el) return;
  if (status === 'saving') {
    el.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Saving...</span>';
    el.className = 'autosave-indicator saving';
  } else {
    el.innerHTML = '<i class="fas fa-check-circle"></i> <span>Saved</span>';
    el.className = 'autosave-indicator';
  }
}

// ======================== FORM ↔ STATE SYNC ========================
function updateResume() {
  const p = state.personal;
  p.firstName = getVal('firstName'); p.lastName = getVal('lastName');
  p.jobTitle = getVal('jobTitle'); p.email = getVal('email');
  p.phone = getVal('phone'); p.location = getVal('location');
  p.linkedin = getVal('linkedin'); p.github = getVal('github');
  p.website = getVal('website');
  state.summary = getVal('summary');
  updatePersonalProgress();
  renderResumePreview();
  triggerAutosave();
}

function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function updatePersonalProgress() {
  const p = state.personal;
  const fields = [p.firstName, p.lastName, p.jobTitle, p.email, p.phone, p.location];
  const filled = fields.filter(f => f && f.length > 0).length;
  const pct = Math.round((filled / fields.length) * 100);
  const el = document.getElementById('personalProgress');
  if (el) el.textContent = pct + '%';
}

// ======================== SECTION NAVIGATION ========================
function switchSection(section) {
  document.querySelectorAll('.section-item').forEach(el => el.classList.toggle('active', el.dataset.section === section));
  document.querySelectorAll('.form-section').forEach(el => el.classList.toggle('active', el.id === 'form-' + section));
}

// ======================== TEMPLATE ========================
function switchTemplate(tpl) {
  state.template = tpl;
  document.querySelectorAll('.ts-option').forEach(el => el.classList.toggle('active', el.dataset.tpl === tpl));
  renderResumePreview();
  triggerAutosave();
}

function applyTemplate(tpl) {
  document.querySelectorAll('.ts-option').forEach(el => el.classList.toggle('active', el.dataset.tpl === tpl));
}

// ======================== ACCENT COLOR ========================
function setAccentColor(el) {
  document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  state.accentColor = el.dataset.color;
  renderResumePreview();
  triggerAutosave();
}

function setAccentColorFromState() {
  const swatches = document.querySelectorAll('.swatch');
  swatches.forEach(s => {
    s.classList.toggle('active', s.dataset.color === state.accentColor);
  });
}

// ======================== FONT SIZE ========================
function changeFontSize(dir) {
  fontSizeIndex = Math.max(0, Math.min(fontSizes.length - 1, fontSizeIndex + dir));
  state.fontSize = fontSizes[fontSizeIndex];
  document.getElementById('fontSizeDisplay').textContent = fontLabels[fontSizeIndex];
  renderResumePreview();
  triggerAutosave();
}

// ======================== ZOOM ========================
function zoomPreview(delta) {
  currentZoom = Math.max(50, Math.min(150, currentZoom + delta));
  document.getElementById('zoomLevel').textContent = currentZoom + '%';
  const paper = document.getElementById('resumePaper');
  if (paper) paper.style.transform = `scale(${currentZoom / 100})`;
}

// ======================== CHAR COUNTER ========================
function countChars(el, counterId, max) {
  const counter = document.getElementById(counterId);
  if (counter) counter.textContent = el.value.length + ' / ' + max;
}

// ======================== INSERT PHRASE ========================
function insertPhrase(field, text) {
  const el = document.getElementById(field);
  if (!el) return;
  const cur = el.value;
  el.value = cur + (cur.length > 0 && !cur.endsWith(' ') ? ' ' : '') + text;
  el.focus();
  updateResume();
}

// ======================== EXPERIENCE ========================
function addExperience() {
  state.experience.push({ id: Date.now(), company:'', position:'', location:'', startDate:'', endDate:'', current:false, description:'', collapsed: false });
  renderExperienceList();
  updateResume();
}

function renderExperienceList() {
  const list = document.getElementById('experienceList');
  if (!list) return;
  list.innerHTML = '';
  state.experience.forEach((exp, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header" onclick="toggleItem('exp-body-${exp.id}')">
        <div>
          <div class="resume-item-title">${exp.position || 'New Position'}</div>
          <div class="resume-item-subtitle">${exp.company || 'Company Name'}</div>
        </div>
        <div class="resume-item-controls">
          <button class="item-ctrl-btn" onclick="event.stopPropagation();moveItem('experience',${i},-1)" title="Move Up"><i class="fas fa-arrow-up"></i></button>
          <button class="item-ctrl-btn" onclick="event.stopPropagation();moveItem('experience',${i},1)" title="Move Down"><i class="fas fa-arrow-down"></i></button>
          <button class="item-ctrl-btn delete" onclick="event.stopPropagation();deleteItem('experience',${i})" title="Delete"><i class="fas fa-trash"></i></button>
          <i class="fas fa-chevron-${exp.collapsed?'down':'up'}" style="font-size:0.75rem;color:var(--text-muted);margin-left:4px"></i>
        </div>
      </div>
      <div class="resume-item-body${exp.collapsed?' collapsed':''}" id="exp-body-${exp.id}">
        <div class="form-grid two-col">
          <div class="form-group">
            <label>Job Title</label>
            <input type="text" class="form-input" value="${esc(exp.position)}" placeholder="Software Engineer"
              onchange="updateExpField(${i},'position',this.value)" oninput="updateExpField(${i},'position',this.value)" />
          </div>
          <div class="form-group">
            <label>Company</label>
            <input type="text" class="form-input" value="${esc(exp.company)}" placeholder="Google"
              onchange="updateExpField(${i},'company',this.value)" oninput="updateExpField(${i},'company',this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label>Location</label>
          <input type="text" class="form-input" value="${esc(exp.location)}" placeholder="San Francisco, CA"
            onchange="updateExpField(${i},'location',this.value)" oninput="updateExpField(${i},'location',this.value)" />
        </div>
        <div class="form-grid two-col">
          <div class="form-group">
            <label>Start Date</label>
            <input type="month" class="form-input" value="${exp.startDate||''}"
              onchange="updateExpField(${i},'startDate',this.value)" />
          </div>
          <div class="form-group">
            <label>End Date <label style="font-weight:400;display:inline-flex;align-items:center;gap:4px">
              <input type="checkbox" ${exp.current?'checked':''} onchange="updateExpField(${i},'current',this.checked)"> Present
            </label></label>
            <input type="month" class="form-input" value="${exp.endDate||''}" ${exp.current?'disabled':''}
              onchange="updateExpField(${i},'endDate',this.value)" id="endDate-${exp.id}" />
          </div>
        </div>
        <div class="form-group">
          <label>Description <span style="font-weight:400;color:var(--text-muted);font-size:0.75rem">(One bullet per line)</span></label>
          <textarea class="form-input" rows="5" placeholder="• Led development of X resulting in Y improvement&#10;• Collaborated with Z team to deliver..."
            onchange="updateExpField(${i},'description',this.value)" oninput="updateExpField(${i},'description',this.value)">${esc(exp.description)}</textarea>
        </div>
        <div class="bullet-suggestions">
          <div class="bs-label">Action Verb Starters:</div>
          <div class="bs-chips">
            ${['Led','Developed','Implemented','Reduced','Increased','Managed','Designed','Automated','Launched','Collaborated'].map(v=>`<span class="bs-chip" onclick="appendBullet(${i},'${v}')"><i></i>${v}</span>`).join('')}
          </div>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateExpField(i, field, value) {
  if (!state.experience[i]) return;
  state.experience[i][field] = value;
  if (field === 'current') {
    const endInput = document.getElementById('endDate-' + state.experience[i].id);
    if (endInput) endInput.disabled = value;
    if (value) state.experience[i].endDate = '';
  }
  renderResumePreview();
  triggerAutosave();
  // Update header without full re-render
  const headers = document.querySelectorAll(`#experienceList .resume-item`);
  if (headers[i]) {
    const titleEl = headers[i].querySelector('.resume-item-title');
    const subEl = headers[i].querySelector('.resume-item-subtitle');
    if (titleEl) titleEl.textContent = state.experience[i].position || 'New Position';
    if (subEl) subEl.textContent = state.experience[i].company || 'Company Name';
  }
}

function appendBullet(i, verb) {
  const body = document.querySelectorAll('#experienceList .resume-item-body')[i];
  if (!body) return;
  const ta = body.querySelector('textarea');
  if (!ta) return;
  const cur = ta.value;
  ta.value = cur + (cur.length > 0 && !cur.endsWith('\n') ? '\n' : '') + '• ' + verb + ' ';
  updateExpField(i, 'description', ta.value);
  ta.focus();
}

function toggleItem(bodyId) {
  const body = document.getElementById(bodyId);
  if (!body) return;
  body.classList.toggle('collapsed');
}

function moveItem(section, i, dir) {
  const arr = state[section];
  const newI = i + dir;
  if (newI < 0 || newI >= arr.length) return;
  [arr[i], arr[newI]] = [arr[newI], arr[i]];
  if (section === 'experience') renderExperienceList();
  else if (section === 'education') renderEducationList();
  else if (section === 'projects') renderProjectsList();
  renderResumePreview();
  triggerAutosave();
}

function deleteItem(section, i) {
  if (!confirm('Delete this item?')) return;
  state[section].splice(i, 1);
  if (section === 'experience') renderExperienceList();
  else if (section === 'education') renderEducationList();
  else if (section === 'projects') renderProjectsList();
  else if (section === 'certifications') renderCertificationsList();
  else if (section === 'languages') renderLanguagesList();
  else if (section === 'awards') renderAwardsList();
  else if (section === 'volunteer') renderVolunteerList();
  renderResumePreview();
  triggerAutosave();
}

// ======================== EDUCATION ========================
function addEducation() {
  state.education.push({ id: Date.now(), degree:'', school:'', field:'', location:'', startDate:'', endDate:'', gpa:'', honors:'', courses:'' });
  renderEducationList();
  updateResume();
}

function renderEducationList() {
  const list = document.getElementById('educationList');
  if (!list) return;
  list.innerHTML = '';
  state.education.forEach((edu, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header" onclick="toggleItem('edu-body-${edu.id}')">
        <div>
          <div class="resume-item-title">${edu.degree || 'Degree'}</div>
          <div class="resume-item-subtitle">${edu.school || 'University'}</div>
        </div>
        <div class="resume-item-controls">
          <button class="item-ctrl-btn delete" onclick="event.stopPropagation();deleteItem('education',${i})"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      <div class="resume-item-body" id="edu-body-${edu.id}">
        <div class="form-grid two-col">
          <div class="form-group">
            <label>Degree</label>
            <input type="text" class="form-input" value="${esc(edu.degree)}" placeholder="Bachelor of Science"
              oninput="updateEduField(${i},'degree',this.value)" />
          </div>
          <div class="form-group">
            <label>Field of Study</label>
            <input type="text" class="form-input" value="${esc(edu.field)}" placeholder="Computer Science"
              oninput="updateEduField(${i},'field',this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label>School / University</label>
          <input type="text" class="form-input" value="${esc(edu.school)}" placeholder="MIT"
            oninput="updateEduField(${i},'school',this.value)" />
        </div>
        <div class="form-grid two-col">
          <div class="form-group">
            <label>Start Date</label>
            <input type="month" class="form-input" value="${edu.startDate||''}" onchange="updateEduField(${i},'startDate',this.value)" />
          </div>
          <div class="form-group">
            <label>End Date (or Expected)</label>
            <input type="month" class="form-input" value="${edu.endDate||''}" onchange="updateEduField(${i},'endDate',this.value)" />
          </div>
        </div>
        <div class="form-grid two-col">
          <div class="form-group">
            <label>GPA (optional)</label>
            <input type="text" class="form-input" value="${esc(edu.gpa)}" placeholder="3.8 / 4.0"
              oninput="updateEduField(${i},'gpa',this.value)" />
          </div>
          <div class="form-group">
            <label>Honors / Awards</label>
            <input type="text" class="form-input" value="${esc(edu.honors)}" placeholder="Magna Cum Laude"
              oninput="updateEduField(${i},'honors',this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label>Relevant Coursework</label>
          <input type="text" class="form-input" value="${esc(edu.courses)}" placeholder="Data Structures, Algorithms, Machine Learning"
            oninput="updateEduField(${i},'courses',this.value)" />
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateEduField(i, field, value) {
  if (!state.education[i]) return;
  state.education[i][field] = value;
  renderResumePreview();
  triggerAutosave();
  const headers = document.querySelectorAll('#educationList .resume-item');
  if (headers[i]) {
    const t = headers[i].querySelector('.resume-item-title');
    const s = headers[i].querySelector('.resume-item-subtitle');
    if (t) t.textContent = state.education[i].degree || 'Degree';
    if (s) s.textContent = state.education[i].school || 'University';
  }
}

// ======================== SKILLS ========================
function handleSkillInput(e) {
  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(); }
}

function addSkill(skillName) {
  const input = document.getElementById('skillInput');
  const val = skillName || (input ? input.value.trim() : '');
  if (!val) return;
  const skills = val.split(',').map(s => s.trim()).filter(s => s);
  skills.forEach(s => { if (!state.skills.includes(s)) state.skills.push(s); });
  if (input && !skillName) input.value = '';
  renderSkillTags();
  renderResumePreview();
  triggerAutosave();
  // Mark suggestion as added
  if (skillName) {
    document.querySelectorAll('.sc-suggestion').forEach(el => {
      if (el.dataset.skill === skillName) el.classList.add('added');
    });
  }
}

function removeSkill(skill) {
  state.skills = state.skills.filter(s => s !== skill);
  renderSkillTags();
  renderResumePreview();
  triggerAutosave();
}

function renderSkillTags() {
  const container = document.getElementById('skillTags');
  if (!container) return;
  container.innerHTML = '';
  state.skills.forEach(skill => {
    const tag = document.createElement('div');
    tag.className = 'skill-tag';
    tag.innerHTML = `${esc(skill)} <button onclick="removeSkill('${esc(skill)}')" title="Remove"><i class="fas fa-times"></i></button>`;
    container.appendChild(tag);
  });
}

const skillCategories = {
  tech: ['JavaScript','Python','Java','React','Node.js','TypeScript','SQL','AWS','Docker','Kubernetes','Git','REST APIs','GraphQL','MongoDB','PostgreSQL','C++','Go','Rust','Angular','Vue.js'],
  soft: ['Leadership','Communication','Teamwork','Problem Solving','Critical Thinking','Adaptability','Time Management','Creativity','Emotional Intelligence','Conflict Resolution'],
  tools: ['Jira','Confluence','Figma','Slack','VS Code','IntelliJ','GitHub','Postman','Tableau','Power BI','Salesforce','HubSpot','Notion','Asana','Trello'],
  management: ['Project Management','Agile','Scrum','Kanban','Stakeholder Management','Budget Planning','Team Building','Strategic Planning','Risk Management','Product Roadmap']
};

function loadSkillCategory(cat, btn) {
  document.querySelectorAll('.sc-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const container = document.getElementById('scSuggestions');
  if (!container) return;
  container.innerHTML = '';
  (skillCategories[cat] || []).forEach(skill => {
    const span = document.createElement('span');
    span.className = 'sc-suggestion' + (state.skills.includes(skill) ? ' added' : '');
    span.dataset.skill = skill;
    span.textContent = skill;
    span.onclick = () => { if (!state.skills.includes(skill)) { addSkill(skill); span.classList.add('added'); } };
    container.appendChild(span);
  });
}

// ======================== PROJECTS ========================
function addProject() {
  state.projects.push({ id: Date.now(), name:'', role:'', tech:'', startDate:'', endDate:'', url:'', description:'' });
  renderProjectsList();
  updateResume();
}

function renderProjectsList() {
  const list = document.getElementById('projectsList');
  if (!list) return;
  list.innerHTML = '';
  state.projects.forEach((proj, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header" onclick="toggleItem('proj-body-${proj.id}')">
        <div>
          <div class="resume-item-title">${proj.name || 'Project Name'}</div>
          <div class="resume-item-subtitle">${proj.tech || 'Tech Stack'}</div>
        </div>
        <div class="resume-item-controls">
          <button class="item-ctrl-btn delete" onclick="event.stopPropagation();deleteItem('projects',${i})"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      <div class="resume-item-body" id="proj-body-${proj.id}">
        <div class="form-grid two-col">
          <div class="form-group">
            <label>Project Name</label>
            <input type="text" class="form-input" value="${esc(proj.name)}" placeholder="E-commerce Platform"
              oninput="updateProjField(${i},'name',this.value)" />
          </div>
          <div class="form-group">
            <label>Your Role</label>
            <input type="text" class="form-input" value="${esc(proj.role)}" placeholder="Lead Developer"
              oninput="updateProjField(${i},'role',this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label>Technologies Used</label>
          <input type="text" class="form-input" value="${esc(proj.tech)}" placeholder="React, Node.js, MongoDB"
            oninput="updateProjField(${i},'tech',this.value)" />
        </div>
        <div class="form-group">
          <label>Project URL / GitHub</label>
          <input type="url" class="form-input" value="${esc(proj.url)}" placeholder="github.com/user/project"
            oninput="updateProjField(${i},'url',this.value)" />
        </div>
        <div class="form-grid two-col">
          <div class="form-group">
            <label>Start Date</label>
            <input type="month" class="form-input" value="${proj.startDate||''}" onchange="updateProjField(${i},'startDate',this.value)" />
          </div>
          <div class="form-group">
            <label>End Date</label>
            <input type="month" class="form-input" value="${proj.endDate||''}" onchange="updateProjField(${i},'endDate',this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea class="form-input" rows="4" placeholder="• Built a full-stack application with 10,000+ users&#10;• Reduced load time by 60%"
            oninput="updateProjField(${i},'description',this.value)">${esc(proj.description)}</textarea>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateProjField(i, field, value) {
  if (!state.projects[i]) return;
  state.projects[i][field] = value;
  renderResumePreview();
  triggerAutosave();
}

// ======================== CERTIFICATIONS ========================
function addCertification() {
  state.certifications.push({ id: Date.now(), name:'', issuer:'', date:'', url:'' });
  renderCertificationsList();
  updateResume();
}

function renderCertificationsList() {
  const list = document.getElementById('certificationsList');
  if (!list) return;
  list.innerHTML = '';
  state.certifications.forEach((cert, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header" onclick="toggleItem('cert-body-${cert.id}')">
        <div><div class="resume-item-title">${cert.name || 'Certification Name'}</div>
        <div class="resume-item-subtitle">${cert.issuer || 'Issuer'}</div></div>
        <button class="item-ctrl-btn delete" onclick="event.stopPropagation();deleteItem('certifications',${i})"><i class="fas fa-trash"></i></button>
      </div>
      <div class="resume-item-body" id="cert-body-${cert.id}">
        <div class="form-grid two-col">
          <div class="form-group"><label>Certification Name</label>
            <input type="text" class="form-input" value="${esc(cert.name)}" placeholder="AWS Solutions Architect"
              oninput="updateCertField(${i},'name',this.value)" /></div>
          <div class="form-group"><label>Issuing Organization</label>
            <input type="text" class="form-input" value="${esc(cert.issuer)}" placeholder="Amazon Web Services"
              oninput="updateCertField(${i},'issuer',this.value)" /></div>
        </div>
        <div class="form-grid two-col">
          <div class="form-group"><label>Date Obtained</label>
            <input type="month" class="form-input" value="${cert.date||''}" onchange="updateCertField(${i},'date',this.value)" /></div>
          <div class="form-group"><label>Credential URL</label>
            <input type="url" class="form-input" value="${esc(cert.url)}" placeholder="credential.net/..."
              oninput="updateCertField(${i},'url',this.value)" /></div>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateCertField(i, field, value) {
  if (!state.certifications[i]) return;
  state.certifications[i][field] = value;
  renderResumePreview(); triggerAutosave();
}

// ======================== LANGUAGES ========================
function addLanguage() {
  state.languages.push({ id: Date.now(), language:'', proficiency:'Native' });
  renderLanguagesList();
  updateResume();
}

function renderLanguagesList() {
  const list = document.getElementById('languagesList');
  if (!list) return;
  list.innerHTML = '';
  state.languages.forEach((lang, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header">
        <div><div class="resume-item-title">${lang.language || 'Language'}</div>
        <div class="resume-item-subtitle">${lang.proficiency}</div></div>
        <button class="item-ctrl-btn delete" onclick="deleteItem('languages',${i})"><i class="fas fa-trash"></i></button>
      </div>
      <div class="resume-item-body">
        <div class="form-grid two-col">
          <div class="form-group"><label>Language</label>
            <input type="text" class="form-input" value="${esc(lang.language)}" placeholder="Spanish"
              oninput="updateLangField(${i},'language',this.value)" /></div>
          <div class="form-group"><label>Proficiency</label>
            <select class="form-input" onchange="updateLangField(${i},'proficiency',this.value)">
              ${['Native','Fluent','Advanced','Intermediate','Basic'].map(l=>`<option ${lang.proficiency===l?'selected':''}>${l}</option>`).join('')}
            </select></div>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateLangField(i, field, value) {
  if (!state.languages[i]) return;
  state.languages[i][field] = value;
  renderResumePreview(); triggerAutosave();
}

// ======================== AWARDS ========================
function addAward() {
  state.awards.push({ id: Date.now(), title:'', issuer:'', date:'', description:'' });
  renderAwardsList();
  updateResume();
}

function renderAwardsList() {
  const list = document.getElementById('awardsList');
  if (!list) return;
  list.innerHTML = '';
  state.awards.forEach((award, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header" onclick="toggleItem('award-body-${award.id}')">
        <div><div class="resume-item-title">${award.title||'Award Title'}</div>
        <div class="resume-item-subtitle">${award.issuer||'Issuer'}</div></div>
        <button class="item-ctrl-btn delete" onclick="event.stopPropagation();deleteItem('awards',${i})"><i class="fas fa-trash"></i></button>
      </div>
      <div class="resume-item-body" id="award-body-${award.id}">
        <div class="form-grid two-col">
          <div class="form-group"><label>Award / Achievement</label>
            <input type="text" class="form-input" value="${esc(award.title)}" placeholder="Employee of the Year"
              oninput="updateAwardField(${i},'title',this.value)" /></div>
          <div class="form-group"><label>Issued By</label>
            <input type="text" class="form-input" value="${esc(award.issuer)}" placeholder="Google"
              oninput="updateAwardField(${i},'issuer',this.value)" /></div>
        </div>
        <div class="form-group"><label>Date</label>
          <input type="month" class="form-input" value="${award.date||''}" onchange="updateAwardField(${i},'date',this.value)" /></div>
        <div class="form-group"><label>Description</label>
          <textarea class="form-input" rows="2" placeholder="Brief description..." oninput="updateAwardField(${i},'description',this.value)">${esc(award.description)}</textarea>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateAwardField(i, field, value) {
  if (!state.awards[i]) return;
  state.awards[i][field] = value;
  renderResumePreview(); triggerAutosave();
}

// ======================== VOLUNTEER ========================
function addVolunteer() {
  state.volunteer.push({ id: Date.now(), role:'', org:'', startDate:'', endDate:'', description:'' });
  renderVolunteerList();
  updateResume();
}

function renderVolunteerList() {
  const list = document.getElementById('volunteerList');
  if (!list) return;
  list.innerHTML = '';
  state.volunteer.forEach((vol, i) => {
    const div = document.createElement('div');
    div.className = 'resume-item';
    div.innerHTML = `
      <div class="resume-item-header" onclick="toggleItem('vol-body-${vol.id}')">
        <div><div class="resume-item-title">${vol.role||'Role'}</div>
        <div class="resume-item-subtitle">${vol.org||'Organization'}</div></div>
        <button class="item-ctrl-btn delete" onclick="event.stopPropagation();deleteItem('volunteer',${i})"><i class="fas fa-trash"></i></button>
      </div>
      <div class="resume-item-body" id="vol-body-${vol.id}">
        <div class="form-grid two-col">
          <div class="form-group"><label>Role</label>
            <input type="text" class="form-input" value="${esc(vol.role)}" placeholder="Volunteer Coordinator"
              oninput="updateVolField(${i},'role',this.value)" /></div>
          <div class="form-group"><label>Organization</label>
            <input type="text" class="form-input" value="${esc(vol.org)}" placeholder="Red Cross"
              oninput="updateVolField(${i},'org',this.value)" /></div>
        </div>
        <div class="form-grid two-col">
          <div class="form-group"><label>Start</label>
            <input type="month" class="form-input" value="${vol.startDate||''}" onchange="updateVolField(${i},'startDate',this.value)" /></div>
          <div class="form-group"><label>End</label>
            <input type="month" class="form-input" value="${vol.endDate||''}" onchange="updateVolField(${i},'endDate',this.value)" /></div>
        </div>
        <div class="form-group"><label>Description</label>
          <textarea class="form-input" rows="3" placeholder="Describe your impact..." oninput="updateVolField(${i},'description',this.value)">${esc(vol.description)}</textarea>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function updateVolField(i, field, value) {
  if (!state.volunteer[i]) return;
  state.volunteer[i][field] = value;
  renderResumePreview(); triggerAutosave();
}

// ======================== CUSTOM SECTIONS ========================
function openAddSection() { openModal('addSectionModal'); }
function addCustomSection(type) {
  closeModal('addSectionModal');
  alert('Custom section "' + type + '" will be added in the Pro version. For now, use the Volunteer or Awards sections as custom sections!');
}

// ======================== MODAL UTILITIES ========================
function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// ======================== PREVIEW TOGGLE ========================
function togglePreviewMode() {
  const right = document.getElementById('builderRight');
  const left = document.getElementById('builderLeft');
  const icon = document.getElementById('previewToggleIcon');
  const text = document.getElementById('previewToggleText');
  if (right && left) {
    if (right.style.display === 'none') {
      right.style.display = '';
      if (icon) icon.className = 'fas fa-eye';
      if (text) text.textContent = 'Preview';
    } else {
      if (left.style.display === 'none') { left.style.display = ''; if (icon) icon.className = 'fas fa-eye'; if (text) text.textContent = 'Preview'; }
      else { right.style.display = 'none'; if (icon) icon.className = 'fas fa-eye-slash'; if (text) text.textContent = 'Show Preview'; }
    }
  }
}

// ======================== NAME EDITOR ========================
function setupNameEditor() {
  const input = document.getElementById('resumeName');
  if (!input) return;
  input.addEventListener('change', () => {
    state.resumeName = input.value || 'My Resume';
    triggerAutosave();
  });
}

// ======================== QUALITY CHECKS ========================
function updateQualityChecks() {
  const list = document.getElementById('qualityChecksList');
  if (!list) return;
  const checks = [];
  const p = state.personal;
  if (p.email) checks.push({ type:'pass', msg:'Email address is present' });
  else checks.push({ type:'fail', msg:'Missing email address — required for ATS' });
  if (p.phone) checks.push({ type:'pass', msg:'Phone number is present' });
  else checks.push({ type:'warn', msg:'Phone number missing — recommended' });
  if (state.summary && state.summary.length > 50) checks.push({ type:'pass', msg:'Professional summary included' });
  else checks.push({ type:'warn', msg:'Add a professional summary (3–4 sentences)' });
  if (state.experience.length > 0) checks.push({ type:'pass', msg:`${state.experience.length} work experience entry(s) added` });
  else checks.push({ type:'warn', msg:'No work experience added yet' });
  if (state.skills.length >= 5) checks.push({ type:'pass', msg:`${state.skills.length} skills listed` });
  else if (state.skills.length > 0) checks.push({ type:'warn', msg:`Only ${state.skills.length} skills — add at least 5` });
  else checks.push({ type:'fail', msg:'No skills added — important for ATS keyword matching' });
  if (state.education.length > 0) checks.push({ type:'pass', msg:'Education section complete' });
  else checks.push({ type:'warn', msg:'Education section empty' });
  const totalBullets = state.experience.reduce((sum, e) => sum + (e.description ? e.description.split('\n').filter(l=>l.trim()).length : 0), 0);
  if (totalBullets >= 3) checks.push({ type:'pass', msg:`${totalBullets} achievement bullets — good detail` });
  else if (totalBullets > 0) checks.push({ type:'warn', msg:'Add more achievement bullets (aim for 3+ per role)' });
  list.innerHTML = checks.map(c => `
    <div class="qc-item ${c.type}">
      <i class="fas fa-${c.type==='pass'?'check-circle':c.type==='warn'?'exclamation-circle':'times-circle'}"></i>
      <span>${c.msg}</span>
    </div>
  `).join('');
}

// ======================== HELPERS ========================
function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return months[parseInt(m)-1] + ' ' + y;
}

function formatDateRange(start, end, current) {
  const s = formatDate(start);
  const e = current ? 'Present' : formatDate(end);
  if (!s && !e) return '';
  if (s && !e && !current) return s;
  return [s, e].filter(Boolean).join(' – ');
}
