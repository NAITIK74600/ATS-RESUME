/* =============================================
   ResumeATS Pro — AI Content Generator (ai.js)
   No external API — all content generated from
   a built-in expert knowledge base.
   ============================================= */

/* ────────────────────────────────────────────
   MODAL CONTROL
──────────────────────────────────────────── */
function openAIModal() {
  document.getElementById('aiModal').classList.add('open');
}

function switchAITab(tab, btn) {
  document.querySelectorAll('.ai-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.ai-panel').forEach(p => p.classList.add('hidden'));
  if (btn) btn.classList.add('active');
  const panel = document.getElementById('aiPanel-' + tab);
  if (panel) panel.classList.remove('hidden');
}

/* ────────────────────────────────────────────
   KNOWLEDGE BASE
──────────────────────────────────────────── */
const AI_KNOWLEDGE = {
  summaries: {
    'software engineer': {
      enterprise: [
        "Results-driven Software Engineer with {years} of experience architecting and delivering scalable enterprise solutions. Expert in {skills}, with a proven track record of reducing system latency by 40% and driving code quality improvements across cross-functional teams. Passionate about clean architecture, test-driven development, and mentoring junior engineers.",
        "Versatile Software Engineer with {years} of hands-on experience building high-performance distributed systems. Adept at full-stack development using {skills}. Consistently delivers projects 20% ahead of schedule while maintaining 99.9% uptime across production systems. Strong advocate for DevOps culture and CI/CD best practices.",
        "Strategic Software Engineer with {years} of expertise delivering enterprise-grade applications. Skilled in {skills} and systems design, with a history of leading teams to ship products that serve millions of users. Combines deep technical knowledge with strong business acumen to align engineering efforts with organizational goals."
      ],
      startup: [
        "Entrepreneurial Software Engineer with {years} of experience thriving in fast-paced startup environments. Expert in {skills}, with a bias for action and a record of shipping MVPs in weeks rather than months. Comfortable wearing multiple hats — from backend architecture to DevOps to customer-facing API design.",
        "Innovative Software Engineer with {years} of startup experience, building products from 0 to 1 using {skills}. Known for turning vague requirements into elegant, scalable solutions quickly. Contributes across the stack and takes ownership of features end-to-end.",
      ],
      fresh: [
        "Motivated Computer Science graduate with hands-on experience in {skills} through academic projects and internships. Eager to contribute to a collaborative engineering team, with strong foundations in algorithms, data structures, and software design principles. Quick learner with a passion for building clean, maintainable code.",
      ]
    },
    'data scientist': {
      enterprise: [
        "Analytical Data Scientist with {years} of experience translating complex datasets into actionable business insights. Expert in {skills}, statistical modeling, and machine learning pipelines. Delivered models that increased revenue prediction accuracy by 35% and reduced operational costs by $2M annually.",
        "Senior Data Scientist with {years} of expertise building end-to-end ML pipelines and data products at scale. Proficient in {skills}, time-series forecasting, and natural language processing. Consistently bridges the gap between data analytics and business strategy.",
      ],
      startup: [
        "Versatile Data Scientist with {years} of experience in dynamic startup environments. Skilled in {skills}, A/B testing, and rapid experimentation. Owns the full data lifecycle — from ETL pipeline design to stakeholder dashboards.",
      ],
      fresh: [
        "Data Science graduate with strong academic background in machine learning, statistics, and data visualization using {skills}. Completed multiple end-to-end ML projects including predictive modeling and NLP tasks. Passionate about turning raw data into meaningful stories.",
      ]
    },
    'product manager': {
      enterprise: [
        "Strategic Product Manager with {years} of experience driving product vision and roadmap execution at enterprise scale. Skilled in {skills}, user research, and cross-functional leadership. Launched 12+ products that collectively grew ARR by over $15M.",
        "Customer-obsessed Product Manager with {years} of experience defining and delivering products for Fortune 500 clients. Expert in {skills}, agile methodologies, and stakeholder management. Reduced time-to-market by 30% through process optimization and data-driven prioritization.",
      ],
      startup: [
        "Resourceful Product Manager with {years} of startup experience taking products from concept to launch. Expert in {skills}, customer discovery, and lean product development. Known for building lightweight frameworks that scale with the business.",
      ],
      fresh: [
        "Aspiring Product Manager with a background in business analysis, UX research, and {skills}. Strong communicator and collaborator with experience facilitating sprint ceremonies and working with cross-functional teams through internships and academic programs.",
      ]
    },
    'ux designer': {
      enterprise: [
        "Human-centered UX Designer with {years} of experience creating intuitive, accessible digital experiences for global audiences. Expert in {skills}, design systems, and user research. Improved customer satisfaction scores by 28% through strategic UX redesigns.",
        "Senior UX Designer with {years} of expertise leading design initiatives from discovery to delivery. Proficient in {skills}, information architecture, and design sprints. Collaborates closely with product and engineering to ensure designs are both visionary and feasible.",
      ],
      startup: [
        "Creative UX Designer with {years} of startup experience owning the full design process from research to high-fidelity prototyping. Skilled in {skills} and rapid usability testing. Thrives in ambiguous environments and excels at building scalable design systems from scratch.",
      ],
      fresh: [
        "UX Design graduate proficient in {skills} with a portfolio of user research, wireframing, and interactive prototype projects. Passionate about designing inclusive experiences backed by data and empathy.",
      ]
    },
    'marketing manager': {
      enterprise: [
        "Performance Marketing Manager with {years} of experience scaling multi-channel campaigns that drive measurable ROI. Expert in {skills}, brand strategy, and data-driven marketing. Grew qualified pipeline by 45% in 12 months through targeted demand-generation initiatives.",
        "Strategic Marketing Manager with {years} of expertise managing $5M+ budgets across digital, content, and event channels. Skilled in {skills} and marketing automation. Aligned marketing initiatives with sales targets to consistently exceed quarterly revenue goals.",
      ],
      startup: [
        "Growth-focused Marketing Manager with {years} of startup experience owning the full marketing funnel. Expert in {skills}, content marketing, and community building. Bootstrapped brand presence from zero to 50K monthly visitors.",
      ],
      fresh: [
        "Marketing graduate with hands-on experience in {skills}, social media management, and content creation. Conducted market research and assisted in campaign strategy during internships, contributing to a 20% increase in engagement rates.",
      ]
    }
  },

  bullets: {
    'software engineer': {
      tech: [
        "Architected and shipped a microservices-based API system handling 50M+ daily requests with 99.99% uptime",
        "Reduced database query time by 65% through strategic indexing and query optimization techniques",
        "Led refactoring of legacy monolith into modular microservices, improving deployment frequency from monthly to daily",
        "Implemented automated CI/CD pipeline using GitHub Actions, reducing deployment time from 4 hours to 12 minutes",
        "Mentored 4 junior engineers through code reviews and pair programming sessions, improving team velocity by 25%",
        "Designed and built a real-time notification system using WebSockets serving 200K+ concurrent users",
        "Improved code coverage from 45% to 92% by introducing TDD practices and Jest testing framework",
        "Collaborated with product and design to deliver 3 major feature releases on schedule within a single quarter",
      ],
      finance: [
        "Built fraud detection algorithms that saved $3.2M in prevented losses in the first year of deployment",
        "Developed automated reconciliation tools reducing manual finance operations by 8 hours per week",
        "Implemented PCI-DSS compliant payment gateway integration processing $50M in monthly transactions",
      ],
      healthcare: [
        "Built HIPAA-compliant patient data pipeline processing 100K+ records daily with zero compliance violations",
        "Developed EHR integration module reducing manual data entry by 70% for clinical staff",
      ]
    },
    'data scientist': {
      tech: [
        "Built an ML-powered recommendation engine improving click-through rates by 32% and driving $1.8M incremental revenue",
        "Developed time-series forecasting model achieving 94% accuracy for 30-day demand prediction",
        "Designed and deployed NLP pipeline to classify 500K+ customer tickets, reducing support resolution time by 40%",
        "Led A/B testing framework that enabled 50+ concurrent experiments, accelerating product decisions by 3x",
        "Created customer segmentation model identifying 8 high-value cohorts, enabling personalized campaigns that lifted LTV by 22%",
        "Automated data quality monitoring pipeline catching 98% of anomalies before they impacted production reports",
        "Collaborated with engineering to productionize 6 ML models with real-time inference latency under 50ms",
      ],
      finance: [
        "Built credit risk model reducing default rates by 18% across a $500M loan portfolio",
        "Developed algorithmic trading signal with Sharpe ratio of 1.8, outperforming benchmark by 12% annually",
      ]
    },
    'product manager': {
      tech: [
        "Drove product vision and roadmap for a SaaS platform, growing ARR from $2M to $8M in 18 months",
        "Led cross-functional team of 12 engineers, designers, and marketers to deliver a redesigned checkout flow, reducing cart abandonment by 23%",
        "Defined and prioritized 6-month product roadmap using OKR framework aligned with company-wide strategic goals",
        "Launched 4 major product features on time and under budget, contributing to a Net Promoter Score improvement of +18 points",
        "Conducted 50+ customer discovery interviews to inform product direction and validate problem-solution fit",
        "Reduced time-to-market by 35% by introducing dual-track agile methodology and streamlining sprint ceremonies",
        "Built data instrumentation framework enabling real-time product analytics across 8 key user journeys",
      ],
      finance: [
        "Led digital transformation initiative for retail banking product, onboarding 200K+ new users within 90 days of launch",
        "Partnered with compliance and legal teams to ship PCI-DSS and GDPR-compliant features without delays",
      ]
    },
    'ux designer': {
      design: [
        "Redesigned core onboarding flow, reducing drop-off by 41% and increasing activation rate from 38% to 67%",
        "Led end-to-end UX research including 30+ user interviews, tree testing, and card sorting sessions to inform information architecture",
        "Built and maintained a design system of 200+ components, reducing design-to-development handoff time by 30%",
        "Conducted usability testing across 5 iterations, achieving SUS (System Usability Scale) score of 84",
        "Collaborated with product and engineering on 8 releases, ensuring 100% design spec adherence at launch",
        "Increased mobile conversion by 19% through data-driven redesign of the mobile purchase funnel",
        "Facilitated 12 design sprint workshops with stakeholders to rapidly prototype and validate concepts",
      ]
    },
    'marketing manager': {
      marketing: [
        "Scaled paid acquisition campaigns across Google and Meta, driving 3x ROAS on a $500K monthly budget",
        "Grew organic traffic from 10K to 120K monthly visitors in 18 months through a content-first SEO strategy",
        "Launched influencer marketing program generating 45M impressions and 120K new leads in Q3",
        "Built email nurture sequences achieving 38% open rate and 12% click-through rate (vs. 21% / 3% industry average)",
        "Led brand refresh initiative including new visual identity, messaging framework, and go-to-market strategy",
        "Produced quarterly webinar series attracting 2,000+ registrants and converting 18% to free trial users",
        "Partnered with sales to align on ICP targeting, resulting in 30% improvement in MQL-to-SQL conversion",
      ]
    }
  },

  skills: {
    'software engineer': {
      tech: ['JavaScript', 'TypeScript', 'Python', 'React', 'Node.js', 'REST APIs', 'GraphQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Git', 'Microservices', 'System Design', 'Agile / Scrum'],
      soft: ['Problem Solving', 'Code Review', 'Technical Leadership', 'Cross-functional Collaboration', 'Mentorship', 'Communication'],
      tools: ['GitHub Actions', 'Jenkins', 'Terraform', 'DataDog', 'Jira', 'VS Code', 'Postman', 'Figma'],
      all: ['JavaScript', 'TypeScript', 'Python', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'Microservices', 'CI/CD', 'System Design', 'Agile', 'Problem Solving', 'Mentorship', 'GitHub Actions', 'Kafka', 'Redis']
    },
    'data scientist': {
      tech: ['Python', 'R', 'SQL', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'scikit-learn', 'Pandas', 'NumPy', 'Feature Engineering', 'Statistical Modeling', 'A/B Testing', 'NLP'],
      soft: ['Analytical Thinking', 'Data Storytelling', 'Stakeholder Communication', 'Problem Framing', 'Experimental Design'],
      tools: ['Jupyter Notebook', 'Tableau', 'Power BI', 'Databricks', 'Apache Spark', 'BigQuery', 'dbt', 'Airflow'],
      all: ['Python', 'SQL', 'Machine Learning', 'TensorFlow', 'scikit-learn', 'Pandas', 'A/B Testing', 'NLP', 'Tableau', 'BigQuery', 'Statistical Modeling', 'Analytical Thinking', 'Data Storytelling']
    },
    'product manager': {
      tech: ['Product Strategy', 'Roadmap Planning', 'User Research', 'A/B Testing', 'Product Analytics', 'API Design', 'Data Analysis', 'SQL Basics'],
      soft: ['Cross-functional Leadership', 'Stakeholder Management', 'Communication', 'Prioritization', 'Strategic Thinking', 'Storytelling'],
      tools: ['Jira', 'Confluence', 'Mixpanel', 'Amplitude', 'Figma', 'Notion', 'Pendo', 'Productboard', 'Tableau'],
      all: ['Product Strategy', 'Roadmap Planning', 'User Research', 'A/B Testing', 'Mixpanel', 'Jira', 'Cross-functional Leadership', 'Prioritization', 'Figma', 'SQL', 'OKRs', 'Agile / Scrum']
    },
    'ux designer': {
      tech: ['UX Research', 'Interaction Design', 'Wireframing', 'Prototyping', 'Design Systems', 'Information Architecture', 'Usability Testing', 'Accessibility (WCAG)', 'Motion Design'],
      soft: ['Empathy', 'Storytelling', 'Collaboration', 'Facilitation', 'Presentation'],
      tools: ['Figma', 'Adobe XD', 'Sketch', 'InVision', 'Miro', 'Notion', 'Maze', 'Hotjar', 'UserTesting'],
      all: ['Figma', 'UX Research', 'Wireframing', 'Prototyping', 'Design Systems', 'Usability Testing', 'Interaction Design', 'Accessibility', 'Miro', 'Adobe XD', 'Empathy', 'Storytelling']
    },
    'marketing manager': {
      tech: ['Digital Marketing', 'SEO / SEM', 'Content Marketing', 'Email Marketing', 'Social Media Marketing', 'Paid Advertising', 'Marketing Analytics', 'Lead Generation', 'Brand Strategy'],
      soft: ['Creativity', 'Strategic Thinking', 'Project Management', 'Communication', 'Adaptability'],
      tools: ['Google Analytics', 'HubSpot', 'Salesforce', 'Mailchimp', 'Semrush', 'Canva', 'Hootsuite', 'Google Ads', 'Meta Ads Manager'],
      all: ['SEO / SEM', 'Content Marketing', 'Email Marketing', 'Google Analytics', 'HubSpot', 'Paid Advertising', 'Social Media', 'Brand Strategy', 'Lead Generation', 'Canva', 'Creativity', 'Project Management']
    },
    'project manager': {
      tech: ['Project Planning', 'Risk Management', 'Budgeting', 'Scope Management', 'Agile / Scrum', 'Kanban', 'Stakeholder Management', 'Change Management'],
      soft: ['Leadership', 'Communication', 'Negotiation', 'Problem Solving', 'Time Management', 'Adaptability'],
      tools: ['MS Project', 'Jira', 'Asana', 'Monday.com', 'Confluence', 'Smartsheet', 'Power BI', 'Slack'],
      all: ['Project Planning', 'Agile / Scrum', 'Stakeholder Management', 'Risk Management', 'Jira', 'Asana', 'Leadership', 'Budgeting', 'Communication', 'Change Management']
    },
    'devops engineer': {
      tech: ['CI/CD', 'Infrastructure as Code', 'Containerization', 'Kubernetes', 'Docker', 'Cloud Computing', 'Linux Administration', 'Networking', 'Security Hardening', 'Monitoring & Observability'],
      soft: ['Systems Thinking', 'Collaboration', 'Incident Management', 'Documentation'],
      tools: ['Terraform', 'Ansible', 'GitHub Actions', 'Jenkins', 'AWS', 'GCP', 'Azure', 'DataDog', 'Prometheus', 'Grafana', 'Helm'],
      all: ['Kubernetes', 'Docker', 'Terraform', 'CI/CD', 'AWS', 'Linux', 'GitHub Actions', 'Prometheus', 'Infrastructure as Code', 'Security Hardening', 'Monitoring', 'Ansible']
    },
    'default': {
      tech: ['Communication', 'Microsoft Office', 'Project Management', 'Data Analysis', 'Problem Solving', 'Teamwork'],
      soft: ['Leadership', 'Adaptability', 'Critical Thinking', 'Time Management', 'Collaboration'],
      tools: ['Google Workspace', 'Slack', 'Zoom', 'Asana', 'Notion'],
      all: ['Communication', 'Leadership', 'Project Management', 'Problem Solving', 'Teamwork', 'Adaptability', 'Microsoft Office', 'Data Analysis']
    }
  },

  rewrites: {
    stronger: [
      { from: /helped with/gi, to: 'Spearheaded' },
      { from: /worked on/gi, to: 'Developed and delivered' },
      { from: /was responsible for/gi, to: 'Owned and executed' },
      { from: /did some/gi, to: 'Implemented' },
      { from: /also helped/gi, to: 'Contributed to' },
      { from: /stuff/gi, to: 'systems and processes' },
      { from: /things/gi, to: 'key deliverables' },
      { from: /made/gi, to: 'Engineered' },
      { from: /improved/gi, to: 'Optimized and enhanced' },
      { from: /fixed/gi, to: 'Resolved and remediated' },
    ],
    quantify: [
      { pattern: /(improved|increased|grew|boosted)/gi, suffix: ' by [X]%' },
      { pattern: /(managed|led|supervised)/gi, suffix: ' a team of [X]' },
      { pattern: /(saved|reduced|cut)/gi, suffix: ' by [X]%' },
      { pattern: /(delivered|shipped|launched)/gi, suffix: ' [X] projects' },
    ]
  }
};

