const PET_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23E9D5FF' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%237C3AED' font-family='sans-serif' font-size='18'%3EPet%3C/text%3E%3C/svg%3E";

function formatSexo(sexo) {
  if (sexo === 'MACHO') return 'Macho';
  if (sexo === 'FEMEA') return 'Fêmea';
  return sexo || '';
}

function formatEspecie(especie) {
  if (especie === 'CACHORRO') return 'Cachorro';
  if (especie === 'GATO') return 'Gato';
  return especie || '';
}

function formatPorte(porte) {
  const map = { PEQUENO: 'Pequeno', MEDIO: 'Médio', GRANDE: 'Grande' };
  return map[porte] || porte || '';
}

function formatIdade(idadeMeses) {
  if (idadeMeses == null) return 'Idade não informada';
  if (idadeMeses < 12) {
    return `${idadeMeses} ${idadeMeses === 1 ? 'mês' : 'meses'}`;
  }
  const anos = Math.floor(idadeMeses / 12);
  const meses = idadeMeses % 12;
  if (meses === 0) return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  return `${anos} ${anos === 1 ? 'ano' : 'anos'} • ${meses} ${meses === 1 ? 'mês' : 'meses'}`;
}

function getPetImageUrl(foto) {
  if (!foto) return PET_PLACEHOLDER;
  if (foto.startsWith('http') || foto.startsWith('data:')) return foto;
  if (foto.startsWith('/')) return foto;
  if (foto.startsWith('img/')) return foto;
  return `img/${foto}`;
}

function isCachorro(especie) {
  return especie === 'CACHORRO';
}

function buildPetCardHtml(pet, options = {}) {
  const { showAdopt = false, carousel = false } = options;
  const badgeClass = isCachorro(pet.especie) ? 'bg-orange-500' : 'bg-purple-600';
  const wrapperClass = carousel
    ? 'flex-shrink-0 w-56 bg-white rounded-2xl shadow-md overflow-hidden snap-start'
    : 'bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition';
  const imgUrl = getPetImageUrl(pet.foto_principal);
  const especieLabel = formatEspecie(pet.especie);
  const sexoIdade = `${formatSexo(pet.sexo)} • ${formatIdade(pet.idade_meses)}`;
  const porteBadge = pet.porte
    ? `<span class="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded mt-2">${formatPorte(pet.porte)}</span>`
    : '';

  const adoptBtn = showAdopt
    ? `<button type="button" class="bg-purple-600 text-white px-4 py-2 rounded-full font-semibold hover:bg-purple-700 adopt-btn" data-pet-id="${pet.id}" data-pet="${pet.nome}">Adotar</button>`
    : '';

  const actionsRow = showAdopt
    ? `<div class="mt-3 flex items-center justify-between">
         <span class="text-purple-600 text-sm font-semibold">${pet.raca || 'Ver detalhes'}</span>
         ${adoptBtn}
       </div>`
    : `<a href="pets.html" class="text-purple-600 text-sm font-semibold hover:text-purple-700 flex items-center mt-2">
         Saiba mais
         <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
         </svg>
       </a>`;

  return `
    <article class="${wrapperClass}" data-pet-id="${pet.id}">
      <div class="relative">
        <img src="${imgUrl}" alt="${pet.nome}" class="w-full h-48 object-cover" loading="lazy"
             onerror="this.onerror=null;this.src='${PET_PLACEHOLDER}'">
        <span class="absolute bottom-3 left-3 ${badgeClass} text-white text-xs px-3 py-1 rounded-full">${especieLabel}</span>
      </div>
      <div class="p-4">
        <h3 class="font-bold text-gray-800">${pet.nome}</h3>
        <p class="text-sm text-gray-500">${sexoIdade}</p>
        ${!showAdopt ? '' : porteBadge}
        ${actionsRow}
      </div>
    </article>
  `;
}

