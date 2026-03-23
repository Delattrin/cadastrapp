// ─── DADOS ───────────────────────────────────────────
let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let chart = null;

function salvarStorage() {
  localStorage.setItem('produtos', JSON.stringify(produtos));
}

// ─── ELEMENTOS DO DOM ────────────────────────────────
const form         = document.getElementById('form-produto');
const tbody        = document.getElementById('tbody');
const totalProd    = document.getElementById('total-produtos');
const totalEst     = document.getElementById('total-estoque');
const totalAlerta  = document.getElementById('total-alerta');
const emptyState   = document.getElementById('empty-state');
const toast        = document.getElementById('toast');
const modalOverlay = document.getElementById('modal-overlay');
const modalClose   = document.getElementById('modal-close');
const formEditar   = document.getElementById('form-editar');
let indexEditando  = null;

// ─── TOAST ───────────────────────────────────────────
function mostrarToast(mensagem) {
  toast.textContent = mensagem;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ─── MODAL ───────────────────────────────────────────
function abrirEditar(index) {
  indexEditando = index;
  const p = produtos[index];
  document.getElementById('edit-nome').value      = p.nome;
  document.getElementById('edit-preco').value     = p.preco;
  document.getElementById('edit-estoque').value   = p.estoque;
  document.getElementById('edit-categoria').value = p.categoria;
  modalOverlay.classList.add('show');
}

function fecharModal() {
  modalOverlay.classList.remove('show');
  indexEditando = null;
}

modalClose.addEventListener('click', fecharModal);

formEditar.addEventListener('submit', function(event) {
  event.preventDefault();
  produtos[indexEditando] = {
    nome:      document.getElementById('edit-nome').value.trim(),
    preco:     parseFloat(document.getElementById('edit-preco').value),
    estoque:   parseInt(document.getElementById('edit-estoque').value),
    categoria: document.getElementById('edit-categoria').value,
  };
  salvarStorage();
  fecharModal();
  renderizar();
  mostrarToast('produto atualizado');
});

// ─── SALVAR PRODUTO ───────────────────────────────────
form.addEventListener('submit', function(event) {
  event.preventDefault();
  const nome      = document.getElementById('nome').value.trim();
  const preco     = parseFloat(document.getElementById('preco').value);
  const estoque   = parseInt(document.getElementById('estoque').value);
  const categoria = document.getElementById('categoria').value;
  const produto   = { nome, preco, estoque, categoria };
  produtos.push(produto);
  salvarStorage();
  form.reset();
  renderizar();
  mostrarToast('produto salvo com sucesso');
});

// ─── EXCLUIR ─────────────────────────────────────────
function excluir(index) {
  produtos.splice(index, 1);
  salvarStorage();
  renderizar();
  mostrarToast('produto removido');
}

// ─── RENDERIZAR ───────────────────────────────────────
function renderizar() {
  renderTabela();
  renderCards();
  renderGrafico();
}

// ─── TABELA ───────────────────────────────────────────
function renderTabela() {
  tbody.innerHTML = '';

  if (produtos.length === 0) {
    emptyState.classList.add('show');
    return;
  }

  emptyState.classList.remove('show');

  produtos.forEach(function(produto, index) {
    const status = produto.estoque <= 10
      ? '<span class="badge-low">baixo</span>'
      : '<span class="badge-ok">ok</span>';

    const linha = `
      <tr>
        <td>${produto.nome}</td>
        <td>${produto.categoria.toLowerCase()}</td>
        <td>R$ ${produto.preco.toFixed(2)}</td>
        <td>${produto.estoque}</td>
        <td>${status}</td>
        <td>
          <div class="t-actions">
            <button class="t-btn t-btn-edit" onclick="abrirEditar(${index})" title="editar">✎</button>
            <button class="t-btn t-btn-del"  onclick="excluir(${index})"     title="excluir">✕</button>
          </div>
        </td>
      </tr>
    `;

    tbody.innerHTML += linha;
  });
}

// ─── CARDS ───────────────────────────────────────────
function renderCards() {
  const total   = produtos.length;
  const estoque = produtos.reduce((soma, p) => soma + p.estoque, 0);
  const alertas = produtos.filter(p => p.estoque <= 10).length;
  totalProd.textContent   = total;
  totalEst.textContent    = estoque;
  totalAlerta.textContent = alertas;
}

// ─── GRÁFICO ─────────────────────────────────────────
function renderGrafico() {
  const categorias = {};
  produtos.forEach(function(p) {
    categorias[p.categoria] = (categorias[p.categoria] || 0) + p.estoque;
  });

  const labels = Object.keys(categorias);
  const dados  = Object.values(categorias);

  if (chart) {
    chart.data.labels            = labels;
    chart.data.datasets[0].data  = dados;
    chart.update();
    return;
  }

  const ctx = document.getElementById('stockChart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: dados,
        backgroundColor: 'rgba(92, 82, 200, 0.6)',
        borderColor: '#5b52c8',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#52525b', font: { size: 11, family: 'DM Mono' } }, grid: { color: 'rgba(255,255,255,0.03)' }, border: { color: '#1a1a1f' } },
        y: { ticks: { color: '#52525b', font: { size: 11, family: 'DM Mono' } }, grid: { color: 'rgba(255,255,255,0.03)' }, border: { color: '#1a1a1f' } }
      }
    }
  });
}

// ─── INICIALIZAR ─────────────────────────────────────
renderizar();