/* ────────────────────────────────────────────
   HELPER UTILITIES
──────────────────────────────────────────── */
function normRole(role) {
  if (!role) return 'default';
  const r = role.toLowerCase();
  for (const key of Object.keys(AI_KNOWLEDGE.summaries)) {
    if (r.includes(key)) return key;
  }
  return 'default';
}

function normRoleForSkills(role) {
  if (!role) return 'default';
  const r = role.toLowerCase();
  for (const key of Object.keys(AI_KNOWLEDGE.skills)) {
    if (r.includes(key)) return key;
  }
  return 'default';
}

function levelKey(years) {
  const y = parseInt(years) || 0;
  if (y <= 0) return 'fresh';
  if (y <= 5) return 'enterprise';
  return 'enterprise';
}

function companyKey(companyType) {
  if (!companyType) return 'enterprise';
  if (companyType.includes('startup')) return 'startup';
  if (companyType.includes('fresh') || companyType.includes('0')) return 'fresh';
  return 'enterprise';
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fillTemplate(tpl, years, skills) {
  const yStr = years > 0 ? `${years}+ year${years > 1 ? 's' : ''}` : 'strong foundational';
  const skillStr = skills ? skills : 'modern technologies';
  return tpl.replace('{years}', yStr).replace('{skills}', skillStr);
}

function showAITyping(elId, text, cb) {
  const el = document.getElementById(elId);
  if (!el) { if (cb) cb(); return; }
  el.textContent = '';
  let i = 0;
  const interval = setInterval(() => {
    el.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(interval);
      if (cb) cb();
    }
  }, 12);
}

