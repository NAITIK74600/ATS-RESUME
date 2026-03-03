/* =============================================
   ResumeATS Pro — Dark Mode + Resume Slots
   ============================================= */

/* ─────────────────────────────────────────────
   DARK MODE
───────────────────────────────────────────── */
function toggleDarkMode() {
  const isDark = document.body.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.body.removeAttribute('data-theme');
    localStorage.removeItem('darkMode');
    const icon = document.getElementById('darkModeIcon');
    if (icon) { icon.classList.remove('fa-sun'); icon.classList.add('fa-moon'); }
  } else {
    document.body.setAttribute('data-theme', 'dark');
    localStorage.setItem('darkMode', '1');
    const icon = document.getElementById('darkModeIcon');
    if (icon) { icon.classList.remove('fa-moon'); icon.classList.add('fa-sun'); }
  }
}

function restoreDarkMode() {
  if (localStorage.getItem('darkMode') === '1') {
    document.body.setAttribute('data-theme', 'dark');
    const icon = document.getElementById('darkModeIcon');
    if (icon) { icon.classList.remove('fa-moon'); icon.classList.add('fa-sun'); }
  }
}

/* ─────────────────────────────────────────────
   SLOTS SYSTEM
   Stores up to 5 resume snapshots in localStorage
   Key: resumeSlots  → JSON array
   Key: activeSlotId → string
───────────────────────────────────────────── */

const SLOTS_MAX     = 5;
const SLOTS_KEY     = 'resumeSlots';
const ACTIVE_KEY    = 'activeSlotId';

function getSlotsData() {
  try { return JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]'); }
  catch { return []; }
}
function saveSlotsData(slots) { localStorage.setItem(SLOTS_KEY, JSON.stringify(slots)); }

function getActiveSlotId() { return localStorage.getItem(ACTIVE_KEY) || null; }
function setActiveSlotId(id) { id ? localStorage.setItem(ACTIVE_KEY, id) : localStorage.removeItem(ACTIVE_KEY); }

