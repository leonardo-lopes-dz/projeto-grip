// =========================================================
// NOVO TREINO — escolhe exercícios salvos, define séries e salva
// =========================================================

// Endereço do JSON Server (rodar: npx json-server db.json)
const API_URL = 'http://localhost:3000';

// Endereço base das fotos no Cloudinary (w_800 = largura de 800px)
const CLOUDINARY_URL = 'https://res.cloudinary.com/ids4qzpd/image/upload/w_800,f_auto,q_auto/';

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

// Dados da página
let exerciciosSalvos = [];   // todos os exercícios do JSON Server (para o modal)
let exerciciosDoTreino = []; // exercícios escolhidos para este treino, com as séries

// Editar ou criar?
// Se o endereço for treino.html?id=abc, estamos editando o treino "abc".
// O URLSearchParams lê os parâmetros que vêm depois do "?" no endereço.
const parametros = new URLSearchParams(window.location.search);
const idTreino = parametros.get('id'); // null quando é um treino novo

// =========================================================
// 1. VALIDAÇÃO DO TÍTULO (mensagem personalizada)
// =========================================================
const campoTitulo = document.querySelector('#treino-titulo');
campoTitulo.addEventListener('invalid', function () {
  campoTitulo.setCustomValidity('Dê um título ao treino (mínimo de 3 caracteres).');
});
campoTitulo.addEventListener('input', function () {
  campoTitulo.setCustomValidity('');
});

