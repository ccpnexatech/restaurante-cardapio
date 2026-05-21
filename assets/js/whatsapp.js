/* ============================================================
   BRASA & SAL — WHATSAPP.JS
   ============================================================ */

'use strict';

const WA_NUMERO = '5585999990002';

// ─── MODAL STATE ────────────────────────────────────────────
let tipoEntrega = 'entrega';
let pagamento   = 'pix';

function openModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// ─── MONTAR MENSAGEM ─────────────────────────────────────────
function montarPedidoWhatsApp(carrinho, observacoes, tipo, endereco, formaPag, troco) {
  const subtotal  = window.Carrinho.calcSubtotal();
  const taxaVal   = window.Carrinho.calcTaxa();
  const totalVal  = window.Carrinho.calcTotal();

  const itens = carrinho.map(item => {
    const sub = (item.preco * item.quantidade).toFixed(2).replace('.', ',');
    return `▸ ${item.quantidade}x ${item.nome} — R$ ${sub}`;
  }).join('\n');

  const tipoTexto     = tipo === 'entrega' ? '🛵 Entrega' : '🏃 Retirada no local';
  const enderecoLinha = tipo === 'entrega' && endereco
    ? `📍 *Endereço:* ${endereco}\n` : '';

  const freteTexto = taxaVal === 0
    ? 'Grátis 🎉'
    : `R$ ${taxaVal.toFixed(2).replace('.', ',')}`;

  const pagTextos = {
    pix:     '💳 Pix (chave enviada na confirmação)',
    cartao:  '💳 Cartão na entrega',
    dinheiro: troco ? `💵 Dinheiro (troco para R$ ${troco})` : '💵 Dinheiro (sem troco)',
  };

  const mensagem = `
🍽️ *NOVO PEDIDO — BRASA & SAL*
Gastronomia Cearense · Fortaleza-CE

━━━━━━━━━━━━━━━━━━━━━━
${itens}
━━━━━━━━━━━━━━━━━━━━━━
${observacoes ? `📝 *Obs.:* ${observacoes}\n` : ''}
📦 *Tipo:* ${tipoTexto}
${enderecoLinha}
💰 *Subtotal:* R$ ${subtotal.toFixed(2).replace('.', ',')}
🛵 *Entrega:* ${freteTexto}
✅ *TOTAL: R$ ${totalVal.toFixed(2).replace('.', ',')}*

${pagTextos[pagamento] || pagTextos.pix}
⏱️ *Estimativa:* 35–45 minutos

Aguardo confirmação! 😊🔥
`.trim();

  return mensagem;
}

function enviarPedido() {
  const carrinho = window.Carrinho.getCart();
  if (carrinho.length === 0) return;

  const endereco = document.getElementById('campo-endereco')?.value?.trim() || '';
  const troco    = document.getElementById('campo-troco')?.value?.trim() || '';
  const obs      = window.Carrinho.getObservacoes();

  if (tipoEntrega === 'entrega' && !endereco) {
    showToast('Por favor, informe o endereço de entrega', 'warning');
    document.getElementById('campo-endereco')?.focus();
    return;
  }

  const mensagem = montarPedidoWhatsApp(carrinho, obs, tipoEntrega, endereco, pagamento, troco);
  const url = `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(mensagem)}`;

  window.open(url, '_blank');
  closeModal();

  // Clear cart after order
  setTimeout(() => {
    if (confirm('Pedido enviado! Deseja limpar o carrinho?')) {
      window.Carrinho.clearCart();
    }
  }, 800);
}

