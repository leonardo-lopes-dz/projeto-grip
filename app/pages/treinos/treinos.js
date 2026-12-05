// Endereço do JSON Server
const API_URL = 'http://localhost:3000';

// Endereço das fotos no Cloudinary
const CLOUDINARY_URL = 'https://res.cloudinary.com/ids4qzpd/image/upload/';

function renderizarTreinos(treinos) { // array no parâmetro
  const lista = document.querySelector('#lista-treinos');

  if (treinos.length === 0) {
    lista.innerHTML = '<p class="col-12 text-secondary">Você ainda não tem treinos. Clique em "+ Treino" para criar o primeiro.</p>';
    return;
  }

  let cards = '';
  treinos.forEach(function (treino) {
    let descricao = treino.descricao;
    if (descricao === '') {
      descricao = 'Sem descrição.';
    }

    cards += `
      <div class="col">
        <div class="card border-secondary h-100 overflow-hidden">

          <img
            src="${CLOUDINARY_URL}w_800,f_auto,q_auto/${treino.imagem}"
            srcset="
              ${CLOUDINARY_URL}w_400,f_auto,q_auto/${treino.imagem} 400w,
              ${CLOUDINARY_URL}w_800,f_auto,q_auto/${treino.imagem} 800w,
              ${CLOUDINARY_URL}w_1200,f_auto,q_auto/${treino.imagem} 1200w"
            sizes="(min-width: 1200px) 30vw, (min-width: 576px) 45vw, 100vw"
            class="card-img-top card-img-exercicio" alt="${treino.nome}" loading="lazy">

          <div class="card-body p-3 pb-2">
            <div class="d-flex align-items-start justify-content-between gap-2">
              <h2 class="card-title fs-5 fw-bold mb-1">${treino.nome}</h2>

              <div class="d-flex gap-1 flex-shrink-0">
                <button type="button" class="btn btn-outline-secondary btn-sm" aria-label="Editar ${treino.nome}">
                  <i class="bi bi-pencil" aria-hidden="true"></i>
                </button>
                <button type="button" class="btn btn-outline-danger btn-sm btn-excluir" data-id="${treino.id}" aria-label="Excluir ${treino.nome}">
                  <i class="bi bi-trash" aria-hidden="true"></i>
                </button>
              </div>
            </div>

            <p class="card-text text-secondary small text-truncate mb-1">${descricao}</p>
            <p class="card-text small mb-0">${treino.exercicios.length} exercício(s)</p>
          </div>

          <div class="card-footer bg-transparent border-0 p-3 pt-2">
            <a href="../treino-andamento/index.html" class="btn btn-primary w-100 fw-bold">Executar</a>
          </div>

        </div>
      </div>
    `;
  });

  lista.innerHTML = cards;
  $('#lista-treinos .col').hide().fadeIn(400);
}

async function carregarTreinos() {
  const lista = document.querySelector('#lista-treinos');
  lista.innerHTML = '<p class="col-12 text-secondary">Carregando...</p>';

  try {
    const resposta = await fetch(`${API_URL}/treinos`);

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    const treinos = await resposta.json(); // transforma em objeto
    renderizarTreinos(treinos);

  } catch (erro) {
    lista.innerHTML = '<p class="col-12 text-danger">Não foi possível carregar seus treinos. Verifique se o JSON Server está rodando.</p>';
    console.error(erro);
  }
}

async function excluirTreino(id) {
  if (!confirm('Tem certeza que deseja excluir este treino?')) {
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/treinos/${id}`, {
      method: 'DELETE'
    });

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    carregarTreinos(); // busca a lista de novo, já sem o treino

  } catch (erro) {
    alert('Não foi possível excluir o treino. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
}

// JQuery - carrega os cards e remove o card se clicarem no ícone da lixeira

$(document).ready(function () {
  carregarTreinos();

  $('#lista-treinos').on('click', '.btn-excluir', function () {
    excluirTreino($(this).data('id'));
  });
});
