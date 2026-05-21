/* ============================================================
   BRASA & SAL — CARDAPIO.JS
   ============================================================ */

'use strict';

let CARDAPIO_DATA = null;
let filtroAtivo   = 'todos';
let ordenacao     = 'relevancia';
let termoBusca    = '';

// ─── LOAD DATA ───────────────────────────────────────────────
async function loadCardapio() {
  try {
    const res  = await fetch('../data/cardapio.json');
    const data = await res.json();
    CARDAPIO_DATA = data;
    return data;
  } catch (err) {
    console.error('Erro ao carregar cardápio:', err);
    return null;
  }
}

async function loadCardapioFromRoot() {
  try {
    const res  = await fetch('data/cardapio.json');
    const data = await res.json();
    CARDAPIO_DATA = data;
    return data;
  } catch {
    return loadCardapio();
  }
}

// ─── BADGE LABEL MAP ─────────────────────────────────────────
const BADGE_MAP = {
  'mais-pedido': { label: '🔥 Mais Pedido', cls: 'badge--mais-pedido' },
  'novo':        { label: '⭐ Novo',        cls: 'badge--novo' },
  'oferta':      { label: '💰 Oferta',      cls: 'badge--oferta' },
};

// ─── TAG LABEL MAP ───────────────────────────────────────────
const TAG_LABELS = {
  'sem-gluten':     'Sem Glúten',
  'vegano':         'Vegano',
  'vegetariano':    'Vegetariano',
  'picante':        'Picante 🌶',
  'regional':       'Regional',
  'proteina':       'Proteína',
  'serve-2':        'Serve 2',
  'serve-3':        'Serve 3',
  'premium':        'Premium',
  'natural':        'Natural',
  'frutos-do-mar':  'Frutos do Mar',
  'bebida-alcoolica':'Bebida Alcoólica',
};

