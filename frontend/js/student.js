// ===== STUDENT DASHBOARD =====
const user = getUser();
if (!user || user.role !== 'student') window.location.href = 'login.html';

document.getElementById('user-name').textContent = user.name;
document.getElementById('user-avatar').textContent = user.name[0].toUpperCase();

let allRecords = [];

async function init() {
  await loadDashboard();
  await loadAttendanceRecords();
  await loadSubjectCards();
  loadProfile();
}

// ── DASHBOARD ──────────────────────────────────────────────────
async function loadDashboard() {
  try {
    const summaries = await apiFetch(`/attendance/summary/${user.id}`);
    const total = summaries.length;
    const avg   = total
      ? (summaries.reduce((a, s) => a + s.attendance_percentage, 0) / total).toFixed(1)
      : 0;
    const low  = summaries.filter(s => s.attendance_percentage < 75).length;
    const safe = total - low;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-avg').textContent   = avg + '%';
    document.getElementById('stat-low').textContent   = low;
    document.getElementById('stat-safe').textContent  = safe;

    const tbody = document.getElementById('dashboard-tbody');
    if (!summaries.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="loading-row">No data yet</td></tr>';
      return;
    }
    tbody.innerHTML = summaries.map(s => `
      <tr>
        <td>${esc(s.subject_id?.name || '–')}</td>
        <td><span class="badge badge-blue">${esc(s.subject_id?.code || '–')}</span></td>
        <td>${esc(s.present_count)}</td>
        <td>${esc(s.total_sessions)}</td>
        <td>
          <div style="display:flex;align-items:center;gap:.5rem">
            <div style="flex:1;background:#e5e7eb;border-radius:99px;height:8px;overflow:hidden;min-width:60px">
              <div style="width:${esc(s.attendance_percentage)}%;height:100%;background:${pctColor(s.attendance_percentage)};border-radius:99px"></div>
            </div>
            <span style="font-weight:600;font-size:.8rem;color:${pctColor(s.attendance_percentage)}">${esc(s.attendance_percentage)}%</span>
          </div>
        </td>
        <td>${s.attendance_percentage >= 75
          ? '<span class="badge badge-green">✓ Eligible</span>'
          : '<span class="badge badge-red">✗ Low</span>'
        }</td>
      </tr>
    `).join('');
  } catch (e) {
    console.error(e);
  }
}

// ── MY ATTENDANCE (records) ─────────────────────────────────────
async function loadAttendanceRecords() {
  try {
    const summaries = await apiFetch(`/attendance/summary/${user.id}`);
    allRecords = await apiFetch('/attendance/my');

    const subjectFilter = document.getElementById('att-subject-filter');
    // Populate subject dropdown
    const existing = [...subjectFilter.options].map(o => o.value);
    summaries.forEach(s => {
      if (s.subject_id && !existing.includes(s.subject_id._id)) {
        const opt = document.createElement('option');
        opt.value = s.subject_id._id;
        opt.textContent = s.subject_id.name;
        subjectFilter.appendChild(opt);
      }
    });

    renderAttendanceTable(allRecords);
  } catch (e) { console.error(e); }
}

function renderAttendanceTable(records) {
  const tbody = document.getElementById('attendance-tbody');
  if (!records.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="loading-row">No records found</td></tr>';
    return;
  }
  tbody.innerHTML = records.map(r => `
    <tr>
      <td>${fmtDate(r.session_id?.session_date)}</td>
      <td>${esc(r.session_id?.subject_id?.name || '–')}</td>
      <td>${esc(r.session_id?.start_time || '–')}</td>
      <td>${esc(r.session_id?.end_time   || '–')}</td>
      <td>${badge(r.status)}</td>
      <td>${esc(r.remarks || '–')}</td>
    </tr>
  `).join('');
}

function filterAttendance() {
  const subj   = document.getElementById('att-subject-filter').value;
  const status = document.getElementById('att-status-filter').value;
  let filtered = allRecords;
  if (subj)   filtered = filtered.filter(r => r.session_id?.subject_id?._id === subj);
  if (status) filtered = filtered.filter(r => r.status === status);
  renderAttendanceTable(filtered);
}

// ── SUBJECTS ───────────────────────────────────────────────────
async function loadSubjectCards() {
  try {
    const summaries = await apiFetch(`/attendance/summary/${user.id}`);
    const grid = document.getElementById('subjects-grid');
    if (!summaries.length) {
      grid.innerHTML = '<p style="color:var(--muted)">No subjects assigned yet.</p>';
      return;
    }
    grid.innerHTML = summaries.map(s => {
      const pct = s.attendance_percentage;
      const col = pctColor(pct);
      return `
        <div class="subject-card">
          <h4>${esc(s.subject_id?.name || 'Unknown')}</h4>
          <div class="subject-code">${esc(s.subject_id?.code || '')} · Semester ${esc(s.semester)}</div>
          <div class="pct-bar"><div class="pct-fill" style="width:${pct}%;background:${col}"></div></div>
          <div class="pct-label" style="color:${col}">${pct}% attendance</div>
          <div style="font-size:.75rem;color:var(--muted);margin-top:.5rem">
            ${esc(s.present_count)} present · ${esc(s.absent_count)} absent · ${esc(s.total_sessions)} total
          </div>
        </div>
      `;
    }).join('');
  } catch (e) { console.error(e); }
}

// ── PROFILE ────────────────────────────────────────────────────
async function loadProfile() {
  try {
    const s = await apiFetch(`/students/${user.id}`);
    document.getElementById('profile-card').innerHTML = `
      <div class="profile-avatar">${esc(s.full_name[0])}</div>
      <div class="profile-name">${esc(s.full_name)}</div>
      <div class="profile-meta">${esc(s.enrollment_no)} · ${esc(s.program_id?.name || '')}</div>
      <div class="profile-details">
        <div class="profile-field"><label>Email</label><p>${esc(s.email)}</p></div>
        <div class="profile-field"><label>Phone</label><p>${esc(s.phone || '–')}</p></div>
        <div class="profile-field"><label>Department</label><p>${esc(s.department_id?.name || '–')}</p></div>
        <div class="profile-field"><label>Semester</label><p>${esc(s.current_semester)}</p></div>
        <div class="profile-field"><label>Batch Year</label><p>${esc(s.batch_year || '–')}</p></div>
        <div class="profile-field"><label>Status</label><p>${badge(s.status)}</p></div>
      </div>
    `;
  } catch (e) { console.error(e); }
}

init();
