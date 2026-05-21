# 🔥 Brasa & Sal — Cardápio Digital com Pedido via WhatsApp

Site completo de restaurante com cardápio digital interativo, carrinho persistente e integração com WhatsApp. Mobile-first, sem dependências externas além do Google Fonts.

---

## 📁 Estrutura de Pastas

```
brasa-e-sal/
├── index.html          # Página inicial (hero, destaques, sobre, depoimentos, localização)
├── cardapio.html       # Cardápio completo com filtros, busca e carrinho
├── obrigado.html       # Confirmação pós-pedido
├── 404.html            # Página de erro 404
├── assets/
│   ├── css/
│   │   ├── main.css        # Estilos globais, componentes, header, footer, carrinho
│   │   ├── cardapio.css    # Estilos específicos do cardápio e cards
│   │   ├── animations.css  # Keyframes e classes de animação
│   │   └── responsive.css  # Media queries (mobile first)
│   ├── js/
│   │   ├── main.js         # Horário, header scroll, typed text, scroll reveal, toasts
│   │   ├── cardapio.js     # Renderização do cardápio, filtros, busca, ordenação
│   │   ├── carrinho.js     # Estado do carrinho, localStorage, drawer, totais
│   │   └── whatsapp.js     # Modal de pedido, montagem de mensagem, abertura do WA
│   └── images/
│       ├── placeholder.svg
│       └── hero-bg.svg
└── data/
    └── cardapio.json   # Dados de todos os pratos e categorias
```

---

## 🚀 Como Rodar Localmente

**Opção 1 — VS Code com Live Server:**
1. Abra a pasta `brasa-e-sal/` no VS Code
2. Instale a extensão **Live Server** (Ritwick Dey)
3. Clique com o botão direito em `index.html` → "Open with Live Server"

**Opção 2 — Python (qualquer OS):**
```bash
cd brasa-e-sal
python3 -m http.server 8080
# Abra: http://localhost:8080
```

**Opção 3 — Node.js:**
```bash
cd brasa-e-sal
npx serve .
# Ou: npx http-server . -p 8080
```

> ⚠️ **Importante:** Não abra os arquivos diretamente com `file://` — o `fetch()` do cardápio.js não funcionará por restrições de CORS. Use um servidor local.

---

## ⚙️ Como Personalizar

### Número do WhatsApp
Em `assets/js/whatsapp.js`, linha 6:
```javascript
const WA_NUMERO = '5585999990002'; // formato: DDI + DDD + número (sem espaços ou +)
```

### Horários de Funcionamento
Em `assets/js/main.js`, objeto `HORARIOS` (linhas 9–18):
```javascript
const HORARIOS = {
  0: [{ a: 11, f: 23 }],           // Domingo: 11h–23h
  1: [{ a: 11, f: 15 }, { a: 18, f: 23 }], // Segunda: 11h–15h e 18h–23h
  // ... (0=Dom, 1=Seg, ..., 6=Sab)
};
```

### Cores e Visual
Em `assets/css/main.css`, as variáveis CSS no `:root`:
```css
:root {
  --color-primary:   #8B1A1A;   /* vermelho principal */
  --color-secondary: #D4831A;   /* laranja/âmbar */
  --color-accent:    #F5E6C8;   /* bege creme */
  --color-bg:        #FDF8F0;   /* fundo geral */
  --color-dark:      #1A0A00;   /* quase preto */
}
```

### Taxa e Pedido Mínimo
Em `assets/js/carrinho.js`, linhas 8–10:
```javascript
const TAXA_ENTREGA = 5.00;    // taxa fixa de entrega
const FRETE_GRATIS = 80.00;   // valor mínimo para frete grátis
const PEDIDO_MIN   = 25.00;   // valor mínimo para fazer pedido
```

---

## 🍽️ Como Editar o Cardápio (`data/cardapio.json`)