async function loadPetsFromApi(filters = {}) {
  const params = new URLSearchParams();
  if (filters.especie) params.set('especie', filters.especie);
  if (filters.sexo) params.set('sexo', filters.sexo);
  if (filters.porte) params.set('porte', filters.porte);

  const query = params.toString();
  const path = query ? `/api/pets?${query}` : '/api/pets';
  const res = await fetchApi(path);
  if (!res.ok) throw new Error(`Erro ao carregar pets (${res.status})`);
  return res.json();
}

function renderPetCards(container, pets, options = {}) {
  if (!container) return;
  if (!pets.length) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = pets.map((pet) => buildPetCardHtml(pet, options)).join('');
}

async function initFeaturedPets() {
  const container = document.getElementById('featured-pets');
  const loading = document.getElementById('featured-pets-loading');
  const empty = document.getElementById('featured-pets-empty');
  if (!container) return;

  try {
    const pets = await loadPetsFromApi();
    if (loading) loading.classList.add('hidden');
    if (!pets.length) {
      if (empty) empty.classList.remove('hidden');
      return;
    }
    renderPetCards(container, pets.slice(0, 5), { carousel: true, showAdopt: false });
  } catch (err) {
    console.error(err);
    if (loading) {
      loading.textContent = 'Não foi possível carregar os pets. Verifique se o servidor está rodando.';
    }
  }
}

const PET_NAME_TO_ID = new Map();

function bindAdoptButtons(root = document) {
  root.querySelectorAll('.adopt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const petId = btn.dataset.petId || '';
      showInlineAdoptForm(petId, btn);
    });
  });
}

async function showInlineAdoptForm(petIdentifier, clickedBtn = null) {
  const section = document.getElementById('inline-adopt-section');
  const petIdInput = document.getElementById('inline-pet-id');
  if (!section || !petIdInput) return;

  let petId =
    petIdentifier && !Number.isNaN(parseInt(petIdentifier, 10))
      ? parseInt(petIdentifier, 10)
      : '';
  let petNameFallback = !petId && petIdentifier ? String(petIdentifier).trim() : '';

  if (!petId && clickedBtn) {
    petNameFallback = (clickedBtn.dataset.pet || '').trim();
    if (!petNameFallback) {
      const card = clickedBtn.closest('[data-pet-id]');
      const h3 = card ? card.querySelector('h3') : null;
      if (h3) petNameFallback = h3.textContent.trim();
    }
    const mappedId = PET_NAME_TO_ID.get(petNameFallback.toLowerCase());
    if (mappedId) petId = mappedId;
  }

  if (!petId && clickedBtn?.dataset.petId) {
    petId = parseInt(clickedBtn.dataset.petId, 10);
  }

  petIdInput.value = petId || '';
  const petNameInput = document.getElementById('inline-pet-name');
  if (petNameInput) petNameInput.value = petNameFallback;

  const title = document.getElementById('inline-modal-title');
  if (title) {
    title.textContent = petId
      ? `Formulário de adoção — ${petNameFallback || `pet #${petId}`}`
      : 'Formulário de adoção';
  }

  section.classList.remove('hidden');
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const firstInput = section.querySelector('input[name="nome"]');
  if (firstInput) firstInput.focus();
}

function hideInlineAdoptForm() {
  const section = document.getElementById('inline-adopt-section');
  if (section) section.classList.add('hidden');
}

function saveOfflineAdoption(obj) {
  try {
    const key = 'offline_adocoes';
    const cur = JSON.parse(localStorage.getItem(key) || '[]');
    cur.push(obj);
    localStorage.setItem(key, JSON.stringify(cur));
  } catch (e) {
    console.warn('Não foi possível salvar offline', e);
  }
}

