// ===== STAFF DASHBOARD =====
const user = getUser();
if (!user || user.role === 'student') window.location.href = 'login.html';

document.getElementById('user-name').textContent  = user.name;
document.getElementById('user-avatar').textContent = user.name[0].toUpperCase();
document.getElementById('role-badge').textContent  = user.role.charAt(0).toUpperCase() + user.role.slice(1);

// Show admin-only nav items
if (user.role === 'admin') {
  document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
}

let allStudents = [];
let currentSessionId = null;
let subjectsCache = [];

async function init() {
  await loadSubjectsCache();
  populateSubjectDropdowns();
  loadDashboard();
  loadSessions();
  loadStudents();
  if (user.role === 'admin') {
    loadStaff();
    loadSubjectsTable();
    loadPrograms();
  }
  // Set today's date on mark attendance
  document.getElementById('att-date').value = new Date().toISOString().split('T')[0];
}

// ── SUBJECTS CACHE ────────────────────────────────────────────
async function loadSubjectsCache() {
  try {
    subjectsCache = await apiFetch('/subjects');
  } catch (e) { console.error(e); }
}

function populateSubjectDropdowns() {
  const selects = ['att-subject-id', 'sess-subject-filter'];
  selects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const placeholder = el.querySelector('option')?.textContent || '';
    el.innerHTML = `<option value="">${placeholder}</option>`;
    subjectsCache.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s._id;
      opt.textContent = `${s.name} (${s.code})`;
      el.appendChild(opt);
    });
  });
}

