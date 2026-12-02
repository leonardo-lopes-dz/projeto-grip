// =========================================================
// EXERCÍCIOS — busca na Wger, salva e lista no JSON Server
// =========================================================

// Endereços das APIs
const API_URL = 'http://localhost:3000';     // JSON Server (rodar: npx json-server db.json)
const WGER_URL = 'https://wger.de/api/v2';   // API pública Wger

// Nomes exibidos para cada valor dos <select>
const GRUPOS = {
  peito: 'Peito',
  costas: 'Costas',
  ombros: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  pernas: 'Pernas',
  abdomen: 'Abdômen'
};

const EQUIPAMENTOS = {
  barra: 'Barra',
  halteres: 'Halteres',
  'peso-corporal': 'Peso corporal'
};

// Filtros da Wger para cada valor dos <select>
// (a Wger junta bíceps e tríceps em "Arms", então esses dois usam o músculo)
const GRUPOS_WGER = {
  peito: 'category=11',
  costas: 'category=12',
  ombros: 'category=13',
  biceps: 'muscles=1',
  triceps: 'muscles=5',
  pernas: 'category=9',
  abdomen: 'category=10'
};

const EQUIPAMENTOS_WGER = {
  barra: 'equipment=1',
  halteres: 'equipment=3',
  'peso-corporal': 'equipment=7'
};

// Dados carregados
let exerciciosSalvos = [];   // vindos do JSON Server
let exerciciosWger = [];     // vindos da Wger, já convertidos
let proximaPaginaWger = null; // endereço da próxima página da Wger

// =========================================================
// 1. EXERCÍCIOS SALVOS (JSON Server)
// =========================================================

// GET: busca os exercícios salvos
async function carregarExercicios() {
  const lista = document.querySelector('#lista-exercicios');
  lista.innerHTML = '<p class="col-12 text-secondary">Carregando...</p>';

  try {
    const resposta = await fetch(`${API_URL}/exercicios`);

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    exerciciosSalvos = await resposta.json();
    renderizarCards();
  } catch (erro) {
    lista.innerHTML = '<p class="col-12 text-danger">Não foi possível carregar seus exercícios. Verifique se o JSON Server está rodando.</p>';
    console.error(erro);
  }
}

// Monta os cards na tela, aplicando os filtros da página
function renderizarCards() {
  const lista = document.querySelector('#lista-exercicios');

  const busca = document.querySelector('#busca-exercicio').value.toLowerCase();
  const equipamento = document.querySelector('#filtro-equipamento').value;
  const grupo = document.querySelector('#filtro-grupo').value;

  const filtrados = exerciciosSalvos.filter(function (exercicio) {
    const passaBusca = exercicio.nome.toLowerCase().includes(busca);
    const passaEquipamento = equipamento === '' || exercicio.equipamento === EQUIPAMENTOS[equipamento];
    const passaGrupo = grupo === '' || exercicio.grupoMuscular === GRUPOS[grupo];
    return passaBusca && passaEquipamento && passaGrupo;
  });

  if (exerciciosSalvos.length === 0) {
    lista.innerHTML = '<p class="col-12 text-secondary">Você ainda não tem exercícios. Clique em "+ Exercício" para adicionar.</p>';
    return;
  }

  if (filtrados.length === 0) {
    lista.innerHTML = '<p class="col-12 text-secondary">Nenhum exercício encontrado com esses filtros.</p>';
    return;
  }

  let html = '';
  filtrados.forEach(function (exercicio) {
    // o card sempre mostra o ícone; a imagem aparece só nos detalhes (seta do card)
    html += `
      <div class="col">
        <div class="card border-secondary h-100 overflow-hidden">

          <div class="card-img-top card-img-exercicio d-flex align-items-center justify-content-center bg-body-tertiary">
            <i class="bi bi-lightning-charge-fill fs-1 text-primary" aria-hidden="true"></i>
          </div>

          <div class="card-body p-3 pb-2">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <h2 class="card-title fs-5 fw-bold mb-0">${exercicio.nome}</h2>

              <div class="d-flex flex-shrink-0 gap-1">
                <button type="button" class="btn btn-sm btn-icone btn-icone-excluir" data-id="${exercicio.id}" aria-label="Excluir ${exercicio.nome}">
                  <i class="bi bi-trash" aria-hidden="true"></i>
                </button>
                <button type="button" class="btn btn-sm btn-icone btn-icone-abrir" data-id="${exercicio.id}" data-bs-toggle="modal" data-bs-target="#modal-detalhes-exercicio" aria-label="Abrir ${exercicio.nome}">
                  <i class="bi bi-chevron-right" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>

          <hr class="mx-3 my-0">

          <div class="card-footer bg-transparent border-0 p-3 d-flex flex-wrap gap-2">
            <span class="badge text-bg-secondary">${exercicio.equipamento}</span>
            <span class="badge text-bg-primary">${exercicio.grupoMuscular}</span>
          </div>

        </div>
      </div>
    `;
  });

  lista.innerHTML = html;
  $('#lista-exercicios .col').hide().fadeIn(400);
}

