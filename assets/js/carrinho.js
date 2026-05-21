/* ============================================================
   BRASA & SAL — CARRINHO.JS
   ============================================================ */

'use strict';

const CART_KEY    = 'brasa-sal-carrinho';
const TAXA_ENTREGA = 5.00;
const FRETE_GRATIS = 80.00;
const PEDIDO_MIN   = 25.00;

// ─── STATE ──────────────────────────────────────────────────
let cart = [];

// ─── STORAGE ────────────────────────────────────────────────
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    cart = raw ? JSON.parse(raw) : [];
  } catch {
    cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {}
}

// ─── CART OPERATIONS ────────────────────────────────────────
function addItem(item) {
  const existing = cart.find(i => i.id === item.id);
  if (existing) {
    existing.quantidade++;
  } else {
    cart.push({ ...item, quantidade: 1 });
  }
  saveCart();
  updateUI();
  animateBadge();
  showToast(`✓ ${item.nome} adicionado ao pedido`, 'success');
}

function removeOne(id) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx === -1) return;
  if (cart[idx].quantidade > 1) {
    cart[idx].quantidade--;
  } else {
    cart.splice(idx, 1);
  }
  saveCart();
  updateUI();
}

function removeItem(id) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx === -1) return;
  const nome = cart[idx].nome;
  cart.splice(idx, 1);
  saveCart();
  updateUI();
  showToast(`Removido: ${nome}`, 'default');
}

function clearCart() {
  cart = [];
  saveCart();
  updateUI();
}

function getQty(id) {
  const item = cart.find(i => i.id === id);
  return item ? item.quantidade : 0;
}

// ─── CALCULATIONS ───────────────────────────────────────────
function calcSubtotal() {
  return cart.reduce((acc, i) => acc + i.preco * i.quantidade, 0);
}

function calcTaxa() {
  const sub = calcSubtotal();
  if (cart.length === 0) return 0;
  return sub >= FRETE_GRATIS ? 0 : TAXA_ENTREGA;
}

function calcTotal() {
  return calcSubtotal() + calcTaxa();
}

function calcQtyTotal() {
  return cart.reduce((acc, i) => acc + i.quantidade, 0);
}

// ─── UI UPDATE ───────────────────────────────────────────────
function updateUI() {
  updateBadges();
  renderCartItems();
  updateTotals();
  updateItemButtons();
  updateFloatCart();
}

function updateBadges() {
  const qty = calcQtyTotal();
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = qty;
    el.classList.toggle('visible', qty > 0);
  });
}

function animateBadge() {
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.classList.remove('just-added');
    void el.offsetWidth; // reflow
    el.classList.add('just-added');
    setTimeout(() => el.classList.remove('just-added'), 400);
  });
}

function updateFloatCart() {
  const fab = document.getElementById('float-cart-mobile');
  if (!fab) return;
  const qty   = calcQtyTotal();
  const total = calcTotal();

  if (qty > 0 && window.innerWidth < 1024) {
    fab.classList.add('visible');
    fab.innerHTML = `🛒 ${qty} ${qty === 1 ? 'item' : 'itens'} — <strong>R$ ${total.toFixed(2).replace('.', ',')}</strong>`;
  } else {
    fab.classList.remove('visible');
  }
}