/* ────────────────────────────────────────────
   GENERATE SUMMARY
──────────────────────────────────────────── */
function aiGenerateSummary() {
  const jobTitle = document.getElementById('aiJobTitle').value.trim() || 'Professional';
  const years    = parseInt(document.getElementById('aiYearsExp').value) || 0;
  const company  = document.getElementById('aiCompanyType').value;
  const strengths = document.getElementById('aiStrengths').value.trim();

  const roleKey = normRole(jobTitle);
  const lvlKey  = years === 0 ? 'fresh' : companyKey(company);

  const db = AI_KNOWLEDGE.summaries[roleKey] || AI_KNOWLEDGE.summaries['software engineer'];
  const pool = db[lvlKey] || db['enterprise'] || db['fresh'] || [];

  const templates = pool.length ? pool : [
    `Driven ${jobTitle} with {years} of experience and proven expertise in {skills}. Committed to delivering high-quality work and continuously improving processes. Collaborative team player with strong communication and problem-solving skills.`
  ];

  const generated = templates.map(t => fillTemplate(t, years, strengths));

  const outputDiv = document.getElementById('aiSummaryOutput');
  const textDiv   = document.getElementById('aiSummaryText');
  const varDiv    = document.getElementById('aiSummaryVariants');

  outputDiv.classList.remove('hidden');
  showAITyping('aiSummaryText', generated[0]);

  if (generated.length > 1) {
    varDiv.innerHTML = '';
    generated.slice(1).forEach((v, i) => {
      const btn = document.createElement('button');
      btn.className = 'ai-variant-btn';
      btn.textContent = `Variant ${i + 2}`;
      btn.onclick = () => { textDiv.textContent = v; };
      varDiv.appendChild(btn);
    });
  }

  // Pre-fill the UI Job Title field
  const aiJobTitleForFill = jobTitle;

  showToast('Summary generated! Click "Apply to Resume" to use it.', 'success');
}

