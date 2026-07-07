const API_BASE = `${window.location.protocol}//${window.location.host}`;

function getToken() {
  return localStorage.getItem('token');
}

async function fetchApi(path, options = {}) {
  const token = getToken();
  const headers = options.headers ? { ...options.headers } : {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  return response;
}

async function initializeAuthUI() {
  const token = getToken();
  if (!token) {
    showLoginButtons();
    return;
  }

  try {
    const res = await fetchApi('/api/usuarios/perfil');
    if (res.ok) {
      const user = await res.json();
      showUserProfile(user);
    } else {
      localStorage.removeItem('token');
      showLoginButtons();
    }
  } catch (err) {
    console.error('Erro ao carregar perfil:', err);
    showLoginButtons();
  }
}

function showUserProfile(user) {
  ['nav-login', 'nav-cadastro', 'mobile-login', 'mobile-cadastro'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const profileMenu = document.getElementById('profile-menu');
  if (profileMenu) profileMenu.classList.remove('hidden');

  const firstName = user?.nome ? user.nome.split(' ')[0] : 'Usuário';
  const profileName = document.getElementById('profile-name');
  if (profileName) profileName.textContent = firstName;

  const profileImg = document.getElementById('profile-img');
  if (profileImg) profileImg.src = 'img/perfil.png';
}

function showLoginButtons() {
  ['nav-login', 'nav-cadastro', 'mobile-login', 'mobile-cadastro'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  });

  const profileMenu = document.getElementById('profile-menu');
  if (profileMenu) profileMenu.classList.add('hidden');
}

document.addEventListener('click', function(e) {
  const profileMenu = document.getElementById('profile-menu');
  const profileDropdown = document.getElementById('profile-dropdown');
  if (!profileMenu || !profileDropdown || profileDropdown.classList.contains('hidden')) {
    return;
  }

  if (!profileMenu.contains(e.target)) {
    profileDropdown.classList.add('hidden');
  }
});

const profileBtn = document.getElementById('profile-btn');
if (profileBtn) {
  profileBtn.addEventListener('click', function() {
    const dropdown = document.getElementById('profile-dropdown');
    if (dropdown) dropdown.classList.toggle('hidden');
  });
}

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', function() {
    localStorage.removeItem('token');
    showLoginButtons();
    window.location.href = 'index.html';
  });
}

window.addEventListener('load', initializeAuthUI);
