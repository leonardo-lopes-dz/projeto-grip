// =========================================================
// PERFIL — validação, localStorage, máscaras e cálculo de saúde
// =========================================================

const form = document.querySelector('#form-perfil');
const camposDados = document.querySelector('#dados-pessoais-campos');

const campoNome = document.querySelector('#perfil-nome');
const campoCpf = document.querySelector('#perfil-cpf');
const campoTelefone = document.querySelector('#perfil-telefone');
const campoEmail = document.querySelector('#perfil-email');
const campoAltura = document.querySelector('#perfil-altura');
const campoPeso = document.querySelector('#perfil-peso');
const campoIdade = document.querySelector('#perfil-idade');

// ---------------------------------------------------------
// 1. MENSAGENS DE ERRO PERSONALIZADAS (balões do navegador)
// ---------------------------------------------------------

// Cada campo com a sua mensagem
const mensagensErro = [
  { campo: campoNome, mensagem: 'Informe seu nome completo, só com letras (mínimo de 3 caracteres).' },
  { campo: campoCpf, mensagem: 'Informe um CPF no formato 000.000.000-00.' },
  { campo: campoTelefone, mensagem: 'Informe um telefone no formato (00) 00000-0000.' },
  { campo: campoEmail, mensagem: 'Por favor, insira um e-mail válido (ex: nome@exemplo.com).' },
  { campo: campoAltura, mensagem: 'Informe a altura entre 100 e 250 cm.' },
  { campo: campoPeso, mensagem: 'Informe o peso entre 30 e 300 kg.' },
  { campo: campoIdade, mensagem: 'Informe a idade entre 12 e 120 anos.' }
];

mensagensErro.forEach(function (item) {
  // invalid: o campo não passou na validação → mostra a mensagem
  item.campo.addEventListener('invalid', function () {
    item.campo.setCustomValidity(item.mensagem);
  });

  // input: limpa a mensagem ao digitar novamente
  item.campo.addEventListener('input', function () {
    item.campo.setCustomValidity('');
  });
});

// Validação personalizada com Regex: o nome só aceita letras (com acento) e espaços
const regexNome = /^[A-Za-zÀ-ÿ\s]+$/;

campoNome.addEventListener('input', function () {
  if (!regexNome.test(campoNome.value)) {
    campoNome.setCustomValidity('O nome deve conter apenas letras e espaços.');
  }
});

// ---------------------------------------------------------
// 2. CÁLCULO DE SAÚDE (IMC e gasto basal)
// ---------------------------------------------------------
function calcularSaude(pessoa) {
  const peso = parseFloat(pessoa.peso);
  const altura = parseFloat(pessoa.altura);
  const idade = parseFloat(pessoa.idade);

  // IMC = peso ÷ altura² (altura em metros)
  const alturaMetros = altura / 100;
  const imc = peso / (alturaMetros * alturaMetros);

  let faixa;
  if (imc < 18.5) {
    faixa = 'Abaixo do peso';
  } else if (imc < 25) {
    faixa = 'Peso saudável';
  } else if (imc < 30) {
    faixa = 'Sobrepeso';
  } else {
    faixa = 'Obesidade';
  }

  // Gasto basal (fórmula de Mifflin-St Jeor): +5 para homens, -161 para mulheres
  let gasto = 10 * peso + 6.25 * altura - 5 * idade;
  if (pessoa.sexo === 'masculino') {
    gasto = gasto + 5;
  } else {
    gasto = gasto - 161;
  }

  document.querySelector('#perfil-imc').textContent = imc.toFixed(1).replace('.', ',');
  document.querySelector('#perfil-imc-faixa').textContent = faixa;
  document.querySelector('#perfil-gasto').textContent = Math.round(gasto);
}

// ---------------------------------------------------------
// 3. LOCALSTORAGE: carregar os dados salvos
// ---------------------------------------------------------
function carregarPerfil() {
  const dados = localStorage.getItem('dadosPerfil');

  if (!dados) {
    return; // nada salvo ainda: ficam os valores de exemplo do HTML
  }

  const pessoa = JSON.parse(dados);

  campoNome.value = pessoa.nome;
  campoCpf.value = pessoa.cpf;
  campoTelefone.value = pessoa.telefone;
  campoEmail.value = pessoa.email;
  campoAltura.value = pessoa.altura;
  campoPeso.value = pessoa.peso;
  campoIdade.value = pessoa.idade;

  // marca o radio do sexo salvo
  document.querySelector(`input[name="sexo"][value="${pessoa.sexo}"]`).checked = true;

  calcularSaude(pessoa);
}

// ---------------------------------------------------------
// 4. SUBMIT: valida e salva no localStorage
// ---------------------------------------------------------
form.addEventListener('submit', function (event) {
  event.preventDefault(); // impede o recarregamento da página

  if (!form.checkValidity()) {
    alert('Por favor, corrija os campos destacados antes de enviar.');
    return;
  }

  // objeto literal com os dados do formulário
  const pessoa = {
    nome: campoNome.value,
    sexo: document.querySelector('input[name="sexo"]:checked').value,
    cpf: campoCpf.value,
    telefone: campoTelefone.value,
    email: campoEmail.value,
    altura: campoAltura.value,
    peso: campoPeso.value,
    idade: campoIdade.value
  };

  localStorage.setItem('dadosPerfil', JSON.stringify(pessoa));

  calcularSaude(pessoa);
  camposDados.disabled = true; // trava os campos de novo

  // mensagem de sucesso com animação do jQuery
  $('#resultado')
    .html(`<div class="alert alert-success mb-0">Dados de ${pessoa.nome} salvos com sucesso!</div>`)
    .hide()
    .fadeIn(800);
});

// ---------------------------------------------------------
// 5. AO CARREGAR A PÁGINA
// ---------------------------------------------------------
$(document).ready(function () {
  carregarPerfil();

  // máscaras de entrada (jQuery Mask Plugin)
  $('#perfil-cpf').mask('000.000.000-00');
  $('#perfil-telefone').mask('(00) 00000-0000');

  // botão Editar: destrava os campos
  $('#dados-editar').on('click', function () {
    camposDados.disabled = false;
    campoNome.focus();
  });
});
