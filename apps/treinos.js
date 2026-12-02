// =========================================================
// MEUS TREINOS — lista, busca e exclusão dos treinos salvos
// =========================================================

// Endereço do JSON Server (rodar: npx json-server db.json)
const API_URL = 'http://localhost:3000';

// Endereço base das fotos no Cloudinary
const CLOUDINARY_URL = 'https://res.cloudinary.com/ids4qzpd/image/upload/';

// Foto usada quando o treino não tem uma salva (treinos antigos)
const FOTO_PADRAO = 'v1794088237/treino-triceps.webp';

// Treinos carregados do JSON Server
let treinos = [];

// GET: busca os treinos salvos
async function carregarTreinos() {
  const lista = document.querySelector('#lista-treinos');
  lista.innerHTML = '<p class="col-12 text-secondary">Carregando...</p>';

  try {
    const resposta = await fetch(`${API_URL}/treinos`);

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    treinos = await resposta.json();
    renderizarTreinos();
  } catch (erro) {
    lista.innerHTML = '<p class="col-12 text-danger">Não foi possível carregar seus treinos. Verifique se o JSON Server está rodando.</p>';
    console.error(erro);
  }
}

// Monta os cards na tela, aplicando a busca
function renderizarTreinos() {
  const lista = document.querySelector('#lista-treinos');
  const busca = document.querySelector('#busca-treino').value.toLowerCase();

  const filtrados = treinos.filter(treino => treino.nome.toLowerCase().includes(busca));

  if (treinos.length === 0) {
    lista.innerHTML = '<p class="col-12 text-secondary">Você ainda não tem treinos. Clique em "+ Treino" para criar o primeiro.</p>';
    return;
  }

  if (filtrados.length === 0) {
    lista.innerHTML = '<p class="col-12 text-secondary">Nenhum treino encontrado.</p>';
    return;
  }

  let html = '';
  filtrados.forEach(function (treino) {
    // sem descrição: mostra quantos exercícios o treino tem
    const qtd = treino.exercicios.length;
    const textoExercicios = qtd === 1 ? '1 exercício' : `${qtd} exercícios`;
    const descricao = treino.descricao || textoExercicios;

    // foto escolhida no treino (ou a padrão)
    const foto = treino.imagem || FOTO_PADRAO;

    html += `
      <div class="col">
        <div class="card border-secondary h-100 overflow-hidden">

          <!-- Foto escolhida no treino, em 3 tamanhos (srcset) -->
          <img
            src="${CLOUDINARY_URL}w_800,f_auto,q_auto/${foto}"
            srcset="
              ${CLOUDINARY_URL}w_400,f_auto,q_auto/${foto} 400w,
              ${CLOUDINARY_URL}w_800,f_auto,q_auto/${foto} 800w,
              ${CLOUDINARY_URL}w_1200,f_auto,q_auto/${foto} 1200w"
            sizes="(min-width: 1200px) 30vw, (min-width: 576px) 45vw, 100vw"
            class="card-img-top card-img-exercicio" alt="${treino.nome}" loading="lazy">

          <div class="card-body p-3 pb-2">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <h2 class="card-title fs-5 fw-bold mb-1">${treino.nome}</h2>

              <div class="d-flex flex-shrink-0 gap-1">
                <button type="button" class="btn btn-sm btn-icone btn-icone-excluir" data-id="${treino.id}" aria-label="Excluir ${treino.nome}">
                  <i class="bi bi-trash" aria-hidden="true"></i>
                </button>
                <a href="treino.html?id=${treino.id}" class="btn btn-sm btn-icone btn-icone-abrir" aria-label="Editar ${treino.nome}">
                  <i class="bi bi-chevron-right" aria-hidden="true"></i>
                </a>
              </div>
            </div>

            <p class="card-text text-secondary small text-truncate mb-0">${descricao}</p>
          </div>

          <div class="card-footer bg-transparent border-0 p-3 pt-2">
            <a href="treino-andamento.html?id=${treino.id}" class="btn btn-primary w-100 fw-bold">
              Iniciar
            </a>
          </div>

        </div>
      </div>
    `;
  });

  lista.innerHTML = html;
  $('#lista-treinos .col').hide().fadeIn(400);
}

// DELETE: exclui um treino
async function excluirTreino(id) {
  const treino = treinos.find(item => item.id === id);

  if (!confirm(`Excluir o treino "${treino.nome}"?`)) {
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/treinos/${id}`, {
      method: 'DELETE'
    });

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    // tira da lista local e redesenha
    treinos = treinos.filter(item => item.id !== id);
    renderizarTreinos();
  } catch (erro) {
    alert('Não foi possível excluir o treino. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
}

// EVENTOS
$(document).ready(function () {
  carregarTreinos();

  // impede que o Enter na busca recarregue a página
  $('form[role="search"]').on('submit', function (event) {
    event.preventDefault();
  });

  // busca por nome
  $('#busca-treino').on('input', renderizarTreinos);

  // botão excluir (criado pelo JavaScript: delegação de eventos)
  $('#lista-treinos').on('click', '.btn-icone-excluir', function () {
    excluirTreino(String($(this).data('id')));
  });
});