function renderCartItems() {
  const containers = document.querySelectorAll('.cart-items');
  containers.forEach(container => {
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <strong>Seu carrinho está vazio</strong>
          <p>Adicione itens do cardápio para fazer seu pedido</p>
        </div>
      `;
      return;
    }

    container.innerHTML = cart.map(item => {
      const catId = item.id.split('-')[0] || 'carnes';
      const emoji = window.getCatEmoji ? getCatEmoji(item.categoriaId || catId) : '🍽️';
      const bg    = window.getCatGradient ? getCatGradient(item.categoriaId || catId) : '#8B1A1A';
      const sub   = (item.preco * item.quantidade).toFixed(2).replace('.', ',');

      return `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-item-img" style="background:${bg}">${emoji}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.nome}</div>
            <div class="cart-item-price">R$ ${sub}</div>
            <div class="qty-control">
              <button class="qty-btn" onclick="window.Carrinho.removeOne('${item.id}')">−</button>
              <span class="qty-num">${item.quantidade}</span>
              <button class="qty-btn" onclick="window.Carrinho.addOne('${item.id}')">+</button>
            </div>
          </div>
          <button class="cart-item-remove" onclick="window.Carrinho.removeItem('${item.id}')" title="Remover">✕</button>
        </div>
      `;
    }).join('');
  });
}

function updateTotals() {
  const sub   = calcSubtotal();
  const taxa  = calcTaxa();
  const total = calcTotal();
  const qty   = calcQtyTotal();

  const fmt = v => 'R$ ' + v.toFixed(2).replace('.', ',');

  document.querySelectorAll('.cart-subtotal-val').forEach(el => {
    el.textContent = fmt(sub);
  });
  document.querySelectorAll('.cart-taxa-val').forEach(el => {
    if (taxa === 0 && cart.length > 0) {
      el.innerHTML = '<span style="color:var(--color-success);font-weight:700">Grátis 🎉</span>';
    } else if (cart.length === 0) {
      el.textContent = '—';
    } else {
      el.textContent = fmt(taxa);
    }
  });
  document.querySelectorAll('.cart-total-val').forEach(el => {
    el.textContent = cart.length > 0 ? fmt(total) : '—';
  });

  // Min order warning
  const minNeeded = PEDIDO_MIN - sub;
  document.querySelectorAll('.cart-min-warning').forEach(el => {
    if (cart.length > 0 && sub < PEDIDO_MIN) {
      el.style.display = 'flex';
      el.textContent = `⚠️ Pedido mínimo R$ ${PEDIDO_MIN.toFixed(2).replace('.', ',')}. Faltam R$ ${minNeeded.toFixed(2).replace('.', ',')}`;
    } else {
      el.style.display = 'none';
    }
  });

  // Order button state
  document.querySelectorAll('.cart-order-btn').forEach(btn => {
    const ok = cart.length > 0 && sub >= PEDIDO_MIN;
    btn.disabled = !ok;
    btn.classList.toggle('has-items', ok);
  });
}

function updateItemButtons() {
  // Update counters on cardápio cards
  document.querySelectorAll('[data-item-id]').forEach(card => {
    const id  = card.dataset.itemId;
    const qty = getQty(id);
    const addBtn  = card.querySelector('.add-btn');
    const qtyCtrl = card.querySelector('.item-qty-ctrl');
    const qtyNum  = card.querySelector('.item-qty-num');

    if (addBtn && qtyCtrl) {
      if (qty > 0) {
        addBtn.style.display  = 'none';
        qtyCtrl.classList.add('visible');
        if (qtyNum) qtyNum.textContent = qty;
      } else {
        addBtn.style.display  = '';
        qtyCtrl.classList.remove('visible');
      }
    }
  });
}

// ─── CART DRAWER ────────────────────────────────────────────
function openDrawer() {
  const overlay = document.getElementById('cart-overlay');
  const drawer  = document.getElementById('cart-drawer');
  if (overlay) overlay.classList.add('open');
  if (drawer)  drawer.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  const overlay = document.getElementById('cart-overlay');
  const drawer  = document.getElementById('cart-drawer');
  if (overlay) overlay.classList.remove('open');
  if (drawer)  drawer.classList.remove('open');
  document.body.style.overflow = '';
}

function initDrawer() {
  const overlay = document.getElementById('cart-overlay');
  if (overlay) overlay.addEventListener('click', closeDrawer);

  const closeBtn = document.querySelector('.cart-close');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  document.querySelectorAll('.cart-btn, #float-cart-mobile').forEach(btn => {
    btn.addEventListener('click', () => {
      const sidebar   = document.querySelector('.cart-sidebar');
      const isDesktop = window.innerWidth >= 1024;

      if (sidebar && isDesktop) {
        // Desktop + cardápio page: pulse-highlight the always-visible sidebar
        sidebar.classList.remove('cart-sidebar--highlight');
        void sidebar.offsetWidth; // reflow to restart animation
        sidebar.classList.add('cart-sidebar--highlight');
        sidebar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        openDrawer();
      }
    });
  });

  // Order button opens modal
  document.querySelectorAll('.cart-order-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (cart.length === 0 || calcSubtotal() < PEDIDO_MIN) return;
      closeDrawer();
      if (window.WhatsApp) window.WhatsApp.openModal();
    });
  });
}

// ─── ADDONE (for existing cart items via + button) ──────────
function addOne(id) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantidade++;
    saveCart();
    updateUI();
    animateBadge();
  }
}

// ─── GET OBS ────────────────────────────────────────────────
function getObservacoes() {
  const el = document.querySelector('.cart-obs textarea');
  return el ? el.value.trim() : '';
}

// ─── PUBLIC API ─────────────────────────────────────────────
window.Carrinho = {
  addItem,
  removeOne,
  removeItem,
  addOne,
  clearCart,
  getQty,
  getCart: () => [...cart],
  calcSubtotal,
  calcTaxa,
  calcTotal,
  calcQtyTotal,
  getObservacoes,
  openDrawer,
  closeDrawer,
};

// ─── INIT ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  initDrawer();
  updateUI();
});
