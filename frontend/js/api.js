// ===== SHARED API HELPER =====
const API = '/api';

// Use on every value placed inside HTML, so typed text can't run as code
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function getToken() { return localStorage.getItem('token'); }
function getUser()  { return JSON.parse(localStorage.getItem('user') || 'null'); }

async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (res.status === 401 && token) return logout();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function logout() {
  localStorage.clear();
  window.location.href = 'login.html';
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function showSection(name, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('active');
  if (el) el.classList.add('active');
  document.getElementById('page-title').textContent =
    el ? el.textContent.trim() : name;
  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');
}

function badge(status) {
  const map = {
    present: 'badge-green', absent: 'badge-red', late: 'badge-amber',
    completed: 'badge-blue', scheduled: 'badge-gray', cancelled: 'badge-red',
    active: 'badge-green', alumni: 'badge-blue', dropped: 'badge-gray',
  };
  return `<span class="badge ${map[status] || 'badge-gray'}">${esc(status)}</span>`;
}

function fmtDate(d) {
  if (!d) return '–';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function pctColor(p) {
  if (p >= 75) return '#22c55e';
  if (p >= 60) return '#f59e0b';
  return '#ef4444';
}