async function sendOfflineAdoptions() {
  try {
    const key = 'offline_adocoes';
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    if (!items.length) return;

    const token = localStorage.getItem('token');
    const remaining = [];

    for (const it of items) {
      try {
        const res = await fetchApi('/api/adocoes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
          body: JSON.stringify({
            pet_id: it.pet_id ? parseInt(it.pet_id, 10) : null,
            observacoes: it.observacoes || null,
          }),
        });
        if (!res || !res.ok) remaining.push(it);
      } catch (_err) {
        remaining.push(it);
      }
    }
    localStorage.setItem(key, JSON.stringify(remaining));
  } catch (e) {
    console.warn('sendOfflineAdoptions erro', e);
  }
}

function initAdoptionForm() {
  const form = document.getElementById('inline-adopt-form');
  if (!form) return;

  document.getElementById('inline-close')?.addEventListener('click', hideInlineAdoptForm);
  document.getElementById('inline-cancel-btn')?.addEventListener('click', hideInlineAdoptForm);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let petIdVal = document.getElementById('inline-pet-id')?.value;
    const petNameVal = (document.getElementById('inline-pet-name')?.value || '').trim();

    if (!petIdVal || Number.isNaN(parseInt(petIdVal, 10))) {
      if (petNameVal) {
        const mapped = PET_NAME_TO_ID.get(petNameVal.toLowerCase());
        if (mapped) {
          petIdVal = String(mapped);
        }
      }
    }

    const observacoes = document.getElementById('inline-observacoes')?.value || null;

    if (!petIdVal) {
      alert('Erro: pet não identificado. Tente novamente ou contate a ONG.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      if (confirm('Você precisa estar logado para solicitar a adoção. Deseja fazer login agora?')) {
        window.location.href = 'login.html';
      }
      return;
    }

    try {
      const res = await fetchApi('/api/adocoes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pet_id: parseInt(petIdVal, 10), observacoes }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        alert('Pedido de adoção enviado com sucesso!');
        form.reset();
        hideInlineAdoptForm();
      } else if (res.status === 401) {
        alert('Sessão expirada. Faça login novamente.');
        window.location.href = 'login.html';
      } else {
        alert(data.message || 'Não foi possível enviar o pedido.');
      }
    } catch (err) {
      console.error(err);
      saveOfflineAdoption({ pet_id: petIdVal, observacoes, timestamp: Date.now() });
      alert('Sem conexão: pedido salvo localmente e será enviado quando houver conexão.');
      form.reset();
      hideInlineAdoptForm();
    }
  });

  window.addEventListener('online', sendOfflineAdoptions);
  window.addEventListener('load', sendOfflineAdoptions);
}

async function applyPetsPageFilters() {
  const grid = document.getElementById('pets-grid');
  const countEl = document.getElementById('pets-count-num');
  const loading = document.getElementById('pets-loading');
  const empty = document.getElementById('pets-empty');

  const filters = {};

  const tipoAtivo = document.querySelector('[data-filter-tipo].ring-2');
  if (tipoAtivo?.dataset.filterTipo) filters.especie = tipoAtivo.dataset.filterTipo;

  const sexoAtivo = document.querySelector('[data-filter-sexo].ring-2');
  if (sexoAtivo?.dataset.filterSexo) filters.sexo = sexoAtivo.dataset.filterSexo;

  const porteChecks = document.querySelectorAll('[data-filter-porte]:checked');
  if (porteChecks.length === 1) {
    filters.porte = porteChecks[0].dataset.filterPorte;
  }

  if (loading) loading.classList.remove('hidden');
  if (empty) empty.classList.add('hidden');

  try {
    const pets = await loadPetsFromApi(filters);
    PET_NAME_TO_ID.clear();
    pets.forEach((p) => PET_NAME_TO_ID.set(String(p.nome).trim().toLowerCase(), p.id));

    const loggedIn = !!(localStorage.getItem('token') && localStorage.getItem('miaudoteUser'));
    renderPetCards(grid, pets, { showAdopt: loggedIn });
    bindAdoptButtons(grid);

    if (countEl) countEl.textContent = String(pets.length);
    if (!pets.length && empty) empty.classList.remove('hidden');
  } catch (err) {
    console.error(err);
    if (grid) grid.innerHTML = '';
    if (empty) {
      empty.textContent = 'Erro ao carregar pets. Verifique se o servidor e o banco estão ativos.';
      empty.classList.remove('hidden');
    }
  } finally {
    if (loading) loading.classList.add('hidden');
  }
}