// Preenche o modal de detalhes com os dados do exercício
// (o modal é aberto pelo próprio Bootstrap, pelo data-bs-toggle do botão)
function mostrarDetalhes(id) {
  const exercicio = exerciciosSalvos.find(item => item.id === id);

  document.querySelector('#detalhes-nome').textContent = exercicio.nome;
  document.querySelector('#detalhes-equipamento').textContent = exercicio.equipamento;
  document.querySelector('#detalhes-grupo').textContent = exercicio.grupoMuscular;
  document.querySelector('#detalhes-descricao').textContent = exercicio.descricao || 'Este exercício não tem descrição.';

  // com imagem: mostra a foto; sem imagem: mostra um ícone no lugar
  let imagem = `
    <div class="card-img-exercicio d-flex align-items-center justify-content-center bg-body-tertiary">
      <i class="bi bi-fire fs-1 text-secondary" aria-hidden="true"></i>
    </div>`;

  if (exercicio.imagem) {
    // object-fit: contain mostra a imagem inteira, sem cortar
    imagem = `<img src="${exercicio.imagem}" alt="${exercicio.nome}" style="width: 100%; max-height: 320px; object-fit: contain; background: #fff;">`;
  }

  document.querySelector('#detalhes-imagem').innerHTML = imagem;
}

