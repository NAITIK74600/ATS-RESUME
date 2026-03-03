# ATS Resume Maker 🚀

A fully-featured, ATS-optimized resume builder built with pure HTML, CSS, and JavaScript — no frameworks, no build tools.

## ✨ Features

- **8 Resume Templates** — Modern, Professional, Minimal, Executive, Creative, Classic, Tech Dark, Academic
- **Live Preview** — See changes in real-time as you type
- **ATS Score Analyzer** — Keyword matching & structure checks with a live score
- **AI Content Generator** — Auto-generate summaries, bullets, skills, full resumes & interview prep
- **Resume Analytics** — Deep metrics: readability, action verbs, cliché detector, section completeness
- **Cover Letter Generator** — AI-powered, tone-adaptive cover letters with PDF export
- **Auto Import** — Import from LinkedIn, GitHub, JSON Resume, or paste existing resume text
- **My Resumes (Slots)** — Save & manage up to 5 resume versions
- **Dark Mode** — Full dark theme with persistence
- **PDF Export** — Print-quality PDF export + shareable URL
- **Onboarding Wizard** — 3-step guided setup for new users

## 🚀 Getting Started

Just open `index.html` in any modern browser — no server required.

```bash
# Clone the repo
git clone https://github.com/NAITIK74600/ATS-RESUME.git

# Open in browser
start index.html
```

## 📁 Project Structure

```
├── index.html          # Landing page
├── builder.html        # Resume builder app
├── css/
│   ├── style.css       # Landing page styles
│   ├── builder.css     # Builder app styles
│   └── themes.css      # Resume template themes
└── js/
    ├── app.js          # Core state & form logic
    ├── templates.js    # 8 resume renderers
    ├── ats.js          # ATS keyword analyzer
    ├── ai.js           # AI content generator + interview prep
    ├── import.js       # Auto import (LinkedIn/GitHub/JSON)
    ├── coverletter.js  # Cover letter generator
    ├── analytics.js    # Resume analytics engine
    ├── slots.js        # Resume version manager + dark mode
    ├── export.js       # PDF & share export
    ├── onboarding.js   # Onboarding wizard
    └── main.js         # Landing page scripts
```

## 🛠️ Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, Grid, Flexbox
- **Vanilla JavaScript** — No frameworks
- **Font Awesome 6.5** — Icons
- **Google Fonts** — Inter, Merriweather
- **localStorage** — State persistence

## 📄 License

MIT