function setFilterButtonActive(btn, groupSelector) {
  document.querySelectorAll(groupSelector).forEach((el) => {
    el.classList.remove('ring-2', 'ring-purple-600', 'bg-purple-600', 'text-white', 'border-purple-600');
    el.classList.add('bg-white', 'border-gray-300', 'text-gray-700');
  });
  btn.classList.add('ring-2', 'ring-purple-600', 'bg-purple-600', 'text-white');
  btn.classList.remove('bg-white', 'border-gray-300', 'text-gray-700');
}

function initPetsPage() {
  const grid = document.getElementById('pets-grid');
  if (!grid) return;

  initAdoptionForm();

  document.querySelectorAll('[data-filter-tipo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.filterTipo === '') {
        document.querySelectorAll('[data-filter-tipo]').forEach((el) => {
          el.classList.remove('ring-2', 'ring-purple-600', 'bg-purple-600', 'text-white');
          el.classList.add('bg-white', 'border', 'border-gray-300', 'text-gray-700');
        });
        btn.classList.add('bg-purple-600', 'text-white');
        btn.classList.remove('bg-white', 'border-gray-300', 'text-gray-700');
      } else {
        setFilterButtonActive(btn, '[data-filter-tipo]');
      }
      applyPetsPageFilters();
    });
  });

  document.querySelectorAll('[data-filter-sexo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.filterSexo === '') {
        document.querySelectorAll('[data-filter-sexo]').forEach((el) => {
          el.classList.remove('ring-2', 'ring-purple-600', 'bg-purple-600', 'text-white');
          el.classList.add('bg-white', 'border', 'border-gray-300', 'text-gray-700');
        });
        btn.classList.add('bg-purple-600', 'text-white');
      } else {
        setFilterButtonActive(btn, '[data-filter-sexo]');
      }
      applyPetsPageFilters();
    });
  });

  document.querySelectorAll('[data-filter-porte]').forEach((input) => {
    input.addEventListener('change', () => {
      const allCheckbox = document.querySelector('[data-filter-porte=""]');
      if (input.dataset.filterPorte === '') {
        if (input.checked) {
          document.querySelectorAll('[data-filter-porte]:not([data-filter-porte=""])').forEach((el) => {
            el.checked = false;
          });
        }
      } else if (input.checked && allCheckbox) {
        allCheckbox.checked = false;
      }

      const anySpecific = document.querySelectorAll('[data-filter-porte]:checked:not([data-filter-porte=""])');
      if (!anySpecific.length && allCheckbox) allCheckbox.checked = true;

      applyPetsPageFilters();
    });
  });

  document.getElementById('apply-filters-btn')?.addEventListener('click', applyPetsPageFilters);
  document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
    document.querySelectorAll('[data-filter-porte]').forEach((el) => {
      el.checked = el.dataset.filterPorte === '';
    });
    document.querySelectorAll('[data-filter-tipo]').forEach((el, i) => {
      el.classList.toggle('bg-purple-600', i === 0);
      el.classList.toggle('text-white', i === 0);
      el.classList.toggle('bg-white', i !== 0);
      el.classList.toggle('border-gray-300', i !== 0);
      el.classList.toggle('text-gray-700', i !== 0);
    });
    document.querySelectorAll('[data-filter-sexo]').forEach((el, i) => {
      el.classList.toggle('bg-purple-600', i === 0);
      el.classList.toggle('text-white', i === 0);
      el.classList.toggle('bg-white', i !== 0);
      el.classList.toggle('border-gray-300', i !== 0);
      el.classList.toggle('text-gray-700', i !== 0);
    });
    applyPetsPageFilters();
  });

  applyPetsPageFilters();
}
