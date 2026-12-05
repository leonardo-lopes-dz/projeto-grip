# 🏋️ GRIP

### **Autor:** Leonardo Lopes Dzevenka

O **GRIP** é uma aplicação web acadêmica para **montar e organizar treinos de musculação**.

O usuário cria um treino, escolhe uma foto, busca exercícios na **API pública Wger** filtrando por grupo muscular e salva tudo na **API fake (JSON Server)**. Os treinos aparecem em cards na página Meus treinos, de onde podem ser excluídos ou abertos para execução. A página de Perfil valida os dados pessoais, aplica máscaras e guarda as informações no **localStorage** do navegador.

## 🌐 Site no ar - GitHub Pages

**https://leonardo-lopes-dz.github.io/projeto-grip/**

> O GitHub Pages só serve os arquivos. Os dados dos treinos vêm do JSON Server, que roda no seu computador (veja o Manual de execução). Com o JSON Server desligado, a página Meus treinos mostra uma mensagem de erro no lugar dos cards. Na primeira vez, o navegador pode pedir permissão para o site acessar a rede local: permita.

## 📚 Documentação do Projeto

* [📄 Product Requirements Document (PRD)](docs/prd.md) - Visão geral, atores, histórias de usuário, escopo e requisitos.
* [🛠️ Especificação Técnica (Architecture)](docs/architecture.md) - Estrutura de pastas, modelo de dados, `db.json` e rotas das APIs.
* [✅ Checklist](docs/checklist.md) - Indicadores de desempenho (IDs) da disciplina.

## 🎨 Design

