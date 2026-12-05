// Endereço do JSON Server
const API_URL = 'http://localhost:3000';

// Endereço da API pública Wger
const WGER_URL = 'https://wger.de/api/v2';

// Filtro da Wger para cada valor do <select> de grupo muscular
const GRUPOS_WGER = {
  peito: 'category=11',
  costas: 'category=12',
  ombros: 'category=13',
  biceps: 'muscles=1',
  triceps: 'muscles=5',
  pernas: 'category=9',
  abdomen: 'category=10'
};

const form = document.querySelector('#form-treino');
const campoTitulo = document.querySelector('#treino-titulo');

let exerciciosWger = [];       // resultado da busca na Wger
let exerciciosEscolhidos = []; // os que vão ser gravados dentro do treino

campoTitulo.addEventListener('invalid', function () {
  campoTitulo.setCustomValidity('Dê um título ao treino (mínimo de 3 caracteres).');
});

campoTitulo.addEventListener('input', function () {
  campoTitulo.setCustomValidity('');
});

function converterExercicioWger(exercicioWger) {
  if (exercicioWger.translations.length === 0) {
    return null;
  }
  const traducao = exercicioWger.translations[0];

  let equipamento = 'Peso corporal';
  if (exercicioWger.equipment.length > 0) {
    equipamento = exercicioWger.equipment[0].name;
  }

  return {
    wgerId: exercicioWger.id,
    nome: traducao.name,
    grupoMuscular: exercicioWger.category.name,
    equipamento: equipamento,
    descricao: traducao.description.replace(/<[^>]*>/g, '').trim() // regex porque a WGER manda a descrição como html
  };
}

function procurarEscolhido(wgerId) {
  for (let i = 0; i < exerciciosEscolhidos.length; i++) {
    if (exerciciosEscolhidos[i].wgerId === wgerId) {
      return i;
    }
  }
  return -1;
}

function textoDescricao(exercicio) {
  if (!exercicio.descricao) {
    return 'Sem descrição.';
  }
  return exercicio.descricao;
}

function renderizarWger() {
  const lista = document.querySelector('#lista-wger');
  const mensagem = document.querySelector('#wger-mensagem');

  let itens = '';
  exerciciosWger.forEach(function (exercicio, i) {

    if (procurarEscolhido(exercicio.wgerId) !== -1) {
      return;
    }

    itens += `
      <div class="list-group-item p-0">
        <div class="d-flex align-items-center gap-3 p-3">
          <input class="form-check-input fs-5 m-0 flex-shrink-0 check-wger" type="checkbox" id="wger-${i}" value="${i}">
          <label class="flex-grow-1 fw-semibold" for="wger-${i}">${exercicio.nome}</label>
          <span class="badge text-bg-secondary">${exercicio.equipamento}</span>
          <span class="badge text-bg-primary">${exercicio.grupoMuscular}</span>
          <button type="button" class="btn btn-expandir btn-sm" data-bs-toggle="collapse" data-bs-target="#descricao-${i}" aria-expanded="false" aria-controls="descricao-${i}" aria-label="Ver descrição de ${exercicio.nome}">
            <i class="bi bi-chevron-down" aria-hidden="true"></i>
          </button>
        </div>

        <div class="collapse" id="descricao-${i}">
          <p class="small text-secondary px-3 pb-3 mb-0">${textoDescricao(exercicio)}</p>
        </div>
      </div>
    `;
  });

  lista.innerHTML = itens;

  if (itens === '') {
    mensagem.textContent = 'Nenhum exercício encontrado. Tente outro grupo muscular.';
  } else {
    mensagem.textContent = '';
  }
}