function generateSlotId() { return 'slot_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6); }

function buildSlotPreview() {
  const parts = [];
  if (state.personal.firstName || state.personal.lastName)
    parts.push(`${state.personal.firstName || ''} ${state.personal.lastName || ''}`.trim());
  if (state.personal.jobTitle) parts.push(state.personal.jobTitle);
  if (state.experience.length) parts.push(`${state.experience.length} exp`);
  return parts.join(' • ') || '(empty resume)';
}

/* ─────────────────────────────────────────────
   OPEN MODAL
───────────────────────────────────────────── */
function openSlotsModal() {
  renderSlotsList();
  openModal('slotsModal');
}

/* ─────────────────────────────────────────────
   RENDER SLOT LIST
───────────────────────────────────────────── */
function renderSlotsList() {
  const list = document.getElementById('slotsList');
  if (!list) return;

  const slots    = getSlotsData();
  const activeId = getActiveSlotId();
  let html = '';

  if (slots.length === 0) {
    html = `<div class="slot-empty">
      <i class="fas fa-archive" style="font-size:2.2rem;color:var(--primary-light);margin-bottom:12px;display:block;"></i>
      <strong>No saved resumes yet.</strong><br>
      <span style="font-size:0.85rem;opacity:.75;">Click <em>Save to New Slot</em> to capture the current resume.</span>
    </div>`;
  } else {
    html = slots.map((slot, idx) => {
      const isActive = slot.id === activeId;
      const savedDate = new Date(slot.savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      return `
        <div class="slot-item ${isActive ? 'active-slot' : ''}" data-slot-id="${slot.id}">
          <div class="slot-item-info">
            <div class="slot-item-name">${escapeHtml(slot.name)}</div>
            <div class="slot-item-meta">${escapeHtml(slot.preview)}</div>
            <div class="slot-item-date"><i class="fas fa-clock"></i> ${savedDate}</div>
          </div>
          <div class="slot-item-actions">
            ${isActive ? '<span class="slot-badge">Active</span>' : ''}
            <button class="slot-btn slot-btn-load" onclick="loadSlot('${slot.id}')" title="Load this resume">
              <i class="fas fa-folder-open"></i> Load
            </button>
            <button class="slot-btn slot-btn-rename" onclick="renameSlot('${slot.id}')" title="Rename">
              <i class="fas fa-pencil-alt"></i>
            </button>
            <button class="slot-btn slot-btn-delete" onclick="deleteSlot('${slot.id}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>`;
    }).join('');

    // Add empty placeholder rows up to max
    for (let i = slots.length; i < SLOTS_MAX; i++) {
      html += `<div class="slot-item slot-item-empty">
        <i class="fas fa-plus-circle" style="color:var(--primary-light);margin-right:8px;"></i>
        <span style="opacity:.55;font-size:0.88rem;">Empty slot ${i + 1}</span>
      </div>`;
    }
  }

  list.innerHTML = html;

  // Update counter badge in Save button if it exists
  const saveBtn = document.getElementById('slotsSaveBtn');
  if (saveBtn) {
    const count = slots.length;
    saveBtn.textContent = count >= SLOTS_MAX
      ? `Max ${SLOTS_MAX} Slots Reached`
      : `Save to New Slot (${count}/${SLOTS_MAX})`;
    saveBtn.disabled = count >= SLOTS_MAX;
  }
}

/* ─────────────────────────────────────────────
   SAVE SLOT
───────────────────────────────────────────── */
function saveToNewSlot() {
  const slots = getSlotsData();

  if (slots.length >= SLOTS_MAX) {
    showToast(`Slot limit (${SLOTS_MAX}) reached. Delete a slot to save a new one.`, 'error');
    return;
  }

  const rawName = window.prompt(`Name this resume snapshot:\n(e.g. "Google Application", "v2 - Marketing")`, state.resumeName || 'My Resume');
  if (rawName === null) return; // cancelled

  const name   = rawName.trim() || 'Untitled Resume';
  const id     = generateSlotId();
  const slot   = {
    id,
    name,
    savedAt : new Date().toISOString(),
    preview : buildSlotPreview(),
    data    : JSON.parse(JSON.stringify(state)) // deep copy
  };

  slots.push(slot);
  saveSlotsData(slots);
  setActiveSlotId(id);

  renderSlotsList();
  showToast(`Saved as "${name}"!`, 'success');
}

/* ─────────────────────────────────────────────
   LOAD SLOT
───────────────────────────────────────────── */
function loadSlot(id) {
  const slots = getSlotsData();
  const slot = slots.find(s => s.id === id);
  if (!slot) { showToast('Slot not found.', 'error'); return; }

  const confirmed = window.confirm(`Load resume "${slot.name}"?\n\nThis will replace your current form data.`);
  if (!confirmed) return;

  // Merge saved data into state
  Object.assign(state, slot.data);
  setActiveSlotId(id);

  // Re-apply to form
  if (typeof applyStateToForm === 'function') applyStateToForm();
  if (typeof updateResume === 'function') updateResume();

  renderSlotsList();
  closeModal('slotsModal');
  showToast(`Loaded "${slot.name}" successfully!`, 'success');
}

/* ─────────────────────────────────────────────
   DELETE SLOT
───────────────────────────────────────────── */
function deleteSlot(id) {
  let slots = getSlotsData();
  const slot = slots.find(s => s.id === id);
  if (!slot) return;

  const confirmed = window.confirm(`Delete "${slot.name}"?\n\nThis cannot be undone.`);
  if (!confirmed) return;

  slots = slots.filter(s => s.id !== id);
  saveSlotsData(slots);

  // Clear active if deleted
  if (getActiveSlotId() === id) setActiveSlotId(null);

  renderSlotsList();
  showToast(`"${slot.name}" deleted.`, 'info');
}

/* ─────────────────────────────────────────────
   RENAME SLOT
───────────────────────────────────────────── */
function renameSlot(id) {
  const slots = getSlotsData();
  const slot = slots.find(s => s.id === id);
  if (!slot) return;

  const newName = window.prompt('Rename this resume:', slot.name);
  if (newName === null || !newName.trim()) return;

  slot.name = newName.trim();
  saveSlotsData(slots);
  renderSlotsList();
  showToast('Renamed successfully!', 'success');
}

/* ─────────────────────────────────────────────
   AUTO-SAVE ON STATE CHANGES
───────────────────────────────────────────── */
function autoUpdateActiveSlot() {
  const id = getActiveSlotId();
  if (!id) return;
  const slots = getSlotsData();
  const slot = slots.find(s => s.id === id);
  if (!slot) return;
  slot.savedAt = new Date().toISOString();
  slot.preview = buildSlotPreview();
  slot.data    = JSON.parse(JSON.stringify(state));
  saveSlotsData(slots);
}

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  restoreDarkMode();
});