* [🎨 Design System](docs/design-system.md) - Identidade visual, cores, tipografia e padrões de componentes.
* [🖼️ Protótipo no Stitch](https://stitch.withgoogle.com/projects/464266996928876852) - Telas e protótipo interativo.

## 💻 Tecnologias e Dependências

* **HTML5** e **CSS3** - Estrutura e estilo das páginas.
* **Bootstrap 5.3.8** e **Bootstrap Icons 1.13.2** - Layout responsivo, componentes e ícones (via CDN).
* **JavaScript (ES6+)** - Lógica das páginas, com `fetch`, `async/await` e `try/catch`.
* **jQuery 4.0.0** - Eventos, manipulação do DOM e animações (via CDN).
* **jQuery Mask Plugin 1.14.16** - Máscaras de CPF e telefone (via CDN).
* **JSON Server** - API fake que guarda os treinos no `db.json`.
* **Wger API** - API pública de exercícios.
* **Cloudinary** - Hospedagem das fotos, com WebP e `srcset`.
* **Node.js e npm** - Ambiente de desenvolvimento e execução do JSON Server.
* **Git / GitHub / GitHub Pages** - Versionamento e publicação.

### Justificativa das escolhas

O **Bootstrap** foi escolhido por oferecer componentes prontos e um grid responsivo com Flexbox, o que facilita adaptar a interface a celulares e computadores.

A **Wger API** foi escolhida por ter uma base de exercícios organizada por grupo muscular e equipamento, exatamente o que o GRIP precisa para montar treinos sem cadastrar cada exercício à mão.

## 📁 Estrutura de pastas

```
index.html                       Página inicial
app/
├── style.css                    CSS global, usado por todas as páginas
└── pages/
    ├── treinos/                 index.html + treinos.js   (Meus treinos: GET e DELETE)
    ├── treino/                  index.html + treino.js    (Novo treino: Wger e POST)
    ├── perfil/                  index.html + perfil.js    (Perfil: validação, máscaras e localStorage)
    └── treino-andamento/        index.html                (tela estática)
db.json                          Dados da API fake (JSON Server)
docs/                            Documentação
```

Cada página tem a sua pasta, com o HTML e o JavaScript dela juntos, e o CSS global fica em `app/style.css`. Mais detalhes em [docs/architecture.md](docs/architecture.md).

## 🚀 Manual de execução

### Pré-requisitos

* [Node.js](https://nodejs.org/) com npm.
* [Git](https://git-scm.com/).
* [VS Code](https://code.visualstudio.com/) com a extensão **Live Server** (ou outro servidor local).

### Passo a passo

1. Clone o repositório e entre na pasta:

   ```bash
   git clone https://github.com/leonardo-lopes-dz/projeto-grip.git
   cd projeto-grip
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Em um terminal, na raiz do projeto, ligue a API fake e deixe esse terminal aberto:

   ```bash
   npx json-server db.json
   ```

   Ela fica disponível em `http://localhost:3000`. Para conferir, abra `http://localhost:3000/treinos` no navegador.

4. Abra a pasta do projeto no VS Code e clique em **Go Live**, na barra inferior. O Live Server abre o `index.html` em `http://127.0.0.1:5500`.

   > O arquivo `.vscode/settings.json` faz o Live Server ignorar o `db.json`. Sem ele, a página recarregaria toda vez que um treino fosse salvo.

5. Outra opção: com o JSON Server ligado (passo 3), use o [site no ar](https://leonardo-lopes-dz.github.io/projeto-grip/).

### Como usar

1. **Perfil:** clique em **Editar**, preencha os dados e salve. Os dados ficam no navegador e voltam quando a página é aberta de novo.
2. **Novo treino:** em Meus treinos, clique em **+ Treino**. Dê um título, escolha a foto, filtre os exercícios por grupo muscular, marque os que quiser (eles vão para o bloco **No treino**) e clique em **Criar treino**.
3. **Meus treinos:** veja os cards dos treinos salvos, exclua um treino pela lixeira ou clique em **Executar** para abrir a tela de treino em andamento.

## 📱 Telas da aplicação

### 🏠 Início

![Página inicial do GRIP](docs/telas/inicio.png)

### 📋 Meus treinos

![Página Meus treinos com os cards](docs/telas/treinos.png)

### 🛠️ Novo treino

![Formulário de novo treino com a biblioteca da Wger](docs/telas/novo-treino.png)

### 👤 Perfil

![Página de perfil](docs/telas/perfil.png)

### ⏱️ Treino em andamento

![Tela de treino em andamento](docs/telas/treino-andamento.png)

## ✅ Checklist | Indicadores de Desempenho (ID) dos Resultados de Aprendizagem (RA)

#### RA1 - Utilizar Frameworks CSS para estilização de elementos HTML e criação de layouts responsivos.

* [X] ID 01 - Prototipa interfaces adaptáveis para no mínimo os tamanhos de tela mobile e desktop, usando ferramentas de design tradicionais (Figma, Quant UX ou Sketch) ou IA (Stitch).
* [X] ID 02 - Implementa layout responsivo com Framework CSS (Bootstrap, Materialize) usando Flexbox ou Grid do próprio framework.
* [X] ID 03 - Implementa layout responsivo com CSS puro, usando Flexbox ou Grid Layout.
* [X] ID 04 - Utiliza componentes prontos de um Framework CSS (ex.: card, button) e componentes JavaScript do framework (ex.: modal, carousel).
* [X] ID 05 - Cria layout fluido usando unidades relativas (vw, vh, %, em, rem) no lugar de unidades fixas (px).
* [X] ID 06 - Aplica um Design System consistente (cores, tipografia, padrões de componentes) em toda a aplicação.
* [ ] ID 07 - Utiliza Sass (SCSS) com ou sem framework, aplicando variáveis, mixins e funções para modularizar o código.
* [X] ID 08 - Aplica tipografia responsiva (media queries mobile first) ou tipografia fluida (função clamp() + unidades relativas).
* [X] ID 09 - Aplica técnicas de responsividade de imagens usando CSS (object-fit, containers com unidades relativas).
* [X] ID 10 - Otimiza imagens usando formatos modernos (WebP) e carregamento adaptativo (srcset, picture, ou parâmetros do Cloudinary).

#### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente.

* [X] ID 11 - Implementa validação HTML nativa (campos obrigatórios, tipos, limites de caracteres) com mensagens de erro/sucesso no lado cliente.
* [X] ID 12 - Aplica expressões regulares (REGEX) para validações customizadas (e-mail, telefone, datas, etc.).
* [X] ID 13 - Utiliza elementos de seleção em formulários (checkbox, radio, select) para coleta de dados.
* [X] ID 14 - Implementa leitura e escrita no Web Storage (localStorage/sessionStorage) para persistir dados localmente.

#### RA3 - Aplicar ferramentas para otimização do processo de desenvolvimento web.

* [X] ID 15 - Configura ambiente com Node.js e NPM para gerenciamento de pacotes e dependências.
* [X] ID 16 - Utiliza boas práticas de versionamento no Git/GitHub (branch main ou branches específicos, uso de `.gitignore`).
* [X] ID 17 - Mantém um README.md padronizado, conforme template da disciplina, com checklist preenchido.
* [X] ID 18 - Organiza arquivos do projeto de forma modular, seguindo padrão de exemplo fornecido.
* [ ] ID 19 - Configura linters e formatadores (ESLint, Prettier) para manter qualidade e padronização do código.

#### RA4 - Aplicar bibliotecas de funções e componentes em JavaScript para aprimorar a interatividade de páginas web.

* [X] ID 20 - Utiliza jQuery para manipulação do DOM e interatividade (eventos, animações, manipulação de elementos).
* [X] ID 21 - Integra e configura um plugin jQuery relevante (ex.: jQuery Mask Plugin).

#### RA5 - Efetuar requisições assíncronas para uma API fake e APIs públicas, permitindo a obtenção e manipulação de dados dinamicamente.

* [X] ID 22 - Realiza requisições assíncronas para uma API fake (ex.: JSON Server) para persistir dados de um formulário.
* [X] ID 23 - Realiza requisições assíncronas para uma API fake para exibir dados na página.
* [X] ID 24 - Realiza requisições assíncronas para APIs públicas reais (OpenWeather, ViaCEP etc.), exibindo os dados e tratando erros.

## 📌 Status do Projeto

✅ **Entrega 3 concluída:** aplicação funcional, com formulários validados, localStorage, jQuery, API fake e API pública.

## 👨‍💻 Projeto

**GRIP — Sistema de Montagem e Organização de Treinos**

Projeto desenvolvido para fins acadêmicos e didáticos (UTFPR).
