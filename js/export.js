/* =============================================
   ResumeATS Pro — Export Logic (export.js)
   ============================================= */

// ======================== OPEN EXPORT MODAL ========================
function openExportModal() {
  // Pre-fill filename from name
  const p = state.personal;
  const name = [p.firstName, p.lastName].filter(Boolean).join('_') || 'Resume';
  const filenameInput = document.getElementById('exportFilename');
  if (filenameInput) filenameInput.value = name + '_Resume';
  openModal('exportModal');
}

// ======================== PDF EXPORT ========================
function exportPDF() {
  closeModal('exportModal');
  const paper = document.getElementById('resumePaper');
  if (!paper) return;

  // Store original style
  const origTransform = paper.style.transform;
  const origZoom = currentZoom;

  // Reset zoom for print
  paper.style.transform = 'scale(1)';
  currentZoom = 100;

  // Use browser print with PDF destination
  const printStyles = buildPrintStyles();
  const printContent = paper.outerHTML;
  const filename = (document.getElementById('exportFilename')?.value || 'Resume').replace(/\s+/g,'_');

  const win = window.open('', '_blank');
  if (!win) {
    // Fallback: print current window
    exportPrint();
    paper.style.transform = origTransform;
    return;
  }

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>${esc(filename)}</title>
  <link rel="stylesheet" href="${location.href.replace(/[^/]*$/, '')}css/themes.css"/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Merriweather:wght@400;700&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root { --resume-accent: ${esc(state.accentColor || '#2563eb')}; }
    body { background: white; }
    .resume-paper { width: 794px; min-height: 1123px; padding: 48px; font-size: 13px; box-shadow: none; }
    @media print {
      body { margin: 0; }
      .resume-paper { width: 210mm; padding: 18mm 16mm; box-shadow: none; min-height: auto; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
    ${printStyles}
  </style>
</head>
<body>
  ${printContent}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); window.close(); }, 800);
    }
  <\/script>
</body>
</html>`);
  win.document.close();

  // Restore original transformation
  paper.style.transform = origTransform;
  currentZoom = origZoom;
}

// ======================== PRINT ========================
function exportPrint() {
  closeModal('exportModal');
  const paper = document.getElementById('resumePaper');
  if (!paper) return;
  const origTransform = paper.style.transform;
  paper.style.transform = 'scale(1)';
  window.print();
  paper.style.transform = origTransform;
}

// ======================== BUILD PRINT STYLES ========================
function buildPrintStyles() {
  const accent = state.accentColor || '#2563eb';
  const theme = state.template || 'modern';
  return `
    .resume-contact { display: flex; flex-wrap: wrap; gap: 12px; font-size: 11.5px; color: #555; }
    .resume-contact span { display: flex; align-items: center; gap: 4px; }
    .resume-section { margin-bottom: 22px; }
    .resume-section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 10px; padding-bottom: 5px; }
    .resume-entry { margin-bottom: 14px; }
    .resume-entry-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 3px; }
    .resume-entry-title { font-weight: 700; font-size: 13px; }
    .resume-entry-date { font-size: 11.5px; color: #777; }
    .resume-entry-subtitle { font-size: 12px; color: #555; margin-bottom: 5px; font-style: italic; }
    .resume-entry-bullets { margin: 0; padding: 0; list-style: none; }
    .resume-entry-bullets li { padding-left: 14px; position: relative; font-size: 12.5px; margin-bottom: 3px; line-height: 1.6; }
    .resume-entry-bullets li::before { content: '•'; position: absolute; left: 0; }
    .resume-skills-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .resume-skill-tag { padding: 3px 10px; border-radius: 3px; font-size: 11.5px; font-weight: 600; }
    .resume-summary { font-size: 12.5px; color: #444; line-height: 1.7; }
  `;
}

// ======================== COPY SHARE LINK ========================
function copyShareableLink() {
  closeModal('exportModal');
  // Serialize state to a base64 string and create a sharable URL
  const data = encodeURIComponent(btoa(JSON.stringify(state)));
  const url = window.location.origin + window.location.pathname + '?data=' + data;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      showToast('Link copied to clipboard!', 'success');
    });
  } else {
    prompt('Copy this link:', url);
  }
}

// ======================== LOAD FROM URL ========================
function loadFromURL() {
  const params = new URLSearchParams(window.location.search);
  const data = params.get('data');
  if (data) {
    try {
      const parsed = JSON.parse(atob(decodeURIComponent(data)));
      Object.assign(state, parsed);
      applyStateToForm();
      renderResumePreview();
    } catch(e) { console.warn('Could not load shared resume', e); }
  }
}

// ======================== TOAST NOTIFICATION ========================
function showToast(message, type = 'info') {
  // Remove existing toast
  document.querySelectorAll('.toast-notification').forEach(t => t.remove());
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.style.cssText = `
    position: fixed; bottom: 24px; right: 24px; z-index: 9999;
    background: ${type==='success'?'#22c55e':type==='error'?'#ef4444':'#334155'};
    color: white; padding: 14px 20px; border-radius: 10px; font-size: 0.875rem; font-weight: 600;
    box-shadow: 0 8px 24px rgba(0,0,0,0.2); display: flex; align-items: center; gap: 10px;
    animation: slideInToast 0.3s ease;
  `;
  toast.innerHTML = `<i class="fas fa-${type==='success'?'check-circle':type==='error'?'times-circle':'info-circle'}"></i> ${message}`;
  document.body.appendChild(toast);

  // Add animation keyframe if not exists
  if (!document.getElementById('toastStyle')) {
    const style = document.createElement('style');
    style.id = 'toastStyle';
    style.textContent = '@keyframes slideInToast { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }';
    document.head.appendChild(style);
  }

  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ======================== KEYBOARD SHORTCUTS ========================
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    saveState();
    showToast('Resume saved!', 'success');
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
    e.preventDefault();
    exportPrint();
  }
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});

// Load from URL on init
document.addEventListener('DOMContentLoaded', loadFromURL);
