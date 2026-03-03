/* =============================================
   ResumeATS Pro — Onboarding Wizard (onboarding.js)
   ============================================= */

let selectedTemplate = 'modern';
let selectedLevel = null;

// ======================== INIT WIZARD ========================
document.addEventListener('DOMContentLoaded', () => {
  // Only show onboarding if first visit and no existing state
  const hasState = localStorage.getItem('resumeState');
  const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
  const overlay = document.getElementById('wizardOverlay');

  if (hasState || hasSeenOnboarding) {
    if (overlay) overlay.style.display = 'none';
  } else {
    if (overlay) overlay.style.display = 'flex';
    initWizardTemplateSelection();
  }
});

// ======================== WIZARD NAVIGATION ========================
function wizardNext(step) {
  // Hide all steps
  [1,2,3].forEach(s => {
    const el = document.getElementById('wizStep' + s);
    if (el) el.classList.add('hidden');
  });

  // Update progress indicators
  document.querySelectorAll('.wizard-step-indicator').forEach((el, i) => {
    const stepNum = i + 1;
    el.classList.remove('active', 'done');
    if (stepNum < step) el.classList.add('done');
    else if (stepNum === step) el.classList.add('active');
  });

  document.querySelectorAll('.wizard-line').forEach((el, i) => {
    el.classList.toggle('done', i < step - 1);
  });

  // Show target step
  const target = document.getElementById('wizStep' + step);
  if (target) target.classList.remove('hidden');
}

// ======================== TEMPLATE SELECTION ========================
function initWizardTemplateSelection() {
  const templates = document.querySelectorAll('.wiz-tpl');
  templates.forEach(tpl => {
    tpl.addEventListener('click', () => {
      templates.forEach(t => t.classList.remove('selected'));
      tpl.classList.add('selected');
      selectedTemplate = tpl.dataset.tpl;
    });
  });
}

// ======================== LEVEL SELECTION ========================
function selectLevel(el) {
  document.querySelectorAll('.wiz-choice').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  selectedLevel = el.dataset.level;
}

// ======================== START BUILDER ========================
function startBuilder() {
  // Apply selected template
  if (selectedTemplate) {
    state.template = selectedTemplate;
    applyTemplate(selectedTemplate);
    document.querySelectorAll('.ts-option').forEach(el => {
      el.classList.toggle('active', el.dataset.tpl === selectedTemplate);
    });
    renderResumePreview();
  }

  // Optionally: pre-fill example data for certain levels
  if (selectedLevel && !localStorage.getItem('resumeState')) {
    prefillExampleData(selectedLevel);
  }

  // Hide wizard
  const overlay = document.getElementById('wizardOverlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.3s';
    setTimeout(() => { overlay.style.display = 'none'; }, 300);
  }

  // Mark as seen
  localStorage.setItem('hasSeenOnboarding', '1');
  saveState();
}

// ======================== PREFILL EXAMPLE DATA ========================
function prefillExampleData(level) {
  if (level === 'student') {
    prefillStudentData();
  } else if (level === 'mid' || level === 'junior') {
    prefillMidData();
  } else if (level === 'senior' || level === 'exec') {
    prefillSeniorData();
  }
  applyStateToForm();
  updateResume();
  renderResumePreview();
}

function prefillStudentData() {
  state.personal = {
    firstName: 'Alex', lastName: 'Chen',
    jobTitle: 'Software Engineer Intern',
    email: 'alex.chen@email.com', phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexchen',
    github: 'github.com/alexchen', website: ''
  };
  state.summary = 'Motivated Computer Science student with hands-on experience in full-stack development and machine learning. Passionate about building scalable, user-centric applications. Seeking a software engineering internship to apply academic knowledge to real-world problems.';
  state.education = [{
    id: Date.now(), degree:'Bachelor of Science', field:'Computer Science',
    school:'University of California, Berkeley', location:'Berkeley, CA',
    startDate:'2022-08', endDate:'2026-05', gpa:'3.8',
    honors:'Dean\'s List', courses:'Data Structures, Algorithms, Machine Learning, Web Development'
  }];
  state.skills = ['Python','JavaScript','React','Node.js','SQL','Git','HTML/CSS','Machine Learning'];
  state.experience = [{
    id: Date.now()-1, company:'TechStartup Inc.', position:'Software Engineering Intern',
    location:'San Francisco, CA', startDate:'2024-06', endDate:'2024-08', current: false,
    description:'• Built a REST API serving 10,000+ daily requests using Node.js and Express\n• Reduced frontend load time by 35% by implementing lazy loading and code splitting\n• Collaborated with design team to deliver 5 new product features on schedule'
  }];
  state.projects = [{
    id: Date.now()-2, name:'AI Study Assistant', role:'Full-Stack Developer',
    tech:'React, Python, OpenAI API, PostgreSQL', url:'github.com/alexchen/ai-study',
    startDate:'2024-02', endDate:'2024-05', description:'• Built an AI-powered study tool used by 500+ students\n• Integrated OpenAI API to generate personalized quizzes\n• Deployed on AWS with 99.9% uptime'
  }];
}

