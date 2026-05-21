/* ============================================================
   BRASA & SAL — MAIN.JS
   ============================================================ */

'use strict';

// ─── HORÁRIO DE FUNCIONAMENTO ───────────────────────────────
const HORARIOS = {
  // 0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sab
  0: [{ a: 11, f: 23 }],
  1: [{ a: 11, f: 15 }, { a: 18, f: 23 }],
  2: [{ a: 11, f: 15 }, { a: 18, f: 23 }],
  3: [{ a: 11, f: 15 }, { a: 18, f: 23 }],
  4: [{ a: 11, f: 15 }, { a: 18, f: 23 }],
  5: [{ a: 11, f: 15 }, { a: 18, f: 23 }],
  6: [{ a: 11, f: 23 }],
};

const DIA_NOMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

function verificarAberto() {
  const agora = new Date();
  const dia   = agora.getDay();
  const hora  = agora.getHours() + agora.getMinutes() / 60;
  const slots = HORARIOS[dia] || [];

  for (const slot of slots) {
    if (hora >= slot.a && hora < slot.f) return { aberto: true };
  }
  return { aberto: false };
}

function proximaAbertura() {
  const agora = new Date();
  const hora  = agora.getHours() + agora.getMinutes() / 60;
  const dia   = agora.getDay();

  // Check remaining slots today
  const slotsHoje = HORARIOS[dia] || [];
  for (const slot of slotsHoje) {
    if (hora < slot.a) {
      return `Hoje às ${slot.a}h`;
    }
  }

  // Check next days
  for (let d = 1; d <= 7; d++) {
    const prox = (dia + d) % 7;
    const slots = HORARIOS[prox] || [];
    if (slots.length > 0) {
      const nome = d === 1 ? 'Amanhã' : DIA_NOMES[prox];
      return `${nome} às ${slots[0].a}h`;
    }
  }
  return 'Em breve';
}

function atualizarStatus() {
  const { aberto } = verificarAberto();
  const dot  = document.querySelector('.status-dot');
  const text = document.querySelector('.status-text');
  const banner = document.getElementById('closed-banner');

  if (dot) {
    dot.className = 'status-dot ' + (aberto ? 'open' : 'closed');
  }
  if (text) {
    text.textContent = aberto ? 'Aberto agora' : 'Fechado';
  }

  if (banner) {
    if (!aberto) {
      const prox = proximaAbertura();
      banner.innerHTML = `🔴 Estamos fechados no momento. Abrimos <strong>${prox}</strong> &nbsp;·&nbsp; Você pode montar seu pedido e enviar quando abrirmos!`;
      banner.classList.add('visible');
    } else {
      banner.classList.remove('visible');
    }
  }

  // Disable order buttons if closed
  document.querySelectorAll('[data-requires-open]').forEach(btn => {
    if (!aberto) {
      btn.disabled = true;
      btn.title = 'Restaurante fechado';
    } else {
      btn.disabled = false;
      btn.title = '';
    }
  });
}

// ─── TYPED TEXT ANIMATION ───────────────────────────────────
function initTypedText() {
  const el = document.querySelector('.typed-text');
  if (!el) return;

  const phrases = [
    'Gastronomia do Ceará',
    'Carne de Sol & Manteiga',
    'Brasa & Tradição',
    'Sabor que aquece a alma',
  ];

  let pi = 0, ci = 0, deleting = false;
  const speed = { type: 80, delete: 45, pause: 2200, pauseAfterDelete: 500 };

  function tick() {
    const phrase = phrases[pi];
    if (!deleting) {
      el.textContent = phrase.slice(0, ci + 1);
      ci++;
      if (ci === phrase.length) {
        deleting = true;
        return setTimeout(tick, speed.pause);
      }
    } else {
      el.textContent = phrase.slice(0, ci - 1);
      ci--;
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
        return setTimeout(tick, speed.pauseAfterDelete);
      }
    }
    setTimeout(tick, deleting ? speed.delete : speed.type);
  }

  tick();
}

// ─── HEADER SCROLL ─────────────────────────────────────────
function initHeaderScroll() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ─── BACK TO TOP ────────────────────────────────────────────
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ─── SCROLL REVEAL ──────────────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger-item');
  if (!els.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add(
          entry.target.classList.contains('stagger-item') ? 'visible' : 'revealed'
        );
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => obs.observe(el));
}

// ─── TOAST NOTIFICATIONS ────────────────────────────────────
window.showToast = function(msg, type = 'default', duration = 3000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
};

// ─── FLAME ANIMATION (logo) ─────────────────────────────────
function initFlame() {
  const flame = document.querySelector('.logo-flame-path');
  if (flame) {
    flame.classList.add('flame-anim');
  }
}

// ─── SMOOTH ANCHOR SCROLL ───────────────────────────────────
function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const hh = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
      window.scrollTo({ top: target.offsetTop - hh - 8, behavior: 'smooth' });
    });
  });
}

// ─── CATEGORIAS NAV ACTIVE (index) ─────────────────────────
function initNavActive() {
  const tabs = document.querySelectorAll('.cat-tab');
  if (!tabs.length) return;

  const sections = document.querySelectorAll('.cardapio-section[id]');
  if (!sections.length) return;

  const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;

  const onScroll = () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - headerH - 200) {
        current = sec.id;
      }
    });

    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.cat === current);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

// ─── DESTAQUES CATEGORY PLACEHOLDERS ───────────────────────
const CAT_GRADIENTS = {
  carnes:        ['#8B1A1A', '#C0392B'],
  'frutos-do-mar': ['#1A5C8B', '#2980B9'],
  acompanhamentos: ['#D4831A', '#E67E22'],
  entradas:      ['#2D6A4F', '#27AE60'],
  sobremesas:    ['#B5591A', '#D35400'],
  bebidas:       ['#1A4C8B', '#2471A3'],
};

window.getCatGradient = function(catId) {
  const [c1, c2] = CAT_GRADIENTS[catId] || ['#8B7355', '#A08060'];
  return `linear-gradient(135deg, ${c1}, ${c2})`;
};

window.getCatEmoji = function(catId) {
  const map = {
    carnes: '🥩', 'frutos-do-mar': '🐟', acompanhamentos: '🍚',
    entradas: '🥗', sobremesas: '🍰', bebidas: '🥤',
  };
  return map[catId] || '🍽️';
};

// ─── INIT ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initBackToTop();
  initScrollReveal();
  initAnchors();
  initNavActive();
  initFlame();

  // Status check
  atualizarStatus();
  setInterval(atualizarStatus, 60_000);

  // Typed text (hero page only)
  if (document.querySelector('.typed-text')) {
    setTimeout(initTypedText, 800);
  }
});