// ── DASHBOARD ─────────────────────────────────────────────────
async function loadDashboard() {
  try {
    const [students, sessions, lowAtt] = await Promise.all([
      apiFetch('/students'),
      apiFetch('/sessions'),
      apiFetch('/reports/low-attendance?threshold=75'),
    ]);

    document.getElementById('st-students').textContent = students.length;
    document.getElementById('st-subjects').textContent = subjectsCache.length;
    document.getElementById('st-low').textContent      = lowAtt.length;

    const today = new Date().toISOString().split('T')[0];
    const todaySessions = sessions.filter(s => s.session_date?.startsWith(today));
    document.getElementById('st-sessions').textContent = todaySessions.length;

    const tbody = document.getElementById('recent-sessions-tbody');
    const recent = sessions.slice(0, 8);
    tbody.innerHTML = recent.length ? recent.map(s => `
      <tr>
        <td>${fmtDate(s.session_date)}</td>
        <td>${esc(s.subject_id?.name || '–')}</td>
        <td>${esc(s.start_time)} – ${esc(s.end_time)}</td>
        <td>${esc(s.room_no || '–')}</td>
        <td>${badge(s.status)}</td>
        <td>
          ${s.status !== 'completed'
            ? `<button class="btn-sm btn-green" onclick="goMarkSession('${esc(s._id)}')">Mark</button>`
            : '–'
          }
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="loading-row">No sessions yet</td></tr>';
  } catch (e) { console.error(e); }
}

function goMarkSession(sessionId) {
  showSection('mark-attendance', document.querySelector('[onclick*="mark-attendance"]'));
  currentSessionId = sessionId;
  document.getElementById('attendance-sheet').style.display = 'block';
  loadStudentsForSheet();
}

// ── MARK ATTENDANCE ───────────────────────────────────────────
async function createSessionAndLoad() {
  const subject_id   = document.getElementById('att-subject-id').value;
  const session_date = document.getElementById('att-date').value;
  const start_time   = document.getElementById('att-start').value;
  const end_time     = document.getElementById('att-end').value;
  const room_no      = document.getElementById('att-room').value;
  const topic        = document.getElementById('att-topic').value;
  const session_type = document.getElementById('att-type').value;

  if (!subject_id || !session_date || !start_time || !end_time) {
    return alert('Please fill subject, date, start and end time.');
  }

  try {
    const session = await apiFetch('/sessions', {
      method: 'POST',
      body: JSON.stringify({ subject_id, staff_id: user.id, session_date, start_time, end_time, room_no, topic_covered: topic, session_type }),
    });
    currentSessionId = session._id;
    document.getElementById('attendance-sheet').style.display = 'block';
    await loadStudentsForSheet();
  } catch (e) { alert(e.message); }
}

async function loadStudentsForSheet() {
  const tbody = document.getElementById('att-sheet-tbody');
  try {
    const students = await apiFetch('/students');
    tbody.innerHTML = students.map((s, i) => `
      <tr id="row-${esc(s._id)}">
        <td>${i + 1}</td>
        <td>${esc(s.enrollment_no)}</td>
        <td>${esc(s.full_name)}</td>
        <td>
          <select class="att-select present" id="status-${esc(s._id)}" onchange="updateRowColor(this)">
            <option value="present" selected>Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
          </select>
        </td>
        <td><input type="text" placeholder="Remarks (optional)" id="remarks-${esc(s._id)}" style="padding:.3rem .5rem;border:1px solid #e5e7eb;border-radius:6px;font-size:.8rem;width:100%"/></td>
      </tr>
    `).join('');
  } catch (e) { console.error(e); }
}

function updateRowColor(sel) {
  sel.className = 'att-select ' + sel.value;
}

function markAll(status) {
  document.querySelectorAll('[id^="status-"]').forEach(sel => {
    sel.value = status;
    updateRowColor(sel);
  });
}

async function submitAttendance() {
  if (!currentSessionId) return alert('No session selected.');
  const rows = document.querySelectorAll('[id^="status-"]');
  const records = [...rows].map(sel => {
    const studentId = sel.id.replace('status-', '');
    return {
      student_id: studentId,
      status:     sel.value,
      remarks:    document.getElementById('remarks-' + studentId)?.value || '',
    };
  });

  try {
    await apiFetch('/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({ session_id: currentSessionId, records }),
    });
    const msg = document.getElementById('att-submit-msg');
    msg.textContent = `✅ Attendance submitted for ${records.length} students!`;
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 4000);
    loadDashboard();
  } catch (e) { alert(e.message); }
}

// ── SESSIONS ──────────────────────────────────────────────────
async function loadSessions() {
  const subject_id = document.getElementById('sess-subject-filter')?.value;
  const date       = document.getElementById('sess-date-filter')?.value;
  let url = '/sessions?';
  if (subject_id) url += `subject_id=${subject_id}&`;
  if (date)       url += `date=${date}`;

  try {
    const sessions = await apiFetch(url);
    const tbody = document.getElementById('sessions-tbody');
    tbody.innerHTML = sessions.length ? sessions.map(s => `
      <tr>
        <td>${fmtDate(s.session_date)}</td>
        <td>${esc(s.subject_id?.name || '–')} <span class="badge badge-gray">${esc(s.subject_id?.code || '')}</span></td>
        <td>${esc(s.start_time)} – ${esc(s.end_time)}</td>
        <td>${esc(s.room_no || '–')}</td>
        <td>${esc(s.topic_covered || '–')}</td>
        <td>${badge(s.status)}</td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="loading-row">No sessions found</td></tr>';
  } catch (e) { console.error(e); }
}

// ── STUDENTS ──────────────────────────────────────────────────
async function loadStudents() {
  try {
    allStudents = await apiFetch('/students');
    renderStudentsTable(allStudents);
  } catch (e) { console.error(e); }
}

function renderStudentsTable(students) {
  const tbody = document.getElementById('students-tbody');
  tbody.innerHTML = students.length ? students.map(s => `
    <tr>
      <td>${esc(s.enrollment_no)}</td>
      <td>${esc(s.full_name)}</td>
      <td>${esc(s.email)}</td>
      <td>${esc(s.program_id?.name || '–')}</td>
      <td>Sem ${esc(s.current_semester)}</td>
      <td>${badge(s.status)}</td>
    </tr>
  `).join('') : '<tr><td colspan="6" class="loading-row">No students found</td></tr>';
}

function filterStudents() {
  const q = document.getElementById('student-search').value.toLowerCase();
  renderStudentsTable(allStudents.filter(s =>
    s.full_name.toLowerCase().includes(q) || s.enrollment_no.toLowerCase().includes(q)
  ));
}

// ── REPORTS ───────────────────────────────────────────────────
async function loadLowAttendance() {
  const threshold = document.getElementById('report-threshold').value || 75;
  try {
    const results = await apiFetch(`/reports/low-attendance?threshold=${threshold}`);
    const wrap  = document.getElementById('report-table-wrap');
    const tbody = document.getElementById('report-tbody');
    wrap.style.display = 'block';
    tbody.innerHTML = results.length ? results.map(r => `
      <tr>
        <td>${esc(r.student_id?.full_name || '–')}</td>
        <td>${esc(r.student_id?.enrollment_no || '–')}</td>
        <td>${esc(r.subject_id?.name || '–')}</td>
        <td>${esc(r.present_count)}</td>
        <td>${esc(r.total_sessions)}</td>
        <td style="color:${pctColor(r.attendance_percentage)};font-weight:700">${esc(r.attendance_percentage)}%</td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="loading-row">No students below threshold 🎉</td></tr>';
  } catch (e) { alert(e.message); }
}

// ── SUBJECTS (admin) ──────────────────────────────────────────
let programs = [];
async function loadPrograms() {
  try {
    programs = await apiFetch('/subjects/programs');
    const sel = document.getElementById('sub-program');
    if (!sel) return;
    sel.innerHTML = programs.map(p => `<option value="${esc(p._id)}">${esc(p.name)}</option>`).join('');
  } catch (e) { console.error(e); }
}

async function loadSubjectsTable() {
  try {
    const subjects = await apiFetch('/subjects');
    const tbody = document.getElementById('subjects-tbody');
    tbody.innerHTML = subjects.length ? subjects.map(s => `
      <tr>
        <td>${esc(s.name)}</td>
        <td>${esc(s.code)}</td>
        <td>${esc(s.program_id?.name || '–')}</td>
        <td>Sem ${esc(s.semester)}</td>
        <td>${esc(s.credits)}</td>
        <td>${badge(s.type === 'theory' ? 'scheduled' : s.type === 'lab' ? 'present' : 'late')}<span style="display:none">${esc(s.type)}</span>
          <span class="badge badge-blue">${esc(s.type)}</span>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="loading-row">No subjects</td></tr>';
  } catch (e) { console.error(e); }
}

async function addSubject() {
  const body = {
    name:       document.getElementById('sub-name').value,
    code:       document.getElementById('sub-code').value,
    program_id: document.getElementById('sub-program').value,
    semester:   parseInt(document.getElementById('sub-semester').value),
    credits:    parseInt(document.getElementById('sub-credits').value),
    type:       document.getElementById('sub-type').value,
  };
  if (!body.name || !body.code || !body.program_id) return alert('Fill all required fields');

  try {
    await apiFetch('/subjects', { method: 'POST', body: JSON.stringify(body) });
    const msg = document.getElementById('sub-msg');
    msg.textContent = '✅ Subject added!';
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 3000);
    loadSubjectsTable();
    await loadSubjectsCache();
    populateSubjectDropdowns();
  } catch (e) { alert(e.message); }
}

// ── STAFF (admin) ─────────────────────────────────────────────
async function loadStaff() {
  try {
    const staff = await apiFetch('/staff');
    const tbody = document.getElementById('staff-tbody');
    tbody.innerHTML = staff.length ? staff.map(s => `
      <tr>
        <td>${esc(s.employee_id)}</td>
        <td>${esc(s.full_name)}</td>
        <td>${esc(s.email)}</td>
        <td>${esc(s.designation || '–')}</td>
        <td><span class="badge badge-blue">${esc(s.role)}</span></td>
        <td>${esc(s.department_id?.name || '–')}</td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="loading-row">No staff found</td></tr>';
  } catch (e) { console.error(e); }
}

init();