function aiApply(type) {
  if (type === 'summary') {
    const text = document.getElementById('aiSummaryText').textContent;
    if (!text) return;
    state.summary = text;
    saveState();
    updateResume();
    const summaryEl = document.getElementById('summary');
    if (summaryEl) summaryEl.value = text;
    showToast('Summary applied to resume!', 'success');
    closeModal('aiModal');
    switchSection('summary');
  }
}

/* ────────────────────────────────────────────
   GENERATE BULLETS
──────────────────────────────────────────── */
function aiGenerateBullets() {
  const role    = document.getElementById('aiBulletRole').value.trim() || 'Professional';
  const industry = document.getElementById('aiBulletIndustry').value;
  const context  = document.getElementById('aiBulletContext').value.trim();

  const roleKey = normRole(role);
  const db = AI_KNOWLEDGE.bullets[roleKey] || AI_KNOWLEDGE.bullets['software engineer'];
  const industryKey = Object.keys(db)[0];
  const pool = db[industry] || db[industryKey] || [];

  // Mix in context keywords if provided
  let bullets = pool.slice();
  if (context) {
    const contextWords = context.split(',').map(w => w.trim()).filter(Boolean);
    bullets.unshift(`Leveraged ${contextWords.slice(0,3).join(', ')} to drive measurable improvements in team efficiency and project outcomes`);
  }

  // Shuffle and take 5
  bullets = bullets.sort(() => Math.random() - 0.5).slice(0, 5);

  const outputDiv = document.getElementById('aiBulletsOutput');
  const listDiv   = document.getElementById('aiBulletsList');

  outputDiv.classList.remove('hidden');
  listDiv.innerHTML = bullets.map((b, i) => `
    <div class="ai-bullet-item">
      <div class="ai-bullet-text">${b}</div>
      <button class="ai-bullet-copy" onclick="aiCopyBullet(this, '${b.replace(/'/g, "\\'")}')">
        <i class="fas fa-copy"></i>
      </button>
    </div>
  `).join('');

  showToast('Bullets generated!', 'success');
}

function aiCopyBullet(btn, text) {
  navigator.clipboard.writeText(text).then(() => {
    btn.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 1500);
  });
}

function aiApplyBullets() {
  const items = document.querySelectorAll('.ai-bullet-text');
  if (!items.length) return;
  const bullets = Array.from(items).map(i => i.textContent.trim());

  // Add to latest experience entry's description
  if (state.experience.length) {
    const last = state.experience[state.experience.length - 1];
    const existing = last.bullets ? last.bullets.trim() : '';
    last.bullets = (existing ? existing + '\n' : '') + bullets.map(b => '• ' + b).join('\n');
    saveState();
    updateResume();
    applyStateToForm();
    showToast('Bullets added to latest experience entry!', 'success');
    closeModal('aiModal');
    switchSection('experience');
  } else {
    showToast('Please add an experience entry first.', 'error');
  }
}

