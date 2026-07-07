(function () {
  const API_BASE = window.location.origin.includes('localhost')
    ? (window.MIAUDOTE_API || `${window.location.protocol}//${window.location.hostname}:3000`)
    : window.location.origin;

  async function localFetchApi(path, options = {}) {
    try {
      const rel = await fetch(path, options);
      if (rel && rel.ok) return rel;
    } catch (_err) {
      // tenta API_BASE
    }
    return fetch(`${API_BASE}${path}`, options);
  }

  function getUserFromStorage() {
    try {
      const raw = localStorage.getItem('miaudoteUser');
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.error('Falha ao ler usuário do localStorage', error);
      return null;
    }
  }

  function saveUserToStorage(user) {
    try {
      localStorage.setItem('miaudoteUser', JSON.stringify(user));
    } catch (error) {
      console.error('Falha ao salvar usuário no localStorage', error);
    }
  }

  function getTokenFromStorage() {
    try {
      return localStorage.getItem('token');
    } catch (error) {
      console.error('Falha ao ler token do localStorage', error);
      return null;
    }
  }

  function saveTokenToStorage(token) {
    try {
      localStorage.setItem('token', token);
    } catch (error) {
      console.error('Falha ao salvar token no localStorage', error);
    }
  }

  function removeStorageItems() {
    try {
      localStorage.removeItem('miaudoteUser');
      localStorage.removeItem('token');
    } catch (error) {
      console.error('Falha ao remover itens do localStorage', error);
    }
  }

  function logoutUser() {
    removeStorageItems();
    window.location.reload();
  }

  function updateHeaderAuth() {
    const user = getUserFromStorage();
    const token = getTokenFromStorage();

    const authButtons = document.getElementById('auth-buttons');
    const authButtonsMobile = document.getElementById('auth-buttons-mobile');
    const userProfile = document.getElementById('user-profile');
    const userProfileMobile = document.getElementById('user-profile-mobile');

    if (user && token) {
      // USUÁRIO LOGADO: Esconde botões de login/cadastro e mostra perfil
      if (authButtons) {
        authButtons.classList.add('hidden');
        authButtons.classList.remove('flex', 'md:flex', 'lg:flex');
      }
      if (authButtonsMobile) {
        authButtonsMobile.classList.add('hidden');
      }

      const displayName = user.name || 'Usuário';
      const avatarUrl = user.avatar || 'img/perfil.png';

      // Desktop Profile & Dropdown
      if (userProfile) {
        userProfile.classList.remove('hidden');
        userProfile.classList.add('md:flex', 'lg:flex');
        userProfile.innerHTML = `
          <div class="relative inline-block text-left">
            <button type="button" id="profile-dropdown-btn" class="flex items-center space-x-2 focus:outline-none cursor-pointer group">
              <img id="profile-avatar" src="${avatarUrl}" alt="Perfil" class="w-10 h-10 rounded-full object-cover shadow-sm group-hover:ring-2 group-hover:ring-purple-500 transition-all">
              <span id="profile-name" class="text-gray-800 font-semibold text-sm group-hover:text-purple-600 transition-colors">${displayName}</span>
              <svg class="w-4 h-4 text-gray-500 transition-transform duration-200" id="profile-dropdown-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
            
            <div id="profile-dropdown-menu" class="hidden absolute right-0 mt-2 w-52 rounded-xl shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 z-50 transition-all duration-200 transform origin-top-right scale-95 opacity-0">
              <div class="py-1">
                <div class="px-4 py-2.5 text-xs text-gray-500 border-b border-gray-100">
                  Entrou como <span class="font-semibold text-gray-700 block truncate">${user.email || ''}</span>
                </div>
                <button id="logout-btn" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 font-medium transition cursor-pointer">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                  </svg>
                  <span>Desconectar</span>
                </button>
              </div>
            </div>
          </div>
        `;

        const dropdownBtn = document.getElementById('profile-dropdown-btn');
        const dropdownMenu = document.getElementById('profile-dropdown-menu');
        const dropdownArrow = document.getElementById('profile-dropdown-arrow');
        const logoutBtn = document.getElementById('logout-btn');

        if (dropdownBtn && dropdownMenu) {
          dropdownBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const isHidden = dropdownMenu.classList.contains('hidden');
            
            if (isHidden) {
              dropdownMenu.classList.remove('hidden');
              setTimeout(() => {
                dropdownMenu.classList.remove('scale-95', 'opacity-0');
                dropdownMenu.classList.add('scale-100', 'opacity-100');
              }, 10);
              if (dropdownArrow) dropdownArrow.classList.add('rotate-180');
            } else {
              dropdownMenu.classList.remove('scale-100', 'opacity-100');
              dropdownMenu.classList.add('scale-95', 'opacity-0');
              if (dropdownArrow) dropdownArrow.classList.remove('rotate-180');
              setTimeout(() => {
                dropdownMenu.classList.add('hidden');
              }, 200);
            }
          });

          document.addEventListener('click', function (e) {
            if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
              dropdownMenu.classList.remove('scale-100', 'opacity-100');
              dropdownMenu.classList.add('scale-95', 'opacity-0');
              if (dropdownArrow) dropdownArrow.classList.remove('rotate-180');
              setTimeout(() => {
                dropdownMenu.classList.add('hidden');
              }, 200);
            }
          });
        }

        if (logoutBtn) {
          logoutBtn.addEventListener('click', logoutUser);
        }
      }

      // Mobile Profile & Logout
      if (userProfileMobile) {
        userProfileMobile.classList.remove('hidden');
        userProfileMobile.classList.add('flex');
        userProfileMobile.innerHTML = `
          <div class="flex items-center space-x-3 border-b border-gray-100 pb-3 mb-2">
            <img id="profile-avatar-mobile" src="${avatarUrl}" alt="Perfil" class="w-10 h-10 rounded-full object-cover">
            <div class="flex flex-col">
              <span id="profile-name-mobile" class="font-semibold text-gray-800">${displayName}</span>
              <span class="text-xs text-gray-500 truncate max-w-[180px]">${user.email || ''}</span>
            </div>
          </div>
          <button id="logout-btn-mobile" class="text-left text-sm text-red-600 font-semibold flex items-center space-x-2 py-1.5 cursor-pointer">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            <span>Desconectar</span>
          </button>
        `;

        const logoutBtnMobile = document.getElementById('logout-btn-mobile');
        if (logoutBtnMobile) {
          logoutBtnMobile.addEventListener('click', logoutUser);
        }
      }
    } else {
      // USUÁRIO NÃO LOGADO: Mostra botões de login/cadastro e esconde perfil
      if (authButtons) {
        authButtons.classList.remove('hidden');
        authButtons.classList.add('md:flex', 'lg:flex');
      }
      if (authButtonsMobile) {
        authButtonsMobile.classList.remove('hidden');
      }
      
      if (userProfile) {
        userProfile.classList.add('hidden');
        userProfile.classList.remove('flex', 'md:flex', 'lg:flex');
        userProfile.innerHTML = '';
      }
      if (userProfileMobile) {
        userProfileMobile.classList.add('hidden');
        userProfileMobile.classList.remove('flex');
        userProfileMobile.innerHTML = '';
      }
    }
  }

  function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    const errorMsgDiv = document.getElementById('error-message');
    const errorTextSpan = document.getElementById('error-text');

    function showError(msg) {
      if (errorMsgDiv && errorTextSpan) {
        errorTextSpan.textContent = msg;
        errorMsgDiv.classList.remove('hidden');
      }
      alert(msg); // Exibe alerta nativo do JS para erros
    }

    function hideError() {
      if (errorMsgDiv) {
        errorMsgDiv.classList.add('hidden');
      }
    }

    loginForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      hideError();

      const emailInput = document.getElementById('email');
      const senhaInput = document.getElementById('senha');

      const email = emailInput?.value?.trim();
      const senha = senhaInput?.value;

      if (!email || !senha) {
        showError('Por favor, preencha todos os campos.');
        return;
      }

      try {
        const fetchFn = typeof fetchApi === 'function' ? fetchApi : localFetchApi;
        const response = await fetchFn('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, senha })
        });

        const data = await response.json();

        if (!response.ok) {
          showError(data.message || 'E-mail ou senha inválidos.');
          return;
        }

        // Alerta nativo de sucesso no login
        alert('Login realizado com sucesso!');

        saveTokenToStorage(data.token);

        const user = {
          name: data.user.nome + (data.user.sobrenome ? ' ' + data.user.sobrenome : ''),
          email: data.user.email,
          avatar: data.user.foto_perfil || 'img/perfil.png',
          tipo_usuario: data.user.tipo_usuario
        };
        saveUserToStorage(user);

        window.location.href = 'index.html';
      } catch (error) {
        console.error('Erro ao fazer login:', error);
        showError('Erro ao se conectar com o servidor. Verifique sua conexão.');
      }
    });
  }

  function setupRegisterForm() {
    const registerForm = document.getElementById('cadastroForm');
    if (!registerForm) return;

    const errorMsgDiv = document.getElementById('error-message');
    const errorTextSpan = document.getElementById('error-text');

    function showError(msg) {
      if (errorMsgDiv && errorTextSpan) {
        errorTextSpan.textContent = msg;
        errorMsgDiv.classList.remove('hidden');
      }
      alert(msg); // Exibe alerta nativo do JS para erros
    }

    function hideError() {
      if (errorMsgDiv) {
        errorMsgDiv.classList.add('hidden');
      }
    }

    registerForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      hideError();

      const firstName = document.getElementById('nome')?.value?.trim();
      const lastName = document.getElementById('sobrenome')?.value?.trim();
      const email = document.getElementById('email')?.value?.trim();
      const telefone = document.getElementById('telefone')?.value?.trim();
      const senha = document.getElementById('senha')?.value;
      const confirmarSenha = document.getElementById('confirmarSenha')?.value;

      if (!firstName || !email || !senha) {
        showError('Por favor, preencha todos os campos obrigatórios.');
        return;
      }

      if (senha !== confirmarSenha) {
        showError('As senhas não coincidem.');
        return;
      }

      try {
        const fetchFn = typeof fetchApi === 'function' ? fetchApi : localFetchApi;
        const response = await fetchFn('/api/auth/cadastro', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: firstName,
            sobrenome: lastName,
            email,
            telefone: telefone || null,
            senha
          })
        });

        const data = await response.json();

        if (!response.ok) {
          showError(data.message || 'Erro ao realizar cadastro.');
          return;
        }

        // Alerta nativo de sucesso no cadastro e redirecionamento direto para a tela de login
        alert('Cadastro realizado com sucesso! Faça login para continuar.');
        window.location.href = 'login.html';
        
      } catch (error) {
        console.error('Erro ao cadastrar:', error);
        showError('Erro ao se conectar com o servidor. Verifique sua conexão.');
      }
    });
  }

  function initHeaderAuth() {
    updateHeaderAuth();
    setupLoginForm();
    setupRegisterForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeaderAuth);
  } else {
    initHeaderAuth();
  }

  // Expor utilitários globalmente (caso outros scripts precisem)
  window.getUserFromStorage = getUserFromStorage;
  window.saveUserToStorage = saveUserToStorage;
  window.getTokenFromStorage = getTokenFromStorage;
  window.saveTokenToStorage = saveTokenToStorage;
  window.removeStorageItems = removeStorageItems;
  window.logoutUser = logoutUser;
  window.updateHeaderAuth = updateHeaderAuth;
})();
