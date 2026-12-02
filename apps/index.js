// =========================================================
// INÍCIO — saudação, resumo dos treinos e treino de hoje
// (usa API_URL, quantidade, fotoCloudinary... do comum.js)
// =========================================================

// ---------------------------------------------------------
// 1. SAUDAÇÃO COM O NOME DO PERFIL (localStorage)
// ---------------------------------------------------------
function mostrarSaudacao() {
  const dados = localStorage.getItem('dadosPerfil');

  if (dados) {
    const pessoa = JSON.parse(dados);

    // split(' ') separa o nome nos espaços; [0] pega o primeiro nome
    const primeiroNome = pessoa.nome.split(' ')[0];
    document.querySelector('#saudacao').textContent = `Bem-vindo de volta, ${primeiroNome}.`;
  }
}

// ---------------------------------------------------------
// 2. RESUMO E TREINO DE HOJE (GET no JSON Server)
// ---------------------------------------------------------
async function carregarResumo() {
  let treinos;

  try {
    const resposta = await fetch(`${API_URL}/treinos`);

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    treinos = await resposta.json();
  } catch (erro) {
    document.querySelector('#destaque-titulo').textContent = 'Não foi possível carregar seus treinos';
    document.querySelector('#destaque-descricao').textContent = 'Verifique se o JSON Server está rodando.';
    console.error(erro);
    return;
  }

  // Card "Treinos": quantidade de treinos salvos
  document.querySelector('#total-treinos').textContent = treinos.length;

  // Card "Maior peso": maior carga entre todas as séries de todos os treinos
  let maiorPeso = 0;
  treinos.forEach(function (treino) {
    treino.exercicios.forEach(function (exercicio) {
      exercicio.series.forEach(function (serie) {
        if (serie.carga > maiorPeso) {
          maiorPeso = serie.carga;
        }
      });
    });
  });
  document.querySelector('#maior-peso').textContent = `${formatarNumero(maiorPeso)} kg`;

  mostrarTreinoDeHoje(treinos);
}

// Card "Treino de hoje": um treino sorteado
function mostrarTreinoDeHoje(treinos) {
  const titulo = document.querySelector('#destaque-titulo');
  const descricao = document.querySelector('#destaque-descricao');
  const botao = document.querySelector('#destaque-iniciar');

  // nenhum treino: o botão leva para criar o primeiro
  if (treinos.length === 0) {
    titulo.textContent = 'Você ainda não tem treinos';
    descricao.textContent = 'Crie seu primeiro treino para ele aparecer aqui.';
    botao.textContent = 'Criar treino';
    botao.href = 'pages/treino.html';
    return;
  }

  // Math.random() gera um número entre 0 e 0,999...;
  // multiplicado pela quantidade e arredondado para baixo vira uma posição da lista
  const treino = treinos[Math.floor(Math.random() * treinos.length)];

  titulo.textContent = treino.nome;
  // sem descrição: mostra quantos exercícios o treino tem
  descricao.textContent = treino.descricao || quantidade(treino.exercicios.length, 'exercício', 'exercícios');
  botao.href = `pages/treino-andamento.html?id=${treino.id}`;

  // foto do treino sorteado (ou a padrão)
  const foto = treino.imagem || FOTO_PADRAO_TREINO;
  const imagem = document.querySelector('#destaque-imagem');
  imagem.src = fotoCloudinary(foto, 800);
  imagem.srcset = srcsetCloudinary(foto);
  imagem.alt = treino.nome;

  $('#destaque-titulo, #destaque-descricao').hide().fadeIn(600);
}

// ---------------------------------------------------------
// 3. AO CARREGAR A PÁGINA
// ---------------------------------------------------------
$(document).ready(function () {
  mostrarSaudacao();
  carregarResumo();
});