/* ────────────────────────────────────────────
   GENERATE SKILLS
──────────────────────────────────────────── */
function aiGenerateSkills() {
  const role = document.getElementById('aiSkillRole').value.trim() || 'Professional';
  const type = document.getElementById('aiSkillType').value;

  const roleKey = normRoleForSkills(role);
  const db = AI_KNOWLEDGE.skills[roleKey] || AI_KNOWLEDGE.skills['default'];

  let skills = [];
  if (type === 'all') skills = db.all || [...(db.tech || []), ...(db.soft || []), ...(db.tools || [])];
  else skills = db[type] || db.all || [];

  const outputDiv = document.getElementById('aiSkillsOutput');
  const gridDiv   = document.getElementById('aiSkillsGrid');

  outputDiv.classList.remove('hidden');
  gridDiv.innerHTML = skills.map(s => `
    <span class="ai-skill-chip" onclick="this.classList.toggle('selected')">${s}</span>
  `).join('');

  showToast(`${skills.length} skills generated! Click chips to select, then "Add All".`, 'success');
}

function aiApplySkills() {
  const chips = document.querySelectorAll('.ai-skill-chip');
  const selected = Array.from(chips).filter(c => c.classList.contains('selected'));
  const toAdd = (selected.length ? selected : Array.from(chips)).map(c => c.textContent.trim());

  let added = 0;
  toAdd.forEach(skill => {
    if (!state.skills.find(s => s.name.toLowerCase() === skill.toLowerCase())) {
      state.skills.push({ name: skill, level: 'Expert' });
      added++;
    }
  });

  saveState();
  updateResume();
  renderSkillTags();
  showToast(`${added} skills added to resume!`, 'success');
  if (added > 0) { closeModal('aiModal'); switchSection('skills'); }
}

/* ────────────────────────────────────────────
   REWRITE
──────────────────────────────────────────── */
function aiRewrite() {
  const input = document.getElementById('aiRewriteInput').value.trim();
  const goal  = document.getElementById('aiRewriteGoal').value;

  if (!input) { showToast('Please enter text to rewrite.', 'error'); return; }

  let result = input;

  if (goal === 'stronger') {
    AI_KNOWLEDGE.rewrites.stronger.forEach(r => {
      result = result.replace(r.from, r.to);
    });
    // Capitalize first letter if needed
    result = result.charAt(0).toUpperCase() + result.slice(1);
    // Add impact phrase if nothing measurable
    if (!/\d+%|\$\d+|x\d/i.test(result)) {
      result += ', resulting in meaningful improvements to team efficiency and output quality';
    }
  } else if (goal === 'quantify') {
    result = result.replace(/\b(improved|increased|grew|boosted)\b/gi, '$1 by [X]%');
    result = result.replace(/\b(managed|led|supervised)\b/gi, '$1 a team of [X]');
    result = result.replace(/\b(saved|reduced|cut)\b/gi, '$1 by [X]%');
    if (!/\[X\]/.test(result)) {
      result += ' — resulting in [X]% improvement in [metric]';
    }
    result += '\n\n💡 Replace [X] placeholders with your actual numbers.';
  } else if (goal === 'concise') {
    // Remove filler phrases
    result = result
      .replace(/\bin order to\b/gi, 'to')
      .replace(/\bwas able to\b/gi, '')
      .replace(/\bdue to the fact that\b/gi, 'because')
      .replace(/\bat this point in time\b/gi, 'now')
      .replace(/\bin the event that\b/gi, 'if')
      .replace(/\bfor the purpose of\b/gi, 'to')
      .replace(/\bon a (daily|weekly|monthly) basis\b/gi, '$1')
      .replace(/\s{2,}/g, ' ').trim();
  } else if (goal === 'ats') {
    // Normalize verbs and add ATS-friendly phrasing
    result = result.charAt(0).toUpperCase() + result.slice(1);
    if (!result.match(/^[A-Z][a-z]+ed|^[A-Z][a-z]+ing/)) {
      result = 'Delivered ' + result.charAt(0).toLowerCase() + result.slice(1);
    }
    result += ' — leveraging cross-functional collaboration and data-driven decision-making to exceed targets';
  } else if (goal === 'formal') {
    result = result
      .replace(/\bI\b/g, 'The candidate')
      .replace(/\bmy\b/gi, 'their')
      .replace(/\bwe\b/gi, 'the team')
      .replace(/\bour\b/gi, "the team's")
      .replace(/\bgot\b/gi, 'obtained')
      .replace(/\bbig\b/gi, 'substantial')
      .replace(/\bgood\b/gi, 'exceptional')
      .replace(/\bkids\b/gi, 'children');
    result = result.charAt(0).toUpperCase() + result.slice(1);
  }

  const outputDiv = document.getElementById('aiRewriteOutput');
  const textDiv   = document.getElementById('aiRewriteText');
  outputDiv.classList.remove('hidden');
  showAITyping('aiRewriteText', result);
  showToast('Rewrite complete!', 'success');
}

function aiCopyRewrite() {
  const text = document.getElementById('aiRewriteText').textContent;
  navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!', 'success'));
}

/* ────────────────────────────────────────────
   GENERATE FULL RESUME
──────────────────────────────────────────── */
function aiGenerateFull() {
  const name     = document.getElementById('aiFullName').value.trim() || 'Alex Johnson';
  const jobTitle = document.getElementById('aiFullJobTitle').value.trim() || 'Software Engineer';
  const years    = parseInt(document.getElementById('aiFullYears').value) || 3;
  const industry = document.getElementById('aiFullIndustry').value;
  const skillsRaw = document.getElementById('aiFullSkills').value.trim();

  const btn = document.getElementById('aiFullBtnText');
  btn.textContent = 'Generating...';

  const progressDiv = document.getElementById('aiFullProgress');
  const progressFill = document.getElementById('aiProgressFill');
  const progressSteps = document.getElementById('aiProgressSteps');
  progressDiv.classList.remove('hidden');

  const steps = [
    'Analyzing job title and experience level...',
    'Generating professional summary...',
    'Creating work experience bullets...',
    'Building skills profile...',
    'Assembling education section...',
    'Adding certifications and extras...',
    'Finalizing resume content...'
  ];

  let step = 0;
  const stepInterval = setInterval(() => {
    if (step < steps.length) {
      progressSteps.textContent = steps[step];
      progressFill.style.width = ((step + 1) / steps.length * 100) + '%';
      step++;
    } else {
      clearInterval(stepInterval);
      const fullData = buildFullAIResume(name, jobTitle, years, industry, skillsRaw);
      showFullPreview(fullData);
      progressDiv.classList.add('hidden');
      document.getElementById('aiFullOutput').classList.remove('hidden');
      btn.textContent = 'Regenerate';
    }
  }, 400);
}

