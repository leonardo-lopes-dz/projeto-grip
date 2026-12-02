// =========================================================
// TREINO EM ANDAMENTO — séries concluídas, progresso e cronômetro
// =========================================================

// Endereço do JSON Server (rodar: npx json-server db.json)
const API_URL = 'http://localhost:3000';

// Qual treino abrir? Vem no endereço: treino-andamento.html?id=abc
const parametros = new URLSearchParams(window.location.search);
const idTreino = parametros.get('id');

let treino = null;       // treino carregado do JSON Server
let segundos = 0;        // tempo de treino em segundos
let intervalo = null;    // guarda o setInterval do cronômetro (null = parado)

// =========================================================
// 1. CARREGAR O TREINO (GET no JSON Server)
// =========================================================
async function carregarTreino() {
  const lista = document.querySelector('#lista-execucao');

  // sem id no endereço: não há o que mostrar
  if (!idTreino) {
    document.querySelector('#nome-treino').textContent = 'Nenhum treino selecionado';
    lista.innerHTML = '<li class="text-secondary">Escolha um treino na página <a href="treinos.html">Treinos</a> e clique em "Iniciar".</li>';
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/treinos/${idTreino}`);

    // 404: o servidor respondeu, mas esse treino não existe
    if (resposta.status === 404) {
      alert('Treino não encontrado. Você será levado para a lista de treinos.');
      window.location.href = 'treinos.html';
      return;
    }

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    treino = await resposta.json();

    document.querySelector('#nome-treino').textContent = treino.nome;
    renderizarExercicios();
    atualizarProgresso();
    iniciarCronometro(); // o tempo começa a contar quando o treino aparece
  } catch (erro) {
    document.querySelector('#nome-treino').textContent = 'Erro ao carregar';
    lista.innerHTML = '<li class="text-danger">Não foi possível carregar o treino. Verifique se o JSON Server está rodando.</li>';
    console.error(erro);
  }
}

// Monta os exercícios e as séries (o primeiro já vem aberto)
function renderizarExercicios() {
  const lista = document.querySelector('#lista-execucao');

  let html = '';
  treino.exercicios.forEach(function (exercicio, i) {
    const aberto = i === 0;

    let linhas = '';
    exercicio.series.forEach(function (serie, s) {
      linhas += `
        <tr>
          <th scope="row" class="text-nowrap">Série ${s + 1}</th>
          <td class="dado-numerico text-center">${serie.repeticoes}</td>
          <td class="dado-numerico text-center">${String(serie.carga).replace('.', ',')}</td>
          <td class="text-end">
            <input type="checkbox" class="form-check-input fs-2 m-0 serie-concluida" data-exercicio="${i}" aria-label="Série ${s + 1} de ${exercicio.nome} concluída">
          </td>
        </tr>
      `;
    });

    html += `
      <li class="card border-secondary">

        <div class="d-flex align-items-center gap-2 p-2">
          <button type="button" class="btn btn-expandir d-flex align-items-center justify-content-between flex-grow-1 gap-2 text-start" data-bs-toggle="collapse" data-bs-target="#execucao-exercicio-${i}" aria-expanded="${aberto}" aria-controls="execucao-exercicio-${i}">
            <span>
              <span class="d-block fw-bold">${exercicio.nome}</span>
              <span class="d-block small text-secondary" id="series-exercicio-${i}">0 de ${exercicio.series.length} séries concluídas</span>
            </span>
            <i class="bi bi-chevron-down" aria-hidden="true"></i>
          </button>
        </div>

        <div class="collapse ${aberto ? 'show' : ''}" id="execucao-exercicio-${i}">
          <div class="px-3 pb-3">

            <table class="table align-middle tabela-series mb-0" style="--bs-table-cell-padding-y: 1rem;">
              <thead>
                <tr>
                  <th scope="col" class="small text-secondary fw-semibold w-25">Série</th>
                  <th scope="col" class="small text-secondary fw-semibold w-25 text-center">Reps</th>
                  <th scope="col" class="small text-secondary fw-semibold w-25 text-center">Carga (kg)</th>
                  <th scope="col" class="small text-secondary fw-semibold w-25 text-end">
                    <i class="bi bi-check2-square" aria-hidden="true"></i><span class="visually-hidden">Concluída</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                ${linhas}
              </tbody>
            </table>

          </div>
        </div>

      </li>
    `;
  });

  lista.innerHTML = html;
}

// =========================================================
// 2. PROGRESSO (conta os checkboxes marcados)
// =========================================================
function atualizarProgresso() {
  const todas = document.querySelectorAll('.serie-concluida');
  const marcadas = document.querySelectorAll('.serie-concluida:checked');

  const total = todas.length;
  const concluidas = marcadas.length;

  let porcentagem = 0;
  if (total > 0) {
    porcentagem = Math.round((concluidas / total) * 100);
  }

  // painel geral
  document.querySelector('#progresso-porcentagem').textContent = `${porcentagem}%`;
  document.querySelector('#progresso-barra .progress-bar').style.width = `${porcentagem}%`;
  document.querySelector('#progresso-barra').setAttribute('aria-valuenow', porcentagem);
  document.querySelector('#progresso-series').textContent = `${concluidas} de ${total} séries concluídas`;

  // contador de cada exercício
  treino.exercicios.forEach(function (exercicio, i) {
    const marcadasExercicio = document.querySelectorAll(`.serie-concluida[data-exercicio="${i}"]:checked`).length;
    document.querySelector(`#series-exercicio-${i}`).textContent =
      `${marcadasExercicio} de ${exercicio.series.length} séries concluídas`;
  });
}

