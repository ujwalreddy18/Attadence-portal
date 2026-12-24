// ===== LOGIN PAGE =====
let currentRole = 'student';

function setRole(role, el) {
  currentRole = role;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  const err = document.getElementById('error-msg');
  err.classList.add('hidden');
  btn.textContent = 'Logging in...';
  btn.disabled = true;

  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email:    document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        role:     currentRole,
      }),
    });

    localStorage.setItem('token', data.token);
    localStorage.setItem('user',  JSON.stringify(data.user));

    const role = data.user.role;
    if (role === 'student') {
      window.location.href = 'student.html';
    } else {
      window.location.href = 'staff.html';
    }
  } catch (ex) {
    err.textContent = ex.message;
    err.classList.remove('hidden');
    btn.textContent = 'Login';
    btn.disabled = false;
  }
}

// Redirect if already logged in
(function () {
  const user = getUser();
  if (user) {
    window.location.href = user.role === 'student' ? 'student.html' : 'staff.html';
  }
})();