function buildFullAIResume(name, jobTitle, years, industry, skillsRaw) {
  const parts = name.trim().split(/\s+/);
  const firstName = parts[0] || 'Alex';
  const lastName  = parts.slice(1).join(' ') || 'Johnson';
  const roleKey   = normRole(jobTitle);
  const skillsKey = normRoleForSkills(jobTitle);

  // Summary
  const sumDb = AI_KNOWLEDGE.summaries[roleKey] || AI_KNOWLEDGE.summaries['software engineer'];
  const lvl   = years === 0 ? 'fresh' : 'enterprise';
  const sumPool = sumDb[lvl] || sumDb['enterprise'] || sumDb['fresh'] || [];
  const customSkills = skillsRaw || (AI_KNOWLEDGE.skills[skillsKey] ? AI_KNOWLEDGE.skills[skillsKey].all.slice(0,4).join(', ') : 'key technologies');
  const summary = sumPool.length ? fillTemplate(pickRandom(sumPool), years, customSkills) : `Experienced ${jobTitle} with ${years}+ years building impactful solutions.`;

  // Experience
  const bulletDb  = AI_KNOWLEDGE.bullets[roleKey] || AI_KNOWLEDGE.bullets['software engineer'];
  const bulletPool = bulletDb[Object.keys(bulletDb)[0]] || [];
  const shuffled   = bulletPool.sort(() => Math.random() - 0.5);
  const exp1Bullets = shuffled.slice(0, 4).map(b => '• ' + b).join('\n');
  const exp2Bullets = shuffled.slice(4, 7).map(b => '• ' + b).join('\n');

  const currentYear = new Date().getFullYear();

  const experience = [
    {
      jobTitle: 'Senior ' + jobTitle,
      company: getCompanyName(industry, 0),
      location: 'New York, NY',
      startDate: `01/${currentYear - 2}`,
      endDate: '',
      current: true,
      bullets: exp1Bullets
    },
    {
      jobTitle: jobTitle,
      company: getCompanyName(industry, 1),
      location: 'San Francisco, CA',
      startDate: `01/${currentYear - 5}`,
      endDate: `12/${currentYear - 2}`,
      current: false,
      bullets: exp2Bullets
    }
  ];

  // Skills
  const skillDb = AI_KNOWLEDGE.skills[skillsKey] || AI_KNOWLEDGE.skills['default'];
  const skills = (skillDb.all || [...(skillDb.tech || []), ...(skillDb.soft || [])]).slice(0, 16).map(s => ({ name: s, level: 'Expert' }));

  // Education
  const education = [
    {
      degree: 'Bachelor of Science in ' + getDegreeField(jobTitle),
      school: getUniversityName(),
      location: 'Cambridge, MA',
      startDate: `09/${currentYear - years - 4}`,
      endDate: `05/${currentYear - years}`,
      gpa: '',
      honors: 'Magna Cum Laude'
    }
  ];

  return { firstName, lastName, jobTitle, summary, experience, skills, education };
}

function getCompanyName(industry, idx) {
  const companies = {
    tech: ['Nexus Technologies', 'Aperture Systems', 'CloudPeak Solutions', 'DataBridge Inc.'],
    finance: ['Meridian Capital', 'Apex Financial Group', 'Horizon Asset Management'],
    healthcare: ['MedCore Systems', 'HealthBridge Solutions', 'CareMatrix Inc.'],
    marketing: ['Momentum Agency', 'BrandForge Group', 'Growth Collective'],
    education: ['EduForward Institute', 'LearnSpark Academy'],
    engineering: ['StructurePro Engineering', 'Vertex Systems', 'CoreTech Manufacturing'],
    consulting: ['Pinnacle Advisory', 'Summit Consulting Group', 'Vector Strategy']
  };
  const list = companies[industry] || companies['tech'];
  return list[idx % list.length];
}

function getDegreeField(jobTitle) {
  const r = (jobTitle || '').toLowerCase();
  if (r.includes('data')) return 'Data Science & Statistics';
  if (r.includes('design') || r.includes('ux')) return 'Human-Computer Interaction';
  if (r.includes('market')) return 'Marketing & Communications';
  if (r.includes('product')) return 'Business Administration & Product Management';
  if (r.includes('devops') || r.includes('cloud')) return 'Information Systems';
  return 'Computer Science';
}

function getUniversityName() {
  const unis = ['Massachusetts Institute of Technology', 'Carnegie Mellon University', 'University of California, Berkeley', 'Georgia Institute of Technology', 'Stanford University', 'University of Michigan'];
  return pickRandom(unis);
}

function showFullPreview(data) {
  const div = document.getElementById('aiFullPreview');
  div.innerHTML = `
    <div class="full-preview-name">${data.firstName} ${data.lastName}</div>
    <div class="full-preview-title">${data.jobTitle}</div>
    <div class="full-preview-section"><b>Summary</b><p>${data.summary}</p></div>
    <div class="full-preview-section"><b>Experience (${data.experience.length} entries)</b>
      ${data.experience.map(e => `<div class="fpe-item"><span>${e.jobTitle}</span> at ${e.company}</div>`).join('')}
    </div>
    <div class="full-preview-section"><b>Skills (${data.skills.length})</b>
      <div class="full-preview-skills">${data.skills.slice(0,10).map(s => `<span>${s.name}</span>`).join('')}${data.skills.length > 10 ? `<span>+${data.skills.length - 10} more</span>` : ''}</div>
    </div>
    <div class="full-preview-section"><b>Education</b>
      ${data.education.map(e => `<div class="fpe-item">${e.degree} — ${e.school}</div>`).join('')}
    </div>
  `;
  div._data = data;
}