function prefillMidData() {
  state.personal = {
    firstName: 'Jordan', lastName: 'Rivera',
    jobTitle: 'Full-Stack Software Engineer',
    email: 'jordan.rivera@email.com', phone: '+1 (555) 876-5432',
    location: 'Austin, TX',
    linkedin: 'linkedin.com/in/jordanrivera', github: 'github.com/jordanrivera', website: ''
  };
  state.summary = 'Results-driven Full-Stack Software Engineer with 4+ years of experience building scalable web applications. Proven track record of delivering high-quality software on time. Proficient in React, Node.js, and AWS. Passionate about clean code and developer experience.';
  state.experience = [
    { id: Date.now()-1, company:'DataFlow Solutions', position:'Senior Software Engineer', location:'Austin, TX', startDate:'2023-03', endDate:'', current:true, description:'• Led development of a real-time analytics dashboard increasing user retention by 28%\n• Architected microservices migration reducing deployment time by 60%\n• Mentored 3 junior engineers, improving team velocity by 40%' },
    { id: Date.now()-2, company:'AppWorks Agency', position:'Software Engineer', location:'Denver, CO', startDate:'2021-01', endDate:'2023-02', current:false, description:'• Developed 12+ client-facing web applications using React and Node.js\n• Reduced average page load time by 45% through performance optimization\n• Integrated payment processing handling $2M+ in monthly transactions' }
  ];
  state.education = [{ id: Date.now()-3, degree:'Bachelor of Engineering', field:'Software Engineering', school:'University of Texas at Austin', location:'Austin, TX', startDate:'2017-08', endDate:'2021-05', gpa:'', honors:'', courses:'' }];
  state.skills = ['JavaScript','TypeScript','React','Node.js','Python','AWS','Docker','PostgreSQL','MongoDB','GraphQL','Redis','CI/CD','Agile','Scrum'];
}

function prefillSeniorData() {
  state.personal = {
    firstName: 'Morgan', lastName: 'Taylor',
    jobTitle: 'Principal Software Engineer',
    email: 'morgan.taylor@email.com', phone: '+1 (555) 321-7890',
    location: 'Seattle, WA',
    linkedin: 'linkedin.com/in/morgantaylor', github: 'github.com/morgantaylor', website: 'morgantaylor.dev'
  };
  state.summary = 'Seasoned Principal Software Engineer with 10+ years of experience designing and building high-scale distributed systems. Led engineering teams of 15+ across multiple product lines. Track record of delivering products used by millions. Deep expertise in cloud architecture, performance engineering, and developer leadership.';
  state.experience = [
    { id: Date.now()-1, company:'CloudScale Inc.', position:'Principal Software Engineer', location:'Seattle, WA', startDate:'2021-06', endDate:'', current:true, description:'• Architected distributed event processing system handling 50M+ events/day\n• Led team of 12 engineers delivering $8M ARR product on time and under budget\n• Reduced infrastructure costs by $1.2M annually through cloud optimization\n• Published 3 internal technical RFCs adopted company-wide' },
    { id: Date.now()-2, company:'Amazon Web Services', position:'Senior Software Engineer', location:'Seattle, WA', startDate:'2018-02', endDate:'2021-05', current:false, description:'• Core contributor to AWS Lambda team serving 300M+ monthly executions\n• Reduced cold start latency by 65% through novel JVM optimization techniques\n• Mentored 8 engineers; 4 promoted within 18 months' }
  ];
  state.education = [{ id: Date.now()-3, degree:'Master of Science', field:'Computer Science', school:'Carnegie Mellon University', location:'Pittsburgh, PA', startDate:'2012-08', endDate:'2014-05', gpa:'4.0', honors:'', courses:'' }];
  state.skills = ['System Design','Distributed Systems','AWS','Kubernetes','Go','Java','Python','PostgreSQL','Apache Kafka','Leadership','Technical Strategy','Performance Engineering','Cloud Architecture'];
}

// ======================== RESET ONBOARDING (for testing) ========================
function resetOnboarding() {
  localStorage.removeItem('hasSeenOnboarding');
  localStorage.removeItem('resumeState');
  window.location.reload();
}