function renderizarEscolhidos() {
  const lista = document.querySelector('#lista-escolhidos');

  document.querySelector('#contador-escolhidos').textContent = exerciciosEscolhidos.length;

  if (exerciciosEscolhidos.length === 0) {
    lista.innerHTML = '<li class="list-group-item text-secondary small">Nenhum exercício escolhido ainda.</li>';
    return;
  }

  let itens = '';
  exerciciosEscolhidos.forEach(function (exercicio, i) {
    itens += `
      <li class="list-group-item p-0">
        <div class="d-flex align-items-center gap-2 p-3">
          <span class="flex-grow-1 fw-semibold">${exercicio.nome}</span>
          <span class="badge text-bg-secondary">${exercicio.equipamento}</span>
          <span class="badge text-bg-primary">${exercicio.grupoMuscular}</span>
          <button type="button" class="btn btn-expandir btn-sm" data-bs-toggle="collapse" data-bs-target="#escolhido-${i}" aria-expanded="false" aria-controls="escolhido-${i}" aria-label="Ver descrição de ${exercicio.nome}">
            <i class="bi bi-chevron-down" aria-hidden="true"></i>
          </button>
          <button type="button" class="btn btn-outline-danger btn-sm btn-remover" data-indice="${i}" aria-label="Remover ${exercicio.nome}">
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <div class="collapse" id="escolhido-${i}">
          <p class="small text-secondary px-3 pb-3 mb-0">${textoDescricao(exercicio)}</p>
        </div>
      </li>
    `;
  });

  lista.innerHTML = itens;
}

function removerEscolhido(posicao) {
  const novaLista = [];
  exerciciosEscolhidos.forEach(function (exercicio, i) {
    if (i !== posicao) {
      novaLista.push(exercicio);
    }
  });
  exerciciosEscolhidos = novaLista;

  renderizarEscolhidos();
  renderizarWger(); // o exercício volta para a biblioteca, se for do filtro atual
}

async function buscarExerciciosWger() {
  const lista = document.querySelector('#lista-wger');
  const mensagem = document.querySelector('#wger-mensagem');
  const grupo = document.querySelector('#wger-grupo').value;

  // monta a URL com o filtro (vazio = "todos")
  let url = `${WGER_URL}/exerciseinfo/?limit=50`;
  if (grupo) {
    url += `&${GRUPOS_WGER[grupo]}`;
  }

  exerciciosWger = [];
  lista.innerHTML = '';
  mensagem.textContent = 'Carregando...';

  try {
    const resposta = await fetch(url);

    if (!resposta.ok) {
      throw new Error(`Erro da Wger: ${resposta.status}`);
    }

    const dados = await resposta.json(); // transforma em objeto

    dados.results.forEach(function (exercicioWger) {
      const exercicio = converterExercicioWger(exercicioWger);

      if (exercicio !== null) {
        exerciciosWger.push(exercicio);
      }
    });

    renderizarWger();

  } catch (erro) {
    mensagem.textContent = 'Não foi possível carregar os exercícios da Wger. Verifique sua conexão e tente novamente.';
    console.error(erro);
  }
}

form.addEventListener('submit', async function (event) {
  event.preventDefault(); // impede o recarregamento da página

  if (!form.checkValidity()) {
    alert('Por favor, corrija os campos destacados antes de salvar.');
    return;
  }

  if (exerciciosEscolhidos.length === 0) {
    alert('Escolha pelo menos um exercício para o treino.');
    return;
  }

  // objeto literal com os dados do formulário
  const treino = {
    nome: campoTitulo.value.trim(),
    descricao: document.querySelector('#treino-descricao').value.trim(),
    imagem: document.querySelector('#treino-foto').value,
    exercicios: exerciciosEscolhidos // guarda todos os exercícios dentro do treino criado
  };

  try {
    const resposta = await fetch(`${API_URL}/treinos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(treino) // transforma em texto
    });

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    window.location.href = '../treinos/index.html';

  } catch (erro) {
    alert('Não foi possível salvar o treino. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
});

// JQuery

$(document).ready(function () {
  renderizarEscolhidos();
  buscarExerciciosWger();

  // trocar o grupo muscular: busca de novo na Wger
  $('#wger-grupo').on('change', buscarExerciciosWger);

  // marcar exercício na biblioteca
  $('#lista-wger').on('change', '.check-wger', function () {
    exerciciosEscolhidos.push(exerciciosWger[Number($(this).val())]);
    renderizarEscolhidos();
    renderizarWger();
  });

  // remover o exercício selecionado
  $('#lista-escolhidos').on('click', '.btn-remover', function () {
    removerEscolhido(Number($(this).data('indice')));
  });
});