### Estrutura de um item:
```json
{
  "id": "nome-unico-do-prato",
  "nome": "Nome do Prato",
  "descricao": "Descrição curta e apetitosa do prato",
  "preco": 45.90,
  "precoOriginal": 52.00,     // null se não houver promoção
  "badge": "mais-pedido",     // "mais-pedido" | "novo" | "oferta" | null
  "disponivel": true,         // false = exibe como esgotado
  "tags": ["sem-gluten", "regional"],
  "tempoEstimado": "25 min"
}
```

### Tags disponíveis:
- `sem-gluten` `vegano` `vegetariano` `picante` `regional`
- `proteina` `serve-2` `serve-3` `premium` `natural`
- `frutos-do-mar` `bebida-alcoolica`

### Adicionar novo prato:
1. Abra `data/cardapio.json`
2. Encontre a categoria desejada no array `categorias`
3. Adicione um novo objeto no array `itens` seguindo a estrutura acima
4. Garanta que o `id` seja único em todo o arquivo

### Adicionar nova categoria:
```json
{
  "id": "especiais",
  "nome": "Especiais do Chef",
  "emoji": "👨‍🍳",
  "cor": "#8B1A1A",
  "itens": [ ... ]
}
```

---

## ✨ Funcionalidades Implementadas

- [x] **Cardápio dinâmico** carregado de `cardapio.json` (simula API)
- [x] **Carrinho persistente** com `localStorage`
- [x] **Drawer lateral** do carrinho (mobile) + sidebar fixa (desktop)
- [x] **Pedido via WhatsApp** com mensagem formatada completa
- [x] **Modal de confirmação** do pedido (entrega/retirada, pagamento, endereço)
- [x] **Busca em tempo real** com destaque do termo encontrado
- [x] **Filtros rápidos** (vegano, sem glúten, promoção, disponível)
- [x] **Ordenação** por relevância, menor ou maior preço
- [x] **Tabs de categoria** com scroll snap no mobile
- [x] **Status de funcionamento** em tempo real (aberto/fechado)
- [x] **Banner de fechado** com próximo horário de abertura
- [x] **Typed text animation** no hero
- [x] **Scroll reveal** nas seções
- [x] **Stagger animation** nos cards do cardápio
- [x] **Toast notifications** ao adicionar/remover itens
- [x] **Botão flutuante** do WhatsApp com pulse
- [x] **FAB do carrinho** no mobile ao adicionar o primeiro item
- [x] **Contador do carrinho** no header com animação
- [x] **Shimmer effect** no botão de pedido quando há itens
- [x] **Validação** de pedido mínimo antes de abrir o WhatsApp
- [x] **SEO completo** com meta tags, Open Graph e Schema.org JSON-LD
- [x] **Responsivo** em 375px, 768px e 1280px
- [x] **Acessibilidade** com roles, aria-labels, aria-live

---

## 🛠 Tecnologias Usadas

| Tecnologia | Função |
|---|---|
| HTML5 semântico | Estrutura e acessibilidade |
| CSS3 com variáveis | Design system, animações, responsividade |
| JavaScript ES2020 (vanilla) | Toda a lógica, zero dependências |
| Google Fonts | Fraunces + Plus Jakarta Sans + Space Mono |
| localStorage | Persistência do carrinho |
| Fetch API | Carregamento do cardápio.json |
| IntersectionObserver | Scroll reveal animations |
| WhatsApp API (wa.me) | Envio de pedidos formatados |
| Schema.org JSON-LD | SEO estruturado (Restaurant + Menu) |

---

## 📱 Breakpoints

| Tamanho | Comportamento |
|---|---|
| `< 600px` | 1 coluna, carrinho drawer, tabs scroll |
| `600px–768px` | 2 colunas, carrinho drawer |
| `768px–1024px` | 2–3 colunas, nav visível |
| `> 1024px` | 3 colunas, sidebar do carrinho sempre visível |

---

## 📄 Licença

Projeto criado para fins de portfólio. Livre para adaptar para projetos reais de restaurantes.

---

**Desenvolvido por [CCP NexaTech](mailto:ccpnexatech@gmail.com)**  
*Soluções digitais para food businesses — Fortaleza, CE*