// ─── HIGHLIGHT SEARCH TERM ──────────────────────────────────
function highlight(text, term) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(${escaped})`, 'gi');
  return text.replace(re, '<mark class="search-highlight">$1</mark>');
}

// ─── RENDER ITEM CARD ────────────────────────────────────────
function renderItemCard(item, catId, term = '') {
  const badge     = item.badge ? BADGE_MAP[item.badge] : null;
  const esgotado  = !item.disponivel;
  const tagHtml   = item.tags.slice(0, 3).map(t => `
    <span class="item-tag ${t}">${TAG_LABELS[t] || t}</span>
  `).join('');

  const preco     = `R$ ${item.preco.toFixed(2).replace('.', ',')}`;
  const precoOrig = item.precoOriginal
    ? `R$ ${item.precoOriginal.toFixed(2).replace('.', ',')}` : '';

  const gradient = window.getCatGradient ? getCatGradient(catId) : '#8B1A1A';
  const emoji    = window.getCatEmoji   ? getCatEmoji(catId)    : '🍽️';

  const nomeHL = highlight(item.nome, term);
  const descHL = highlight(item.descricao, term);

  // Store item data on card element; buttons use data-id + JS delegation
  const addBtnHTML = esgotado
    ? `<button class="add-btn" disabled>Esgotado</button>`
    : `
      <button class="add-btn" data-action="add">+ Adicionar</button>
      <div class="item-qty-ctrl">
        <button class="item-qty-btn" data-action="dec">−</button>
        <span class="item-qty-num">0</span>
        <button class="item-qty-btn" data-action="inc">+</button>
      </div>
    `;

  const safeItemData = encodeURIComponent(JSON.stringify({ id: item.id, nome: item.nome, preco: item.preco, categoriaId: catId }));

  return `
    <div class="item-card stagger-item ${esgotado ? 'esgotado' : ''}" data-item-id="${item.id}" data-item="${safeItemData}">
      <div class="item-card-img">
        <div class="item-img-placeholder" style="background:${gradient}">${emoji}</div>
        ${badge ? `<div class="item-badge-abs"><span class="badge ${badge.cls}">${badge.label}</span></div>` : ''}
        ${esgotado ? `<div class="item-badge-abs"><span class="badge badge--esgotado">Esgotado</span></div>` : ''}
        ${item.tempoEstimado ? `<span class="item-tag-abs">⏱ ${item.tempoEstimado}</span>` : ''}
      </div>
      <div class="item-card-body">
        <div class="item-tags">${tagHtml}</div>
        <h3 class="item-name">${nomeHL}</h3>
        <p class="item-desc">${descHL}</p>
        <div class="item-meta">
          <div class="item-price-wrap">
            ${precoOrig ? `<span class="item-price-original">${precoOrig}</span>` : ''}
            <span class="item-price">${preco}</span>
          </div>
        </div>
        <div class="item-actions">${addBtnHTML}</div>
      </div>
    </div>
  `;
}

// ─── FILTER & SORT ITEMS ─────────────────────────────────────
function filtrarItems(items) {
  let result = [...items];

  // Busca
  if (termoBusca) {
    const t = termoBusca.toLowerCase();
    result = result.filter(i =>
      i.nome.toLowerCase().includes(t) ||
      i.descricao.toLowerCase().includes(t) ||
      i.tags.some(tag => tag.includes(t))
    );
  }

  // Filtro rápido
  switch (filtroAtivo) {
    case 'vegano':    result = result.filter(i => i.tags.includes('vegano')); break;
    case 'sem-gluten': result = result.filter(i => i.tags.includes('sem-gluten')); break;
    case 'promocao':  result = result.filter(i => i.badge === 'oferta' || i.precoOriginal); break;
    case 'disponivel': result = result.filter(i => i.disponivel); break;
  }

  // Ordenação
  switch (ordenacao) {
    case 'menor-preco': result.sort((a, b) => a.preco - b.preco); break;
    case 'maior-preco': result.sort((a, b) => b.preco - a.preco); break;
    default: break; // relevância = ordem original
  }

  return result;
}

// ─── RENDER ALL CATEGORIES ───────────────────────────────────
function renderCategorias() {
  const container = document.getElementById('cardapio-categorias');
  if (!container || !CARDAPIO_DATA) return;

  let totalVisible = 0;
  const html = CARDAPIO_DATA.categorias.map(cat => {
    const items = filtrarItems(cat.itens);
    if (items.length === 0) return '';
    totalVisible += items.length;

    const cardsHtml = items.map(item => renderItemCard(item, cat.id, termoBusca)).join('');

    return `
      <section class="cardapio-section" id="cat-${cat.id}">
        <div class="cardapio-section-header">
          <span class="cardapio-section-emoji">${cat.emoji}</span>
          <h2 class="cardapio-section-title">${cat.nome}</h2>
          <span class="cardapio-section-count">${items.length} ${items.length === 1 ? 'item' : 'itens'}</span>
        </div>
        <div class="items-grid">${cardsHtml}</div>
      </section>
    `;
  }).join('');

  if (totalVisible === 0) {
    container.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>Nenhum resultado para "${termoBusca}"</h3>
        <p>Tente outra busca ou <button onclick="window.CardapioUI.clearSearch()" style="color:var(--color-primary);font-weight:600;cursor:pointer;background:none;border:none;font-size:inherit">limpar os filtros</button></p>
      </div>
    `;
  } else {
    container.innerHTML = html;
  }

  // Sync item buttons with cart state
  if (window.Carrinho) {
    setTimeout(() => {
      // Call updateUI via internal method
      const updateFn = window.Carrinho.updateUI || (() => {
        document.querySelectorAll('[data-item-id]').forEach(card => {
          const id  = card.dataset.itemId;
          const qty = window.Carrinho.getQty(id);
          const addBtn  = card.querySelector('.add-btn');
          const qtyCtrl = card.querySelector('.item-qty-ctrl');
          const qtyNum  = card.querySelector('.item-qty-num');
          if (addBtn && qtyCtrl) {
            if (qty > 0) {
              addBtn.style.display = 'none';
              qtyCtrl.classList.add('visible');
              if (qtyNum) qtyNum.textContent = qty;
            } else {
              addBtn.style.display = '';
              qtyCtrl.classList.remove('visible');
            }
          }
        });
      });
      updateFn();
    }, 50);
  }

  // Stagger animation
  requestAnimationFrame(() => {
    document.querySelectorAll('.stagger-item').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 60);
    });
  });
}

