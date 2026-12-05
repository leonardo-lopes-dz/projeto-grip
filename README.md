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

## 📌 Status do Projeto

## 📌 Status do Projeto

✅ **Entrega 3 concluída:** o escopo implementado contempla todos os IDs marcados do checklist proposto, incluindo os 11 indicadores da Entrega 3 (formulários validados, localStorage, jQuery, API fake e API pública).

🚧 **Funcionalidades ainda em desenvolvimento:** o site ainda não contempla todo o escopo proposto no [PRD](docs/prd.md). Ainda faltam o cadastro manual de exercícios (US01), a definição de séries e repetições (US05 e US08), a edição de treinos (US09) e o dashboard com dados reais (US10). As telas Início e Treino em andamento são estáticas.

## 👨‍💻 Projeto

**GRIP — Sistema de Montagem e Organização de Treinos**

Projeto desenvolvido para fins acadêmicos e didáticos (UTFPR).