function aiApplyFull() {
  const div = document.getElementById('aiFullPreview');
  const data = div._data;
  if (!data) return;

  state.personal.firstName = data.firstName;
  state.personal.lastName  = data.lastName;
  state.personal.jobTitle  = data.jobTitle;
  state.summary            = data.summary;
  state.experience         = data.experience;
  state.skills             = data.skills;
  state.education          = data.education;

  saveState();
  updateResume();
  applyStateToForm();
  showToast('Full AI resume applied! Review and personalize your details.', 'success');
  closeModal('aiModal');
}

/* ────────────────────────────────────────────
   INTERVIEW PREP
──────────────────────────────────────────── */
const INTERVIEW_QUESTIONS = {
  behavioral: {
    junior: [
      { q: "Tell me about a time you had to learn something quickly under pressure. How did you approach it?", star: "Situation: Describe the pressure/deadline. Task: What did you need to learn? Action: Steps you took (tutorials, mentors, practice). Result: Outcome and how fast you ramped up." },
      { q: "Describe a project where things didn't go as planned. What did you do?", star: "Situation: Describe the project. Task: Your responsibility. Action: How you adapted and problem-solved. Result: What you salvaged or learned." },
      { q: "Tell me about a time you disagreed with a team member. How did you handle it?", star: "Situation: The disagreement context. Task: Your role. Action: How you communicated and resolved it. Result: Relationship and work outcome." },
      { q: "Give an example of when you received critical feedback. How did you react?", star: "Situation: When/who gave it. Task: What you were doing. Action: How you processed and responded. Result: What changed/improved." },
      { q: "Describe a time you had to manage multiple tasks at once. How did you prioritize?", star: "Situation: The competing demands. Task: Your responsibilities. Action: Your prioritization method (urgency vs impact). Result: What you delivered." },
      { q: "Tell me about the most challenging project you've worked on. What made it challenging?", star: "Situation: Project overview. Task: Your role. Action: How you tackled the challenges. Result: Outcome and learning." },
    ],
    mid: [
      { q: "Describe a time you led a project from start to finish. What was your process?", star: "Situation: Scope and stakeholders. Task: Your leadership role. Action: Planning, execution, risk management. Result: Delivery and impact." },
      { q: "Tell me about a time you had to influence a decision without direct authority.", star: "Situation: The decision context. Task: Why you needed to influence. Action: Data, storytelling, relationship-building. Result: Decision made and its effect." },
      { q: "Give an example of a time you improved a process or workflow.", star: "Situation: The inefficient process. Task: Your goal. Action: How you analyzed and redesigned. Result: Measurable improvement (time/cost/quality)." },
      { q: "Describe a time you had to deliver bad news to a stakeholder.", star: "Situation: The context. Task: Your responsibility to communicate. Action: How you framed it (early, with solutions). Result: Their response and next steps." },
      { q: "Tell me about a time you had to make a decision with incomplete information.", star: "Situation: The uncertainty. Task: Decision you needed to make. Action: How you gathered what you could, weighed risks. Result: Decision and its outcome." },
      { q: "Describe a situation where you had to advocate for a different approach than your team preferred.", star: "Situation: The competing approaches. Task: Why you believed in yours. Action: Evidence, persuasion, listening. Result: What was decided and outcome." },
    ],
    senior: [
      { q: "Tell me about the most complex system or initiative you've led. How did you manage complexity?", star: "Situation: Scale and interdependencies. Task: Your leadership scope. Action: Strategies for coordination, risk, delegation. Result: Business impact." },
      { q: "Describe a time you changed organizational direction or culture.", star: "Situation: The starting state. Task: Your vision. Action: Buy-in building, change management steps. Result: What shifted and how you measured it." },
      { q: "Tell me about a time you built a high-performing team. What was your approach?", star: "Situation: The team context. Task: What 'high-performing' meant. Action: Hiring, culture, feedback, growth. Result: Team output and retention." },
      { q: "Describe a strategic decision you championed that had significant business impact.", star: "Situation: Business context. Task: The stake. Action: Analysis, alignment, execution. Result: Quantified business outcome." },
      { q: "Tell me about a time you had to navigate competing executive priorities.", star: "Situation: The competing demands. Task: Your role in resolution. Action: Stakeholder alignment, trade-off framing. Result: Resolution and relationship health." },
      { q: "Give an example of when you had to course-correct a failing initiative.", star: "Situation: Signs of failure. Task: Your accountability. Action: Root cause analysis, pivot strategy. Result: Recovery or learnings captured." },
    ]
  },
  technical: {
    junior: [
      { q: "Walk me through how you would debug an issue you've never seen before.", star: "Describe your systematic troubleshooting approach: reproduce → isolate → hypothesize → test → verify. Mention tools you'd use (logs, debugger, profiler)." },
      { q: "Explain a technical concept you recently learned. How would you teach it to a non-technical person?", star: "Choose a concept from your resume. Explain it simply (analogy), then technical detail, then real-world application. Shows depth AND communication." },
      { q: "How do you approach writing code that other developers will maintain?", star: "Discuss: naming conventions, documentation, DRY principles, test coverage, code review practices. Give a specific example." },
      { q: "Tell me about a bug you found and fixed that taught you something important.", star: "Situation: The bug. Task: Your debugging mission. Action: Investigation and fix. Result: What you learned about the system/language/tools." },
    ],
    mid: [
      { q: "Describe a technical decision you made that involved significant trade-offs.", star: "Situation: The problem. Task: Why a trade-off was needed. Action: Options analyzed, criteria weighed. Result: Decision and its long-term effects." },
      { q: "How have you improved system performance in a previous role?", star: "Give specific metrics: before/after latency, throughput, cost. Detail the profiling, bottleneck identification, and solution implemented." },
      { q: "Tell me about a time you had to design a system from scratch. What was your process?", star: "Requirements → constraints → component design → API contracts → data model → scaling considerations → trade-offs made." },
      { q: "How do you approach technical debt in a codebase you inherit?", star: "Audit → categorize (functional vs quality debt) → prioritize by risk/value → incremental refactoring strategy → stakeholder communication." },
    ],
    senior: [
      { q: "Describe a technical architecture decision that impacted the entire organization.", star: "Situation: The organizational scale. Task: Architectural leadership. Action: Design options, stakeholder alignment, rollout strategy. Result: Adoption and impact metrics." },
      { q: "How do you balance technical excellence with shipping speed?", star: "Your framework for tech debt management, quality gates, MVP definition, and communicating trade-offs to non-technical leadership." },
      { q: "Tell me about the largest scalability challenge you've solved.", star: "Numbers matter: traffic, data volume, team size. Root cause, architectural changes, results in throughput/cost/reliability improvements." },
    ]
  },
  leadership: {
    mid: [
      { q: "Tell me about a time you mentored someone. What was your approach?", star: "Situation: The mentee and gap. Task: Your mentoring goal. Action: Regular 1:1s, stretch assignments, feedback approach. Result: Their growth outcome." },
      { q: "Describe how you handle underperformance on your team.", star: "Situation: Performance gap. Task: Your responsibility. Action: Early feedback, clear expectations, support plan, documentation. Result: Resolution (either way)." },
      { q: "How do you build trust with a new team quickly?", star: "Active listening, small wins, transparency, following through on commitments, demonstrating technical credibility. Give a specific example." },
    ],
    senior: [
      { q: "How do you set vision and direction for your team or department?", star: "OKR/strategy frameworks, stakeholder alignment, communication cadence, how you translate company goals to team execution." },
      { q: "Tell me about a time you had to let someone go. How did you handle it?", star: "Situation: The performance/fit issue. Task: Difficult conversation. Action: HR partnership, clear communication, severance/support. Result: Team health and lesson." },
      { q: "Describe your philosophy on building an engineering culture.", star: "Psychological safety, blameless post-mortems, learning budget, hiring philosophy, diversity, recognition systems." },
    ]
  },
  culture: {
    junior: [
      { q: "What type of work environment do you thrive in?", star: "Be authentic and also align with team dynamics at target company. Discuss collaboration preference, autonomy, feedback culture." },
      { q: "Why are you interested in this company specifically?", star: "Research-based answer: product/mission alignment, team reputation, growth stage, specific engineering challenges you find exciting." },
      { q: "Where do you see yourself in 5 years?", star: "Growth trajectory that shows ambition and alignment with the company's trajectory. Specific skills or leadership you want to develop." },
    ],
    mid: [
      { q: "What motivates you to do your best work?", star: "Authentic motivators: autonomy, mastery, purpose, impact. Tie to a specific project where you were highly engaged." },
      { q: "What's the most important thing you look for in a company?", star: "Culture, technical excellence, mission, growth opportunity — be genuine and specific. Shows self-awareness." },
    ]
  }
};