// ─── INIT TABS ───────────────────────────────────────────────
function initTabs() {
  const tabs = document.querySelectorAll('.cat-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const catId  = tab.dataset.cat;
      const target = document.getElementById(`cat-${catId}`);
      if (target) {
        const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
        const offset  = 180;
        window.scrollTo({ top: target.offsetTop - headerH - offset, behavior: 'smooth' });
      }

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Scroll tab into view
      tab.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
    });
  });
}

// ─── INIT SEARCH ─────────────────────────────────────────────
function initSearch() {
  const input    = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');
  if (!input) return;

  input.addEventListener('input', () => {
    termoBusca = input.value.trim();
    if (clearBtn) clearBtn.classList.toggle('visible', termoBusca.length > 0);
    renderCategorias();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      termoBusca  = '';
      clearBtn.classList.remove('visible');
      input.focus();
      renderCategorias();
    });
  }
}

// ─── INIT FILTERS ────────────────────────────────────────────
function initFilters() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filtroAtivo = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCategorias();
    });
  });
}

// ─── INIT SORT ───────────────────────────────────────────────
function initSort() {
  const select = document.getElementById('sort-select');
  if (!select) return;
  select.addEventListener('change', () => {
    ordenacao = select.value;
    renderCategorias();
  });
}

// ─── INIT TABS NAV (build from JSON) ────────────────────────
function buildTabsNav() {
  const nav = document.getElementById('cats-nav-inner');
  if (!nav || !CARDAPIO_DATA) return;

  nav.innerHTML = CARDAPIO_DATA.categorias.map((cat, i) => `
    <button class="cat-tab ${i === 0 ? 'active' : ''}" data-cat="${cat.id}">
      ${cat.emoji} ${cat.nome}
    </button>
  `).join('');
}

// ─── PUBLIC API ──────────────────────────────────────────────
window.CardapioUI = {
  clearSearch: () => {
    const input = document.getElementById('search-input');
    if (input) { input.value = ''; }
    termoBusca  = '';
    filtroAtivo = 'todos';
    ordenacao   = 'relevancia';
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    const todosBtn = document.querySelector('.filter-btn[data-filter="todos"]');
    if (todosBtn) todosBtn.classList.add('active');
    renderCategorias();
  },
  refresh: renderCategorias,
};

// ─── EVENT DELEGATION for card buttons ──────────────────────
function initCardDelegation() {
  const container = document.getElementById('cardapio-categorias');
  if (!container) return;

  container.addEventListener('click', e => {
    const btn  = e.target.closest('[data-action]');
    if (!btn) return;
    const card = btn.closest('[data-item-id]');
    if (!card) return;

    const id     = card.dataset.itemId;
    const action = btn.dataset.action;

    if (action === 'add') {
      const raw = card.dataset.item;
      if (!raw) return;
      try {
        const itemData = JSON.parse(decodeURIComponent(raw));
        window.Carrinho.addItem(itemData);
      } catch {}
    } else if (action === 'inc') {
      window.Carrinho.addOne(id);
    } else if (action === 'dec') {
      window.Carrinho.removeOne(id);
    }
  });
}

// ─── INIT ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  const data = await loadCardapioFromRoot();
  if (!data) {
    const container = document.getElementById('cardapio-categorias');
    if (container) {
      container.innerHTML = `<div class="no-results"><div class="no-results-icon">⚠️</div><h3>Erro ao carregar o cardápio</h3><p>Tente recarregar a página</p></div>`;
    }
    return;
  }

  buildTabsNav();
  renderCategorias();
  initTabs();
  initSearch();
  initFilters();
  initSort();
  initCardDelegation();
});
