# ⌨️ Dedos no Teclado — Curso Interativo de Digitação ABNT2 para Iniciantes

Plataforma web moderna e acessível em **.NET 10 (ASP.NET Core Web API)** + **React/TypeScript (Vite + Tailwind CSS)** orquestrada com **Docker Compose**, **PostgreSQL 17** e **Redis 7**, criada especialmente para ensinar digitação a **pessoas que estão iniciando no mundo da informática**.

![Visão Geral da Sala de Aula — Dedos no Teclado](./docs/images/01-sala-de-aula-abnt2.png)

> ### 📖 [Acesse aqui o Tutorial Completo de Uso (Passo a Passo com Prints)](./docs/TUTORIAL.md)
> Guia visual mostrando como usar o teclado ABNT2 e o guia das mãos, os modos de treino, o sistema de 1 a 5 estrelas (`Excelente!`), o login com Gmail/conta local, as historinhas compridas sobre informática, o mapa de calor de evolução e o certificado imprimível em PDF.

---

## ✨ Principais Funcionalidades

- **Teclado Virtual ABNT2 + Guia Visual das Duas Mãos (SVG):** Destaca em tempo real a tecla esperada, o dedo exato a utilizar, o relevo tátil das teclas `F` e `J` e o passo a passo de teclas compostas (`Shift` da mão oposta e acentos mortos `´`, `~`, `^`, `` ` ``).
- **Trilha Progressiva de 9 Níveis + Biblioteca de Historinhas Compridas:**
  - **Níveis 1 a 3:** Postura e fileira base (`asdf jklç fdsa çlkj`, centro `G`/`H` e primeiras palavras);
  - **Níveis 4 e 5:** Fileiras superior (`QWERTYUIOP`) e inferior (`ZXCVBNM`);
  - **Nível 6 (Teclas Invisíveis):** Prática guiada de `Espaço`, `Backspace (⌫)`, `Enter (↵)` e `@` para e-mails;
  - **Níveis 7 e 8:** Letras maiúsculas com `Shift`, segurança digital e acentuação brasileira passo a passo;
  - **Nível 9 (Teste Avançado):** **6 textos compridos selecionáveis** (5 historinhas educativas sobre informática + 1 clássico *Lorem Ipsum* completo) com rolagem automática suave.
- **Avaliação Auditada de 1 a 5 Estrelas (`Excelente!`):**
  - **5 Estrelas (`Excelente!`)**: concluir 100% do texto com **0 erros** e dentro do tempo limite;
  - **1 a 4 Estrelas**: calculadas proporcionalmente pela precisão e cumprimento do tempo.
- **Inclusão Digital e Acessibilidade:**
  - **Modo Sem Pressão (Treino Livre)** vs. **Modo Valendo Estrelas**;
  - **Alerta Automático de `Caps Lock`** ligado;
  - **Efeitos Sonoros Sintetizados** (*Web Audio API*) e **Narração por Voz em Português** (*Web Speech API `pt-BR`*);
  - **Relatório de Teclas para Reforçar + Mini-Treino Personalizado de 30s** (alimentado por Sorted Set `ZSET` no Redis).
- **Painel "Minha Evolução" + Certificado Imprimível (A4 / PDF):**
  - Gráficos SVG de evolução de velocidade (PPM) e precisão (%), **Mapa de Calor do Teclado ABNT2**, histórico persistido no PostgreSQL e **Certificado A4 Paisagem** pronto para impressão ou salvamento em PDF.
- **Autenticação Flexível com Migração de Visitante:**
  - Experimentação imediata como **Visitante** (progresso temporário salvo no Redis) e migração automática das estrelas para o **PostgreSQL** ao criar **Conta Local** (E-mail/Senha) ou entrar com **Google (Gmail)**.

---

## 📚 Documentação e Guia Visual

Confira todas as telas detalhadas no tutorial ilustrado:
- 👉 **[Tutorial Completo de Uso (`docs/TUTORIAL.md`)](./docs/TUTORIAL.md)**
  - [1. Sala de Aula e Postura das Mãos (ABNT2)](./docs/TUTORIAL.md#1-conhecendo-a-sala-de-aula-e-a-postura-das-mãos-abnt2)
  - [2. Modos de Prática, Voz em Português e Acessibilidade](./docs/TUTORIAL.md#2-modos-de-prática-voz-em-português-e-acessibilidade)
  - [3. Sistema de 1 a 5 Estrelas e Nível "Excelente!"](./docs/TUTORIAL.md#3-sistema-de-1-a-5-estrelas-e-nível-excelente)
  - [4. Criando Conta ou Entrando com Gmail](./docs/TUTORIAL.md#4-criando-sua-conta-ou-entrando-com-google-gmail)
  - [5. Trilha dos 9 Níveis Pedagógicos](./docs/TUTORIAL.md#5-trilha-progressiva-dos-9-níveis-pedagógicos)
  - [6. Teste Avançado: Historinhas sobre Informática](./docs/TUTORIAL.md#6-teste-avançado-historinhas-compridas-sobre-informática--lorem-ipsum)
  - [7. Painel "Minha Evolução" e Mapa de Calor](./docs/TUTORIAL.md#7-painel-minha-evolução-e-mapa-de-calor-do-teclado)
  - [8. Emitindo o Certificado Imprimível (A4 / PDF)](./docs/TUTORIAL.md#8-emitindo-seu-certificado-imprimível-a4--pdf)

---

## 🏗️ Tecnologias e Arquitetura

| Camada | Tecnologia | Papel no Sistema |
| :--- | :--- | :--- |
| **Front-end** | React 19, TypeScript, Vite, Tailwind CSS 4 | Motor de digitação ABNT2, SVG de mãos/gráficos, Web Audio & Web Speech API |
| **Back-end** | ASP.NET Core Web API (.NET 10), EF Core | Auditoria de estrelas, geração de treinos, Auth JWT + Google OAuth, REST API |
| **Banco Relacional** | PostgreSQL 17 | Persistência de usuários, 9 níveis + 6 historinhas, recordes de estrelas e histórico |
| **Cache & Sessões** | Redis 7 | Cache do catálogo de níveis, sessões de visitante, refresh tokens e `ZSET` de teclas difíceis |
| **Infraestrutura** | Docker & Docker Compose (Nginx + Multi-stage) | Orquestração dos 4 containers (`postgres`, `redis`, `api`, `web`) com *healthchecks* |

---

## 🚀 Como Executar com Docker Compose

Na raiz do repositório, execute:

```bash
docker compose up -d --build
```

Acesse no navegador:
- **Aplicação Web (React + Nginx):** `http://localhost:5173`
- **Healthcheck da API (.NET 10 + Postgres + Redis):** `http://localhost:8080/health`

### Configurando Google OAuth 2.0 em Produção
1. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Crie um *OAuth 2.0 Client ID* (tipo *Web application*) no *Google Cloud Console*, adicione a URL da sua aplicação em *Authorized JavaScript origins* e preencha `GOOGLE_CLIENT_ID` no `.env` (definindo `GOOGLE_ALLOW_DEV_LOGIN=false` em produção).
3. Em ambiente de desenvolvimento local sem `GOOGLE_CLIENT_ID`, o login rápido de desenvolvimento para Gmail permanece habilitado automaticamente.

---

## 🧪 Testes Automatizados (.NET 10 xUnit)

Para executar a suíte de testes unitários do domínio, motor de estrelas, mapa de calor, certificado e autenticação:

```bash
cd backend
dotnet test --verbosity normal
```