function aiGenerateInterview() {
  const role  = document.getElementById('aiInterviewRole').value.trim() || 'Software Engineer';
  const type  = document.getElementById('aiInterviewType').value;
  const level = document.getElementById('aiInterviewLevel').value;

  // Map level to question set
  const levelMap = { junior: 'junior', mid: 'mid', senior: 'senior', executive: 'senior' };
  const lvl = levelMap[level] || 'mid';

  // Get relevant question pools
  let pool = [];
  const behavioral = INTERVIEW_QUESTIONS.behavioral[lvl] || INTERVIEW_QUESTIONS.behavioral.mid;
  const technical  = INTERVIEW_QUESTIONS.technical[lvl] || INTERVIEW_QUESTIONS.technical.mid;
  const leadership = INTERVIEW_QUESTIONS.leadership[lvl] || INTERVIEW_QUESTIONS.leadership.mid || INTERVIEW_QUESTIONS.leadership.senior;
  const culture    = INTERVIEW_QUESTIONS.culture[lvl] || INTERVIEW_QUESTIONS.culture.mid;

  if (type === 'behavioral') {
    pool = [...behavioral, ...(culture.slice(0,2))];
  } else if (type === 'technical') {
    pool = [...technical, ...behavioral.slice(0,3)];
  } else if (type === 'mixed') {
    pool = [...behavioral.slice(0,4), ...technical.slice(0,4), ...culture.slice(0,2)];
  } else if (type === 'leadership') {
    pool = [...(leadership || []), ...behavioral.slice(0,3), ...culture.slice(0,2)];
  } else if (type === 'culture') {
    pool = [...culture, ...behavioral.slice(0,5)];
  }

  // Shuffle and pick 8 questions
  pool = pool.sort(() => Math.random() - 0.5).slice(0, 8);

  // Add role-specific opener
  pool.unshift({
    q: `Tell me about yourself and why you're interested in the ${role} role.`,
    star: `Structure: 1) Past (relevant experience, 2–3 key highlights), 2) Present (current role/skills that make you a fit), 3) Future (why this role is your next step). Keep to 90 seconds max.`
  });

  const outputDiv = document.getElementById('aiInterviewOutput');
  const listDiv   = document.getElementById('aiInterviewList');

  outputDiv.classList.remove('hidden');
  listDiv.innerHTML = pool.map((item, i) => `
    <div class="ai-interview-item">
      <div class="ai-interview-q">
        <span class="ai-interview-q-num">${i + 1}</span>
        <span>${item.q}</span>
      </div>
      <div class="ai-interview-a">
        <div class="star-label"><i class="fas fa-star"></i> How to answer</div>
        ${item.star}
      </div>
    </div>
  `).join('');

  showToast(`${pool.length} interview questions generated!`, 'success');
}

function aiExportInterview() {
  const items = document.querySelectorAll('.ai-interview-item');
  if (!items.length) return;

  let text = 'INTERVIEW PREP GUIDE\nGenerated by ResumeATS Pro\n\n';
  items.forEach((item, i) => {
    const q = item.querySelector('.ai-interview-q span:last-child')?.textContent || '';
    const a = item.querySelector('.ai-interview-a')?.textContent?.trim() || '';
    text += `Q${i + 1}: ${q}\n\nHow to answer: ${a}\n\n${'─'.repeat(60)}\n\n`;
  });

  const blob = new Blob([text], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a'); 
  a.href = url; a.download = 'interview-prep.txt'; a.click();
  URL.revokeObjectURL(url);
  showToast('Interview Q&A exported!', 'success');
}

