// =========================================================
// COMUM — configurações e funções usadas por mais de uma página
// (carregado antes do JS de cada página)
// =========================================================

// Endereço do JSON Server (rodar na raiz do projeto: npx json-server db.json)
const API_URL = 'http://localhost:3000';

// Endereço base das fotos no Cloudinary
const CLOUDINARY_URL = 'https://res.cloudinary.com/ids4qzpd/image/upload/';

// Foto usada nos treinos que não têm uma escolhida
const FOTO_PADRAO_TREINO = 'v1794088237/treino-triceps.webp';

// Nome exibido para cada valor dos <select> de filtro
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

// Filtra uma lista de exercícios por nome, equipamento e grupo muscular
// (equipamento e grupo vazios = "todos")
function filtrarExercicios(exercicios, busca, equipamento, grupo) {
  return exercicios.filter(function (exercicio) {
    const passaBusca = exercicio.nome.toLowerCase().includes(busca.toLowerCase());
    const passaEquipamento = equipamento === '' || exercicio.equipamento === EQUIPAMENTOS[equipamento];
    const passaGrupo = grupo === '' || exercicio.grupoMuscular === GRUPOS[grupo];
    return passaBusca && passaEquipamento && passaGrupo;
  });
}

// Texto no singular ou no plural: quantidade(2, 'série', 'séries') → "2 séries"
function quantidade(numero, singular, plural) {
  return `${numero} ${numero === 1 ? singular : plural}`;
}

// Número com vírgula: 42.5 → "42,5"
function formatarNumero(numero) {
  return String(numero).replace('.', ',');
}

// Endereço de uma foto do Cloudinary em uma largura: fotoCloudinary(caminho, 800)
function fotoCloudinary(caminho, largura) {
  return `${CLOUDINARY_URL}w_${largura},f_auto,q_auto/${caminho}`;
}

// Os 3 tamanhos da foto para o atributo srcset
function srcsetCloudinary(caminho) {
  return `${fotoCloudinary(caminho, 400)} 400w, ${fotoCloudinary(caminho, 800)} 800w, ${fotoCloudinary(caminho, 1200)} 1200w`;
}

// Impede que o Enter nos campos de busca recarregue a página
$(document).ready(function () {
  $('form[role="search"]').on('submit', function (event) {
    event.preventDefault();
  });
});