// DELETE: exclui um exercício salvo
async function excluirExercicio(id) {
  const exercicio = exerciciosSalvos.find(item => item.id === id);

  if (!confirm(`Excluir "${exercicio.nome}" dos seus exercícios?`)) {
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/exercicios/${id}`, {
      method: 'DELETE'
    });

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    // tira da lista local e redesenha
    exerciciosSalvos = exerciciosSalvos.filter(item => item.id !== id);
    renderizarCards();
    renderizarBiblioteca(); // o botão "Adicionar" volta a ficar disponível
  } catch (erro) {
    alert('Não foi possível excluir o exercício. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
}

// =========================================================
// 2. BIBLIOTECA (API pública Wger)
// =========================================================

// Converte um exercício da Wger para o formato do GRIP
function converterExercicioWger(exercicioWger) {
  // nome e descrição: português (7); se não tiver, inglês (2)
  const traducao =
    exercicioWger.translations.find(t => t.language === 7) ||
    exercicioWger.translations.find(t => t.language === 2);

  if (!traducao) {
    return null; // sem nome em português nem inglês: ignora
  }

  // grupo muscular a partir da categoria da Wger
  const idsMusculos = exercicioWger.muscles.map(musculo => musculo.id);
  let grupoMuscular;

  switch (exercicioWger.category.id) {
    case 11: grupoMuscular = 'Peito'; break;
    case 12: grupoMuscular = 'Costas'; break;
    case 13: grupoMuscular = 'Ombros'; break;
    case 9:
    case 14: grupoMuscular = 'Pernas'; break;
    case 10: grupoMuscular = 'Abdômen'; break;
    case 8:
      // "Arms": se trabalha o tríceps, é Tríceps; senão, Bíceps
      grupoMuscular = idsMusculos.includes(5) ? 'Tríceps' : 'Bíceps';
      break;
    default:
      grupoMuscular = exercicioWger.category.name; // ex.: Cardio
  }

  // equipamento a partir do primeiro equipamento da Wger
  const idsEquipamentos = exercicioWger.equipment.map(item => item.id);
  let equipamento = 'Outro';

  if (idsEquipamentos.length === 0 || idsEquipamentos.includes(7)) {
    equipamento = 'Peso corporal';
  } else if (idsEquipamentos.includes(1) || idsEquipamentos.includes(2)) {
    equipamento = 'Barra';
  } else if (idsEquipamentos.includes(3)) {
    equipamento = 'Halteres';
  }

  // imagem principal (se houver)
  const imagemPrincipal = exercicioWger.images.find(img => img.is_main) || exercicioWger.images[0];

  return {
    wgerId: exercicioWger.id,
    nome: traducao.name,
    grupoMuscular: grupoMuscular,
    equipamento: equipamento,
    // a descrição vem com tags HTML; a Regex remove as tags
    descricao: (traducao.description || '').replace(/<[^>]*>/g, '').trim(),
    imagem: imagemPrincipal ? imagemPrincipal.image : ''
  };
}

// GET na Wger. novaBusca = true recomeça do zero (filtros mudaram)
async function buscarExerciciosWger(novaBusca) {
  const mensagem = document.querySelector('#biblioteca-mensagem');
  const btnCarregarMais = document.querySelector('#biblioteca-carregar-mais');

  let url;

  if (novaBusca) {
    const grupo = document.querySelector('#biblioteca-grupo').value;
    const equipamento = document.querySelector('#biblioteca-equipamento').value;

    // monta a URL com os filtros escolhidos
    url = `${WGER_URL}/exerciseinfo/?limit=50`;
    if (grupo) {
      url += `&${GRUPOS_WGER[grupo]}`;
    }
    if (equipamento) {
      url += `&${EQUIPAMENTOS_WGER[equipamento]}`;
    }

    exerciciosWger = [];
    document.querySelector('#lista-biblioteca').innerHTML = '';
  } else {
    url = proximaPaginaWger;
  }

  mensagem.textContent = 'Carregando...';
  btnCarregarMais.classList.add('d-none');

  try {
    const resposta = await fetch(url);

    if (!resposta.ok) {
      throw new Error(`Erro da Wger: ${resposta.status}`);
    }

    const dados = await resposta.json();

    dados.results.forEach(function (exercicioWger) {
      const exercicio = converterExercicioWger(exercicioWger);
      if (exercicio) {
        exerciciosWger.push(exercicio);
      }
    });

    // se existir próxima página, mostra o botão "Carregar mais"
    proximaPaginaWger = dados.next;
    if (proximaPaginaWger) {
      btnCarregarMais.classList.remove('d-none');
    }

    renderizarBiblioteca();
  } catch (erro) {
    mensagem.textContent = 'Não foi possível carregar os exercícios da Wger. Verifique sua conexão e tente novamente.';
    console.error(erro);
  }
}

// Monta a lista do modal, aplicando a busca por nome
function renderizarBiblioteca() {
  const lista = document.querySelector('#lista-biblioteca');
  const mensagem = document.querySelector('#biblioteca-mensagem');
  const busca = document.querySelector('#biblioteca-busca').value.toLowerCase();

  const filtrados = exerciciosWger.filter(exercicio => exercicio.nome.toLowerCase().includes(busca));

  if (filtrados.length === 0) {
    lista.innerHTML = '';
    mensagem.textContent = 'Nenhum exercício encontrado. Tente outro nome, outros filtros ou "Carregar mais".';
    return;
  }

  mensagem.textContent = '';

  let html = '';
  filtrados.forEach(function (exercicio) {
    // já foi salvo? então o botão fica desativado
    const jaSalvo = exerciciosSalvos.some(item => item.wgerId === exercicio.wgerId);

    let botao = `
      <button type="button" class="btn btn-primary btn-sm fw-bold flex-shrink-0 btn-adicionar" data-wger-id="${exercicio.wgerId}" aria-label="Adicionar ${exercicio.nome}">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Adicionar
      </button>`;

    if (jaSalvo) {
      botao = `
      <button type="button" class="btn btn-outline-secondary btn-sm fw-bold flex-shrink-0" disabled>
        <i class="bi bi-check-lg me-1" aria-hidden="true"></i>Adicionado
      </button>`;
    }

    html += `
      <li class="list-group-item p-0">
        <div class="d-flex align-items-center gap-2 p-2">
          <button type="button" class="btn btn-expandir d-flex align-items-center justify-content-between flex-grow-1 gap-2 text-start fw-semibold" data-bs-toggle="collapse" data-bs-target="#wger-${exercicio.wgerId}" aria-expanded="false" aria-controls="wger-${exercicio.wgerId}">
            <span>${exercicio.nome}</span>
            <i class="bi bi-chevron-down" aria-hidden="true"></i>
          </button>
          ${botao}
        </div>

        <div class="collapse" id="wger-${exercicio.wgerId}" data-bs-parent="#lista-biblioteca">
          <div class="px-3 pb-3">
            <p class="small text-secondary mb-2">${exercicio.descricao || 'Sem descrição.'}</p>
            <div class="d-flex flex-wrap gap-2">
              <span class="badge text-bg-secondary">${exercicio.equipamento}</span>
              <span class="badge text-bg-primary">${exercicio.grupoMuscular}</span>
            </div>
          </div>
        </div>
      </li>
    `;
  });

  lista.innerHTML = html;
}

// POST: salva no JSON Server o exercício escolhido na Wger
async function adicionarExercicio(wgerId) {
  const exercicio = exerciciosWger.find(item => item.wgerId === wgerId);

  try {
    const resposta = await fetch(`${API_URL}/exercicios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(exercicio)
    });

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    const exercicioSalvo = await resposta.json();

    // adiciona na lista local e redesenha as duas listas
    exerciciosSalvos.push(exercicioSalvo);
    renderizarCards();
    renderizarBiblioteca();
  } catch (erro) {
    alert('Não foi possível salvar o exercício. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
}

// =========================================================
// 3. EVENTOS
// =========================================================
$(document).ready(function () {
  // carrega os exercícios salvos ao abrir a página
  carregarExercicios();

  // impede que o Enter nos campos de busca recarregue a página
  $('form[role="search"]').on('submit', function (event) {
    event.preventDefault();
  });

  // filtros da página
  $('#busca-exercicio').on('input', renderizarCards);
  $('#filtro-equipamento, #filtro-grupo').on('change', renderizarCards);

  // abre o modal: busca na Wger só na primeira vez
  $('#btn-novo-exercicio').on('click', function () {
    if (exerciciosWger.length === 0) {
      buscarExerciciosWger(true);
    }
  });

  // filtros do modal: grupo e equipamento buscam de novo na Wger
  $('#biblioteca-grupo, #biblioteca-equipamento').on('change', function () {
    buscarExerciciosWger(true);
  });

  // busca por nome: filtra o que já foi carregado
  $('#biblioteca-busca').on('input', renderizarBiblioteca);

  // próxima página da Wger
  $('#biblioteca-carregar-mais').on('click', function () {
    buscarExerciciosWger(false);
  });

  // Os botões abaixo são criados pelo JavaScript depois que a página carrega.
  // Por isso o evento fica na lista (que já existe) e o jQuery repassa
  // o clique para o botão certo (delegação de eventos).
  $('#lista-biblioteca').on('click', '.btn-adicionar', function () {
    const wgerId = Number($(this).data('wger-id'));
    $(this).prop('disabled', true); // evita clique duplo
    adicionarExercicio(wgerId);
  });

  $('#lista-exercicios').on('click', '.btn-icone-excluir', function () {
    excluirExercicio(String($(this).data('id')));
  });

  $('#lista-exercicios').on('click', '.btn-icone-abrir', function () {
    mostrarDetalhes(String($(this).data('id')));
  });
});