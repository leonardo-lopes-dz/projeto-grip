// =========================================================
// INÍCIO — saudação, resumo dos treinos e treino de hoje
// =========================================================

// Endereço do JSON Server (rodar: npx json-server db.json)
const API_URL = 'http://localhost:3000';

// Endereço base das fotos no Cloudinary
const CLOUDINARY_URL = 'https://res.cloudinary.com/ids4qzpd/image/upload/';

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
  try {
    const resposta = await fetch(`${API_URL}/treinos`);

    if (!resposta.ok) {
      throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    const treinos = await resposta.json();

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
    document.querySelector('#maior-peso').textContent = `${String(maiorPeso).replace('.', ',')} kg`;

    mostrarTreinoDeHoje(treinos);
  } catch (erro) {
    document.querySelector('#destaque-titulo').textContent = 'Não foi possível carregar seus treinos';
    document.querySelector('#destaque-descricao').textContent = 'Verifique se o JSON Server está rodando.';
    console.error(erro);
  }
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
  const posicao = Math.floor(Math.random() * treinos.length);
  const treino = treinos[posicao];

  // sem descrição: mostra quantos exercícios o treino tem
  const qtd = treino.exercicios.length;
  const textoExercicios = qtd === 1 ? '1 exercício' : `${qtd} exercícios`;

  titulo.textContent = treino.nome;
  descricao.textContent = treino.descricao || textoExercicios;
  botao.href = `pages/treino-andamento.html?id=${treino.id}`;

  // foto do treino sorteado (treinos antigos, sem foto, mantêm a do HTML)
  if (treino.imagem) {
    const imagem = document.querySelector('#destaque-imagem');
    imagem.src = `${CLOUDINARY_URL}w_800,f_auto,q_auto/${treino.imagem}`;
    imagem.srcset = `
      ${CLOUDINARY_URL}w_400,f_auto,q_auto/${treino.imagem} 400w,
      ${CLOUDINARY_URL}w_800,f_auto,q_auto/${treino.imagem} 800w,
      ${CLOUDINARY_URL}w_1200,f_auto,q_auto/${treino.imagem} 1200w`;
    imagem.alt = treino.nome;
  }

  $('#destaque-titulo, #destaque-descricao').hide().fadeIn(600);
}

// ---------------------------------------------------------
// 3. AO CARREGAR A PÁGINA
// ---------------------------------------------------------
$(document).ready(function () {
  mostrarSaudacao();
  carregarResumo();
});