// ─── MODAL UI ───────────────────────────────────────────────
function buildModal() {
  const existing = document.getElementById('modal-overlay');
  if (existing) return;

  const modal = document.createElement('div');
  modal.id = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-label="Confirmar pedido">
      <div class="modal-handle"></div>
      <h2 class="modal-title">🛵 Confirmar Pedido</h2>

      <div class="form-group">
        <label class="form-label">Tipo de atendimento</label>
        <div class="tipo-entrega-opts">
          <label class="tipo-opt selected" id="opt-entrega">
            <input type="radio" name="tipo" value="entrega" checked>
            <span class="tipo-opt-icon">🛵</span>
            <span class="tipo-opt-label">Entrega</span>
          </label>
          <label class="tipo-opt" id="opt-retirada">
            <input type="radio" name="tipo" value="retirada">
            <span class="tipo-opt-icon">🏃</span>
            <span class="tipo-opt-label">Retirar</span>
          </label>
        </div>
      </div>

      <div class="form-group" id="grupo-endereco">
        <label class="form-label" for="campo-endereco">Endereço de entrega</label>
        <input
          type="text"
          id="campo-endereco"
          class="form-input"
          placeholder="Rua, número, bairro, complemento"
          autocomplete="street-address"
        >
      </div>

      <div class="form-group">
        <label class="form-label">Forma de pagamento</label>
        <div class="pagamento-opts">
          <label class="pagamento-opt selected" data-pag="pix">
            <input type="radio" name="pagamento" value="pix" checked>
            <span class="pagamento-opt-text">💳 Pix</span>
          </label>
          <label class="pagamento-opt" data-pag="cartao">
            <input type="radio" name="pagamento" value="cartao">
            <span class="pagamento-opt-text">💳 Cartão na entrega</span>
          </label>
          <label class="pagamento-opt" data-pag="dinheiro">
            <input type="radio" name="pagamento" value="dinheiro">
            <span class="pagamento-opt-text">💵 Dinheiro</span>
          </label>
        </div>
      </div>

      <div class="form-group" id="grupo-troco" style="display:none">
        <label class="form-label" for="campo-troco">Troco para quanto?</label>
        <input
          type="number"
          id="campo-troco"
          class="form-input"
          placeholder="Ex: 100"
          min="0"
          step="5"
        >
      </div>

      <button class="btn btn--whatsapp modal-confirm-btn" onclick="window.WhatsApp.enviarPedido()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
        Enviar pelo WhatsApp
      </button>

      <button class="btn btn--outline" style="width:100%;margin-top:10px;justify-content:center" onclick="window.WhatsApp.closeModal()">
        Voltar ao carrinho
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  // Close on overlay click
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });

  // Tipo entrega toggle
  modal.querySelectorAll('[name="tipo"]').forEach(radio => {
    radio.addEventListener('change', () => {
      tipoEntrega = radio.value;
      modal.querySelectorAll('.tipo-opt').forEach(o => o.classList.remove('selected'));
      radio.closest('.tipo-opt').classList.add('selected');
      const grupoEndereco = document.getElementById('grupo-endereco');
      if (grupoEndereco) {
        grupoEndereco.style.display = tipoEntrega === 'entrega' ? '' : 'none';
      }
    });
  });

  // Pagamento toggle
  modal.querySelectorAll('[name="pagamento"]').forEach(radio => {
    radio.addEventListener('change', () => {
      pagamento = radio.value;
      modal.querySelectorAll('.pagamento-opt').forEach(o => o.classList.remove('selected'));
      radio.closest('.pagamento-opt').classList.add('selected');
      const grupoTroco = document.getElementById('grupo-troco');
      if (grupoTroco) {
        grupoTroco.style.display = pagamento === 'dinheiro' ? '' : 'none';
      }
    });
  });
}

// ─── FLOAT WA BUTTON ────────────────────────────────────────
function initFloatWA() {
  const btn = document.getElementById('float-whatsapp');
  if (!btn) return;

  // If cart has items, clicking opens modal; otherwise just opens WA
  btn.addEventListener('click', () => {
    const qty = window.Carrinho?.calcQtyTotal() || 0;
    if (qty > 0) {
      openModal();
    } else {
      window.open(`https://wa.me/${WA_NUMERO}?text=${encodeURIComponent('Olá! Gostaria de fazer um pedido no Brasa & Sal 🔥')}`, '_blank');
    }
  });
}

// ─── PUBLIC API ──────────────────────────────────────────────
window.WhatsApp = {
  openModal,
  closeModal,
  enviarPedido,
};

// ─── INIT ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildModal();
  initFloatWA();
});