// =========================================================
// 2. EDIÇÃO: carrega o treino salvo (GET no JSON Server)
// =========================================================
async function carregarTreino(id) {
  // troca os textos da página para o modo de edição
  document.querySelector('#titulo-pagina').textContent = 'Editar treino';
  document.querySelector('#btn-salvar-treino').textContent = 'Salvar alterações';

  try {
    const resposta = await fetch(`${API_URL}/treinos/${id}`);

    // 404: o servidor respondeu, mas esse treino não existe (ex.: foi excluído)
    if (resposta.status === 404) {
      alert('Treino não encontrado. Você será levado para a lista de treinos.');
      window.location.href = 'treinos.html';
      return;
    }

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    const treino = await resposta.json();

    // preenche o formulário com os dados salvos
    campoTitulo.value = treino.nome;
    document.querySelector('#treino-descricao').value = treino.descricao;
    exerciciosDoTreino = treino.exercicios;

    // foto: treinos antigos, sem foto salva, ficam com a primeira opção
    if (treino.imagem) {
      document.querySelector('#treino-foto').value = treino.imagem;
      atualizarPrevia();
    }

    renderizarTreino(-1);
    renderizarModal(); // marca como "Adicionado" os que já estão no treino
  } catch (erro) {
    alert('Não foi possível carregar o treino. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
}

// Mostra a prévia da foto escolhida no <select>
function atualizarPrevia() {
  const caminho = document.querySelector('#treino-foto').value;
  document.querySelector('#treino-foto-previa').src = CLOUDINARY_URL + caminho;
}

// =========================================================
// 3. MODAL: EXERCÍCIOS SALVOS (GET no JSON Server)
// =========================================================
async function carregarExercicios() {
  const mensagem = document.querySelector('#modal-mensagem');
  mensagem.textContent = 'Carregando...';

  try {
    const resposta = await fetch(`${API_URL}/exercicios`);

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    exerciciosSalvos = await resposta.json();
    renderizarModal();
  } catch (erro) {
    mensagem.textContent = 'Não foi possível carregar seus exercícios. Verifique se o JSON Server está rodando.';
    console.error(erro);
  }
}

// Monta a lista do modal, aplicando os filtros
function renderizarModal() {
  const lista = document.querySelector('#lista-modal-exercicios');
  const mensagem = document.querySelector('#modal-mensagem');

  const busca = document.querySelector('#modal-busca').value.toLowerCase();
  const equipamento = document.querySelector('#modal-equipamento').value;
  const grupo = document.querySelector('#modal-grupo').value;

  const filtrados = exerciciosSalvos.filter(function (exercicio) {
    const passaBusca = exercicio.nome.toLowerCase().includes(busca);
    const passaEquipamento = equipamento === '' || exercicio.equipamento === EQUIPAMENTOS[equipamento];
    const passaGrupo = grupo === '' || exercicio.grupoMuscular === GRUPOS[grupo];
    return passaBusca && passaEquipamento && passaGrupo;
  });

  if (exerciciosSalvos.length === 0) {
    lista.innerHTML = '';
    mensagem.innerHTML = 'Você ainda não salvou exercícios. Adicione alguns na página <a href="exercicios.html">Exercícios</a>.';
    return;
  }

  if (filtrados.length === 0) {
    lista.innerHTML = '';
    mensagem.textContent = 'Nenhum exercício encontrado com esses filtros.';
    return;
  }

  mensagem.textContent = '';

  let html = '';
  filtrados.forEach(function (exercicio) {
    // já está no treino? então o botão fica desativado
    const jaNoTreino = exerciciosDoTreino.some(item => item.exercicioId === exercicio.id);

    let botao = `
      <button type="button" class="btn btn-primary btn-sm fw-bold flex-shrink-0 btn-adicionar" data-id="${exercicio.id}" aria-label="Adicionar ${exercicio.nome} ao treino">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Adicionar
      </button>`;

    if (jaNoTreino) {
      botao = `
      <button type="button" class="btn btn-outline-secondary btn-sm fw-bold flex-shrink-0" disabled>
        <i class="bi bi-check-lg me-1" aria-hidden="true"></i>Adicionado
      </button>`;
    }

    html += `
      <li class="list-group-item d-flex align-items-center justify-content-between gap-3 p-3">
        <div>
          <span class="d-block fw-semibold">${exercicio.nome}</span>
          <div class="d-flex flex-wrap gap-1 mt-1">
            <span class="badge text-bg-secondary">${exercicio.equipamento}</span>
            <span class="badge text-bg-primary">${exercicio.grupoMuscular}</span>
          </div>
        </div>
        ${botao}
      </li>
    `;
  });

  lista.innerHTML = html;
}

// Adiciona um exercício ao treino, já com 1 série
function adicionarAoTreino(id) {
  const exercicio = exerciciosSalvos.find(item => item.id === id);

  exerciciosDoTreino.push({
    exercicioId: exercicio.id,
    nome: exercicio.nome,
    grupoMuscular: exercicio.grupoMuscular,
    equipamento: exercicio.equipamento,
    series: [
      { repeticoes: 10, carga: '' } // carga vazia: o usuário precisa preencher
    ]
  });

  renderizarTreino(exerciciosDoTreino.length - 1); // deixa o novo exercício aberto
  renderizarModal();
}

// =========================================================
// 4. LISTA DE EXERCÍCIOS DO TREINO
// =========================================================

// indiceAberto: qual exercício fica expandido depois de redesenhar
function renderizarTreino(indiceAberto) {
  const lista = document.querySelector('#lista-treino');

  if (exerciciosDoTreino.length === 0) {
    lista.innerHTML = '<li class="text-secondary">Nenhum exercício adicionado. Clique em "Adicionar exercício".</li>';
    return;
  }

  let html = '';
  exerciciosDoTreino.forEach(function (exercicio, i) {
    const aberto = i === indiceAberto;
    const qtdSeries = exercicio.series.length;
    const textoSeries = qtdSeries === 1 ? '1 série' : `${qtdSeries} séries`;

    // linhas da tabela de séries
    let linhas = '';
    exercicio.series.forEach(function (serie, s) {
      linhas += `
        <tr>
          <th scope="row" class="text-nowrap">Série ${s + 1}</th>
          <td><input type="number" class="form-control form-control-sm campo-serie" data-exercicio="${i}" data-serie="${s}" data-campo="repeticoes" value="${serie.repeticoes}" min="1" required inputmode="numeric" aria-label="Repetições da série ${s + 1} de ${exercicio.nome}"></td>
          <td><input type="number" class="form-control form-control-sm campo-serie" data-exercicio="${i}" data-serie="${s}" data-campo="carga" value="${serie.carga}" min="0.5" step="0.5" required inputmode="decimal" aria-label="Carga em kg da série ${s + 1} de ${exercicio.nome}"></td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-icone btn-icone-excluir btn-remover-serie" data-exercicio="${i}" data-serie="${s}" aria-label="Excluir série ${s + 1} de ${exercicio.nome}">
              <i class="bi bi-trash" aria-hidden="true"></i>
            </button>
          </td>
        </tr>
      `;
    });

    html += `
      <li class="card border-secondary">

        <div class="d-flex align-items-center gap-2 p-2">
          <button type="button" class="btn btn-expandir d-flex align-items-center justify-content-between flex-grow-1 gap-2 text-start" data-bs-toggle="collapse" data-bs-target="#treino-exercicio-${i}" aria-expanded="${aberto}" aria-controls="treino-exercicio-${i}">
            <span>
              <span class="d-block fw-bold">${exercicio.nome}</span>
              <span class="d-block small text-secondary">${textoSeries}</span>
            </span>
            <i class="bi bi-chevron-down" aria-hidden="true"></i>
          </button>
          <button type="button" class="btn btn-sm btn-icone btn-icone-excluir flex-shrink-0 btn-remover-exercicio" data-exercicio="${i}" aria-label="Remover ${exercicio.nome} do treino">
            <i class="bi bi-trash" aria-hidden="true"></i>
          </button>
        </div>

        <div class="collapse ${aberto ? 'show' : ''}" id="treino-exercicio-${i}">
          <div class="px-3 pb-3">

            <table class="table table-sm align-middle tabela-series mb-2">
              <colgroup>
                <col class="tabela-col-serie">
                <col>
                <col>
                <col class="tabela-col-acao">
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" class="small text-secondary fw-semibold">Série</th>
                  <th scope="col" class="small text-secondary fw-semibold">Reps</th>
                  <th scope="col" class="small text-secondary fw-semibold">Carga (kg)</th>
                  <th scope="col"><span class="visually-hidden">Excluir</span></th>
                </tr>
              </thead>
              <tbody>
                ${linhas}
              </tbody>
            </table>

            <button type="button" class="btn btn-outline-primary btn-sm fw-bold btn-adicionar-serie" data-exercicio="${i}" aria-label="Adicionar série em ${exercicio.nome}">
              <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Adicionar série
            </button>

          </div>
        </div>

      </li>
    `;
  });

  lista.innerHTML = html;

  // Mensagens personalizadas para repetições e carga.
  // Os campos acabaram de ser criados, então o evento "invalid" é ligado aqui.
  $('#lista-treino .campo-serie').on('invalid', function () {
    if ($(this).data('campo') === 'repeticoes') {
      this.setCustomValidity('As repetições devem ser maiores que 0.');
    } else {
      this.setCustomValidity('A carga deve ser maior que 0 kg (use valores de 0,5 em 0,5).');
    }
  });
}

// Confere os exercícios antes de salvar (reforço da validação do HTML)
function validarExercicios() {
  if (exerciciosDoTreino.length === 0) {
    alert('Adicione pelo menos um exercício ao treino.');
    return false;
  }

  for (const exercicio of exerciciosDoTreino) {
    if (exercicio.series.length === 0) {
      alert(`O exercício "${exercicio.nome}" precisa ter pelo menos uma série.`);
      return false;
    }

    for (const serie of exercicio.series) {
      // !(valor > 0) também pega campo vazio (NaN) e texto
      if (!(serie.repeticoes > 0) || !(serie.carga > 0)) {
        alert(`Confira as séries de "${exercicio.nome}": repetições e carga devem ser maiores que 0.`);
        return false;
      }
    }
  }

  return true;
}

// =========================================================
// 5. SALVAR O TREINO (POST para criar, PUT para editar)
// =========================================================
const form = document.querySelector('#form-treino');

form.addEventListener('submit', async function (event) {
  event.preventDefault(); // impede o recarregamento da página

  if (!form.checkValidity()) {
    alert('Por favor, corrija os campos destacados antes de salvar.');
    return;
  }

  if (!validarExercicios()) {
    return;
  }

  // objeto literal com o treino e os exercícios dentro dele
  const treino = {
    nome: campoTitulo.value.trim(),
    descricao: document.querySelector('#treino-descricao').value.trim(),
    imagem: document.querySelector('#treino-foto').value,
    exercicios: exerciciosDoTreino
  };

  // novo treino: POST em /treinos
  // editando: PUT em /treinos/id (substitui o treino salvo pelos dados novos)
  let url = `${API_URL}/treinos`;
  let metodo = 'POST';

  if (idTreino) {
    url = `${API_URL}/treinos/${idTreino}`;
    metodo = 'PUT';
  }

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(treino)
    });

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    // treino salvo: volta para a lista de treinos
    window.location.href = 'treinos.html';
  } catch (erro) {
    alert('Não foi possível salvar o treino. Verifique se o JSON Server está rodando.');
    console.error(erro);
  }
});

