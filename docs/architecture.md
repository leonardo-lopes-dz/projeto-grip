# 🛠️ Especificação Técnica (Architecture) - GRIP

Este documento descreve a arquitetura final da Entrega 3: como os arquivos estão organizados, como os dados são guardados no JSON Server e no localStorage e quais endereços das APIs a aplicação usa.

## 1. Visão geral

O GRIP roda inteiro no navegador. Cada página tem o seu próprio JavaScript, e só três páginas têm JS:

| Página | Arquivo JS | O que faz |
| --- | --- | --- |
| Meus treinos | `app/pages/treinos/treinos.js` | Lista os treinos do JSON Server (GET) e exclui (DELETE) |
| Novo treino | `app/pages/treino/treino.js` | Busca exercícios na Wger, monta o treino e grava no JSON Server (POST) |
| Perfil | `app/pages/perfil/perfil.js` | Valida o formulário, aplica máscaras e guarda os dados no localStorage |
| Início | — | Tela estática (só HTML) |
| Treino em andamento | — | Tela estática (só HTML) |

Cada JS tem as suas próprias constantes (por exemplo, o endereço do JSON Server) e não depende de nenhum outro arquivo do projeto.

## 2. Estrutura de pastas

A organização segue o exemplo da disciplina (João Lenão): o que é de todas as páginas fica na raiz de `app/`, e cada página tem uma pasta própria em `app/pages/`, com o HTML e o JS juntos.

```
index.html                       Página inicial (é ela que o GitHub Pages abre)
app/
├── style.css                    CSS global, usado por todas as páginas
└── pages/
    ├── treinos/                 index.html + treinos.js   (listagem)
    ├── treino/                  index.html + treino.js    (cadastro)
    ├── perfil/                  index.html + perfil.js    (perfil e localStorage)
    └── treino-andamento/        index.html                (tela estática)
db.json                          Banco de dados do JSON Server
docs/                            Documentação do projeto
```

As bibliotecas (Bootstrap, Bootstrap Icons, jQuery e jQuery Mask Plugin) são carregadas por CDN (jsDelivr), nas mesmas versões do `package.json`. Assim o site funciona no GitHub Pages, onde a pasta `node_modules` não existe.

## 3. Modelo de dados (Diagrama ER)

Os exercícios não ficam numa coleção separada: eles são gravados **dentro** de cada treino, no momento em que o treino é salvo. Por isso o `db.json` tem uma única coleção, `treinos`.

```mermaid
erDiagram
    TREINO ||--|{ EXERCICIO_DO_TREINO : "contém"

    TREINO {
        string id PK "Gerado pelo JSON Server"
        string nome
        string descricao
        string imagem "Caminho da foto no Cloudinary"
    }

    EXERCICIO_DO_TREINO {
        integer wgerId "Id do exercício na Wger"
        string nome
        string grupoMuscular
        string equipamento
        string descricao "Texto sem tags HTML"
    }
```

## 4. Dicionário de dados

* **treinos** (JSON Server)
  * `id`: identificador gerado pelo JSON Server no POST.
  * `nome`: título do treino (obrigatório, mínimo de 3 caracteres).
  * `descricao`: descrição livre do treino.
  * `imagem`: caminho da foto escolhida no select, no Cloudinary (ex.: `v1794088237/treino-triceps.webp`).
  * `exercicios`: lista com pelo menos um exercício, cada um com `wgerId`, `nome`, `grupoMuscular`, `equipamento` e `descricao`, copiados da Wger no momento do cadastro.

* **dadosPerfil** (localStorage do navegador)
  * Objeto gravado como texto JSON com `nome`, `sexo`, `cpf`, `telefone`, `email`, `altura`, `peso` e `idade`.

**Regra de negócio:** um treino precisa de um título e de pelo menos um exercício. Os exercícios vêm sempre da Wger e são salvos junto com o treino, com o nome e o grupo que a Wger informa.

## 5. Rotas da API fake (JSON Server)

O JSON Server roda em `http://localhost:3000` e cria as rotas a partir das chaves do `db.json`.

| Método | Rota | Onde é usada |
| --- | --- | --- |
| `GET` | `/treinos` | `treinos.js`: monta os cards da página Meus treinos |
| `POST` | `/treinos` | `treino.js`: grava o formulário de Novo treino |
| `DELETE` | `/treinos/:id` | `treinos.js`: botão de excluir do card |

## 6. API pública (Wger)

| Método | Endereço | Uso |
| --- | --- | --- |
| `GET` | `https://wger.de/api/v2/exerciseinfo/?limit=50` | Lista exercícios para a Biblioteca do Novo treino |

O filtro de grupo muscular acrescenta um parâmetro à URL: `category=11` (peito), `category=12` (costas), `category=13` (ombros), `category=9` (pernas), `category=10` (abdômen), `muscles=1` (bíceps) e `muscles=5` (tríceps). Bíceps e tríceps usam o músculo porque a Wger junta os dois na categoria "Arms".

De cada exercício, o GRIP usa a primeira tradução (`translations[0]`: nome e descrição), a categoria (`category.name`) e o primeiro equipamento (`equipment[0].name`). A descrição chega com tags HTML, que são removidas com uma expressão regular. Se a Wger falhar, a página mostra uma mensagem de erro e o resto do formulário continua funcionando.

## 7. Estrutura do banco de dados (`db.json`)

```json
{
  "treinos": [
    {
      "id": "a1b2",
      "nome": "Treino A — Peito e Tríceps",
      "descricao": "Foco em força e hipertrofia",
      "imagem": "v1794088237/treino-triceps.webp",
      "exercicios": [
        {
          "wgerId": 73,
          "nome": "Bench Press",
          "grupoMuscular": "Chest",
          "equipamento": "Barbell",
          "descricao": "Lie on the bench and push the bar."
        }
      ]
    }
  ]
}
```

## 8. Versões das tecnologias

* **Bootstrap:** v5.3.8 (CDN jsDelivr)
* **Bootstrap Icons:** v1.13.2 (CDN jsDelivr)
* **jQuery:** v4.0.0 (CDN jsDelivr)
* **jQuery Mask Plugin:** v1.14.16 (CDN jsDelivr)
* **JSON Server:** v1.0.0-beta.15 (executado com `npx`)
* **Wger API:** v2
* **JavaScript:** ES6+ (`fetch` com `async/await`)
* **HTML:** HTML5
* **CSS:** CSS3

### Justificativa

O registro das versões exatas garante que o site use as mesmas bibliotecas no computador e no GitHub Pages. Os endereços do CDN repetem a versão do `package.json`, para que uma atualização de biblioteca não mude o comportamento do site sem aviso.
