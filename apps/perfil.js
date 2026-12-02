// =========================================================
// PERFIL — validação, localStorage, máscaras e cálculo de saúde
// =========================================================

// Seleciona o formulário e o grupo de campos dos dados pessoais
const form = document.querySelector('#form-perfil');
const camposDados = document.querySelector('#dados-pessoais-campos');

// ---------------------------------------------------------
// 1. MENSAGENS DE ERRO PERSONALIZADAS (balões do navegador)
// ---------------------------------------------------------

// Regex: apenas letras (com acento) e espaços
const regexNome = /^[A-Za-zÀ-ÿ\s]+$/;

const campoNome = document.querySelector('#perfil-nome');
campoNome.addEventListener('invalid', function () {
  campoNome.setCustomValidity('Informe seu nome completo, só com letras (mínimo de 3 caracteres).');
});
campoNome.addEventListener('input', function () {
  campoNome.setCustomValidity(''); // limpa a mensagem ao digitar novamente

  // validação personalizada com Regex
  if (!regexNome.test(campoNome.value)) {
    campoNome.setCustomValidity('O nome deve conter apenas letras e espaços.');
  }
});

const campoCpf = document.querySelector('#perfil-cpf');
campoCpf.addEventListener('invalid', function () {
  campoCpf.setCustomValidity('Informe um CPF no formato 000.000.000-00.');
});
campoCpf.addEventListener('input', function () {
  campoCpf.setCustomValidity('');
});

const campoTelefone = document.querySelector('#perfil-telefone');
campoTelefone.addEventListener('invalid', function () {
  campoTelefone.setCustomValidity('Informe um telefone no formato (00) 00000-0000.');
});
campoTelefone.addEventListener('input', function () {
  campoTelefone.setCustomValidity('');
});

const campoEmail = document.querySelector('#perfil-email');
campoEmail.addEventListener('invalid', function () {
  campoEmail.setCustomValidity('Por favor, insira um e-mail válido (ex: nome@exemplo.com).');
});
campoEmail.addEventListener('input', function () {
  campoEmail.setCustomValidity('');
});

const campoAltura = document.querySelector('#perfil-altura');
campoAltura.addEventListener('invalid', function () {
  campoAltura.setCustomValidity('Informe a altura entre 100 e 250 cm.');
});
campoAltura.addEventListener('input', function () {
  campoAltura.setCustomValidity('');
});

const campoPeso = document.querySelector('#perfil-peso');
campoPeso.addEventListener('invalid', function () {
  campoPeso.setCustomValidity('Informe o peso entre 30 e 300 kg.');
});
campoPeso.addEventListener('input', function () {
  campoPeso.setCustomValidity('');
});

const campoIdade = document.querySelector('#perfil-idade');
campoIdade.addEventListener('invalid', function () {
  campoIdade.setCustomValidity('Informe a idade entre 12 e 120 anos.');
});
campoIdade.addEventListener('input', function () {
  campoIdade.setCustomValidity('');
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

  // Gasto basal (fórmula de Mifflin-St Jeor)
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

  if (dados) {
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
}

// ---------------------------------------------------------
// 4. BOTÃO EDITAR: destrava os campos
// ---------------------------------------------------------
const btnEditar = document.querySelector('#dados-editar');

btnEditar.addEventListener('click', function () {
  camposDados.disabled = false;
  campoNome.focus();
});

// ---------------------------------------------------------
// 5. SUBMIT: valida e salva no localStorage
// ---------------------------------------------------------
form.addEventListener('submit', function (event) {
  event.preventDefault(); // impede o recarregamento da página

  if (form.checkValidity()) {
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

    // salvando no localStorage
    localStorage.setItem('dadosPerfil', JSON.stringify(pessoa));

    calcularSaude(pessoa);

    // trava os campos de novo
    camposDados.disabled = true;

    // mensagem de sucesso com animação do jQuery
    $('#resultado')
      .html(`<div class="alert alert-success mb-0">Dados de ${pessoa.nome} salvos com sucesso!</div>`)
      .hide()
      .fadeIn(800);
  } else {
    alert('Por favor, corrija os campos destacados antes de enviar.');
  }
});

// Ao carregar a página, exibe os dados já salvos
document.addEventListener('DOMContentLoaded', function () {
  carregarPerfil();
});

// ---------------------------------------------------------
// 6. JQUERY: máscaras de entrada
// ---------------------------------------------------------
$(document).ready(function () {
  $('#perfil-cpf').mask('000.000.000-00');
  $('#perfil-telefone').mask('(00) 00000-0000');
});