// =========================================================
// 3. CRONÔMETRO
// =========================================================

// Coloca um zero à esquerda: 5 vira "05"
function doisDigitos(numero) {
  return numero < 10 ? `0${numero}` : `${numero}`;
}

// Mostra os segundos no formato 00:00:00
function mostrarTempo() {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const resto = segundos % 60;

  document.querySelector('#cronometro').textContent =
    `${doisDigitos(horas)}:${doisDigitos(minutos)}:${doisDigitos(resto)}`;
}

// setInterval: executa a função a cada 1000 ms (1 segundo)
function iniciarCronometro() {
  intervalo = setInterval(function () {
    segundos++;
    mostrarTempo();
  }, 1000);
}

// clearInterval: para o setInterval
function pararCronometro() {
  clearInterval(intervalo);
  intervalo = null;
}

// =========================================================
// 4. EVENTOS
// =========================================================
$(document).ready(function () {
  carregarTreino();

  // marcar/desmarcar série (checkboxes criados pelo JavaScript: delegação de eventos)
  $('#lista-execucao').on('change', '.serie-concluida', atualizarProgresso);

  // Pausar / Retomar
  $('#btn-pausar').on('click', function () {
    if (!treino) {
      return; // treino ainda não carregou
    }

    if (intervalo) {
      pararCronometro();
      $(this).html('<i class="bi bi-play-fill me-1" aria-hidden="true"></i>Retomar');

      // pausado: trava os checkboxes
      $('.serie-concluida').prop('disabled', true);
    } else {
      iniciarCronometro();
      $(this).html('<i class="bi bi-pause-fill me-1" aria-hidden="true"></i>Pausar');

      // retomou: destrava os checkboxes
      $('.serie-concluida').prop('disabled', false);
    }
  });

  // Finalizar treino
  $('#btn-finalizar').on('click', function () {
    if (!treino) {
      return;
    }

    const total = document.querySelectorAll('.serie-concluida').length;
    const concluidas = document.querySelectorAll('.serie-concluida:checked').length;

    if (concluidas < total) {
      const continuar = confirm(`Você concluiu ${concluidas} de ${total} séries. Finalizar mesmo assim?`);
      if (!continuar) {
        return;
      }
    }

    pararCronometro();
    // treino encerrado: trava checkboxes e botões
    $('.serie-concluida, #btn-pausar, #btn-finalizar').prop('disabled', true);

    // preenche o modal com o resumo do treino
    let porcentagem = 0;
    if (total > 0) {
      porcentagem = Math.round((concluidas / total) * 100);
    }

    document.querySelector('#finalizado-nome').textContent = treino.nome;
    document.querySelector('#finalizado-series').textContent = `${concluidas}/${total}`;
    document.querySelector('#finalizado-porcentagem').textContent = `${porcentagem}%`;
    document.querySelector('#finalizado-tempo').textContent = document.querySelector('#cronometro').textContent;

    // abre o modal pelo JavaScript (função do próprio Bootstrap)
    bootstrap.Modal.getOrCreateInstance('#modal-treino-finalizado').show();
  });
});