// =========================================================
// 6. EVENTOS
// =========================================================
$(document).ready(function () {
  carregarExercicios();
  renderizarTreino(-1);

  // se veio um id no endereço, carrega o treino para editar
  if (idTreino) {
    carregarTreino(idTreino);
  }

  // impede que o Enter na busca do modal envie o formulário
  $('form[role="search"]').on('submit', function (event) {
    event.preventDefault();
  });

  // troca da foto do treino: atualiza a prévia
  $('#treino-foto').on('change', atualizarPrevia);

  // filtros do modal
  $('#modal-busca').on('input', renderizarModal);
  $('#modal-equipamento, #modal-grupo').on('change', renderizarModal);

  // Os botões abaixo são criados pelo JavaScript depois que a página carrega.
  // Por isso o evento fica na lista (que já existe) e o jQuery repassa
  // o clique para o botão certo (delegação de eventos).

  // modal: adicionar exercício ao treino
  $('#lista-modal-exercicios').on('click', '.btn-adicionar', function () {
    adicionarAoTreino(String($(this).data('id')));
  });

  // digitar repetições ou carga: guarda o valor (sem redesenhar a lista)
  $('#lista-treino').on('input', '.campo-serie', function () {
    const i = $(this).data('exercicio');
    const s = $(this).data('serie');
    const campo = $(this).data('campo');

    this.setCustomValidity(''); // limpa a mensagem ao digitar novamente
    exerciciosDoTreino[i].series[s][campo] = parseFloat($(this).val());
  });

  // adicionar série: copia os valores da última série
  $('#lista-treino').on('click', '.btn-adicionar-serie', function () {
    const i = $(this).data('exercicio');
    const series = exerciciosDoTreino[i].series;
    const ultima = series[series.length - 1] || { repeticoes: 10, carga: '' };

    series.push({ repeticoes: ultima.repeticoes, carga: ultima.carga });
    renderizarTreino(i);
  });

  // remover série
  $('#lista-treino').on('click', '.btn-remover-serie', function () {
    const i = $(this).data('exercicio');
    const s = $(this).data('serie');

    // o exercício precisa de pelo menos 1 série
    if (exerciciosDoTreino[i].series.length === 1) {
      alert('O exercício precisa ter pelo menos uma série. Para tirá-lo do treino, use a lixeira ao lado do nome.');
      return;
    }

    exerciciosDoTreino[i].series.splice(s, 1); // splice remove 1 item na posição s
    renderizarTreino(i);
  });

  // remover exercício do treino
  $('#lista-treino').on('click', '.btn-remover-exercicio', function () {
    const i = $(this).data('exercicio');

    exerciciosDoTreino.splice(i, 1);
    renderizarTreino(-1);
    renderizarModal(); // o botão "Adicionar" volta a ficar disponível
  });

  // Antes de validar, abre os exercícios que tiverem série inválida,
  // senão o navegador não consegue mostrar o erro num campo escondido
  $('#form-treino button[type="submit"]').on('click', function () {
    $('#lista-treino .campo-serie').each(function () {
      if (!this.checkValidity()) {
        $(this).closest('.collapse').addClass('show');
      }
    });
  });
});