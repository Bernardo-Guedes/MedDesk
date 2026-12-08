<div align="center">
  <img src="frontend/src/assets/images/logoMedDesk.png" alt="Logo do MedDesk" width="220">
  <h1>MedDesk — Sistema de Gestão Hospitalar</h1>
  <p>Uma aplicação acadêmica para organizar pacientes, profissionais e operações hospitalares.</p>
</div>

<p align="center">
  <img src="https://img.shields.io/badge/Java-25-ED8B00?logo=openjdk&logoColor=white" alt="Java 25">
  <img src="https://img.shields.io/badge/Spring%20Boot-4.1.1-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot 4.1.1">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL no Supabase">
</p>

> Projeto desenvolvido para a disciplina de Programação Modular do curso de Engenharia de Software da Pontifícia Universidade Católica de Minas Gerais (PUC Minas).

---

## 📚 Índice

- [Links úteis](#-links-úteis)
- [Sobre o projeto](#-sobre-o-projeto)
- [Funcionalidades principais](#-funcionalidades-principais)
- [Tecnologias utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de ambiente](#-variáveis-de-ambiente)
  - [Instalação de dependências](#-instalação-de-dependências)
  - [Banco de dados](#-banco-de-dados-postgresql-no-supabase)
  - [Como executar](#-como-executar-a-aplicação)
- [Deploy](#-deploy)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentação](#-documentação)
- [Autores](#-autores)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links úteis

- **Repositório:** [Bernardo-Guedes/MedDesk](https://github.com/Bernardo-Guedes/MedDesk)
- **Diagramas e cartões CRC:** [pasta `docs/`](docs/)
- **API local:** `http://localhost:8080`
- **Interface local:** endereço exibido pelo Vite, normalmente `http://localhost:5173`

O projeto não possui uma demonstração pública configurada neste momento.

---

## 📝 Sobre o projeto

O MedDesk é um sistema de informação hospitalar criado para explorar a organização e digitalização de processos de um hospital de médio porte. O domínio contempla pacientes, profissionais da saúde, consultas, emergências, procedimentos cirúrgicos, internações, quartos e salas cirúrgicas.

O backend implementa uma API REST com regras de negócio e persistência relacional. O frontend oferece telas administrativas e para profissionais da saúde, mas, atualmente, utiliza dados de exemplo e ainda não está integrado à API.

---

## ✨ Funcionalidades principais

- Cadastro, consulta, atualização e remoção de pacientes, profissionais e quartos, respeitando as regras do domínio.
- Registro e consulta do histórico médico e das informações relevantes de um paciente.
- Agendamento e acompanhamento de consultas de rotina e especializadas, incluindo encaminhamento para especialistas.
- Registro de emergências com classificação de prioridade.
- Agendamento e acompanhamento do ciclo de vida de procedimentos cirúrgicos.
- Gestão de internações, ocupação de quartos e registro de alta.
- Consulta de profissionais disponíveis por especialidade, data e horário.
- Interface web com áreas administrativas e de profissionais da saúde, atualmente alimentada por dados de exemplo.

---

## 🛠 Tecnologias utilizadas

### 💻 Frontend

| Tecnologia | Uso |
| :--- | :--- |
| React 19 | Construção da interface |
| TypeScript 6 | Tipagem estática |
| Vite 8 | Servidor de desenvolvimento e build |
| Tailwind CSS 4 | Estilização |
| React Router 8 | Rotas da aplicação |
| Lucide React e Base UI | Ícones e componentes de interface |

### 🖥️ Backend e dados

| Tecnologia | Uso |
| :--- | :--- |
| Java 25 | Linguagem do backend |
| Spring Boot 4.1.1 | Aplicação e API REST |
| Spring Web MVC | Endpoints HTTP |
| Spring Data JPA / Hibernate | Mapeamento objeto-relacional e persistência |
| PostgreSQL | Banco de dados relacional |
| Supabase | Hospedagem gerenciada do PostgreSQL |
| Maven Wrapper | Build, dependências e execução do backend |

---

## 🏗 Arquitetura

O backend segue uma arquitetura em camadas, mantendo as responsabilidades separadas:

1. **Controller:** recebe requisições HTTP, valida entradas e encaminha os casos de uso.
2. **Service:** executa regras de negócio e coordena as operações do domínio.
3. **Repository:** consulta e persiste entidades usando Spring Data JPA.
4. **Model:** representa entidades e regras do domínio, incluindo estados e modalidades de atendimento.
5. **DTO e Exception:** definem os dados de entrada e saída da API e o tratamento centralizado de erros.

O fluxo principal é `Frontend → API REST (Spring MVC) → Service → Repository/JPA → PostgreSQL`. Embora o frontend e a API estejam no mesmo repositório, **a interface ainda não consome a API**; as telas exibem dados de exemplo.

### Por que um banco relacional PostgreSQL hospedado no Supabase?

Os dados do MedDesk possuem relações importantes: um paciente tem atendimentos e histórico médico, um atendimento envolve paciente e profissional, e uma internação ocupa um quarto. O modelo relacional representa esses vínculos explicitamente e permite aplicar chaves e restrições para preservar a integridade entre registros. Consultas SQL também são adequadas para cruzar essas informações e apoiar listagens e relatórios.

O PostgreSQL foi escolhido por ser um banco relacional maduro, com suporte amplo no ecossistema Java e integração direta com Spring Data JPA. O Supabase fornece hospedagem gerenciada para esse PostgreSQL e simplifica a configuração de um banco acessível pela aplicação. Neste projeto, o backend conecta-se ao PostgreSQL pelo driver JDBC; o Supabase não substitui a API Spring.

### Modelagem e diagramas

O domínio usa herança e polimorfismo para representar profissionais e modalidades de atendimento. As entidades JPA incluem pacientes, profissionais, atendimentos, internações, quartos e salas cirúrgicas.

| Diagrama UML — Sprint 1 | Diagrama UML — Sprint 2 | Diagrama UML — Sprint 3 |
| :---: | :---: | :---: |
| [Visualizar PDF](docs/Diagrama%20UML%20Sprint%201.pdf) | [Visualizar PDF](docs/Diagrama%20UML%20Sprint%202.pdf) | [Visualizar PDF](docs/Diagrama%20UML%20Sprint%203.pdf) |

| Cartões CRC — Sprint 1 | Cartões CRC — Sprint 2 | Cartões CRC — Sprint 3 |
| :---: | :---: | :---: |
| [Visualizar PDF](docs/Cartões%20CRC%20-%20MedDesk%20-%20Sprint%201.pdf) | [Visualizar PDF](docs/Cartões%20CRC%20-%20MedDesk%20-%20Sprint%202.pdf) | [Visualizar PDF](docs/Cartões%20CRC%20-%20MedDesk%20-%20Sprint%203.pdf) |

---

## 🔧 Instalação e execução

### Pré-requisitos

- **JDK 25** para o backend.
- **Node.js e npm** para o frontend.
- Um banco PostgreSQL local ou um projeto Supabase configurado para executar o backend.
- Git para clonar o repositório.

### 🔑 Variáveis de ambiente

O backend lê configuração do ambiente ou de um arquivo `.env` na pasta `backend`. Para conectar ao Supabase, crie `backend/.env` com os valores da conexão JDBC fornecidos em **Supabase → Connect → JDBC → Session pooler**:

```properties
SUPABASE_DB_URL=<URL JDBC do PostgreSQL>
SUPABASE_DB_USER=<usuário do banco>
SUPABASE_DB_PASSWORD=<senha do banco>
```

Não adicione credenciais reais ao repositório. O arquivo `.env` não deve ser compartilhado nem commitado.

| Variável | Finalidade | Padrão |
| :--- | :--- | :--- |
| `PORT` | Porta HTTP do backend | `8080` |
| `SUPABASE_DB_URL` | URL JDBC do banco PostgreSQL | `jdbc:postgresql://localhost:5432/postgres` |
| `SUPABASE_DB_USER` | Usuário do banco | `postgres` |
| `SUPABASE_DB_PASSWORD` | Senha do banco | vazio |
| `DB_POOL_SIZE` | Limite máximo de conexões no pool | `5` |
| `DDL_AUTO` | Estratégia do Hibernate para o schema | `update` |
| `SEED_ENABLED` | Ativa dados de demonstração se ainda não houver pacientes | `true` |
| `CORS_ALLOWED_ORIGINS` | Origens autorizadas para chamadas ao backend | `http://localhost:5173,http://localhost:3000` |

`DDL_AUTO=update` permite que o Hibernate atualize o schema durante o desenvolvimento. Antes de usar o sistema em produção, configure uma estratégia de migração e atualização de schema apropriada ao ambiente.

O frontend não requer variáveis de ambiente para as telas atuais, pois ainda não está integrado ao backend.

### 📦 Instalação de dependências

Clone o repositório:

```bash
git clone https://github.com/Bernardo-Guedes/MedDesk.git
cd MedDesk
```

Instale as dependências do frontend:

```bash
cd frontend
npm install
```

O Maven Wrapper do backend baixa e resolve as dependências Maven na primeira execução; não é necessário instalar Maven globalmente.

### 💾 Banco de dados PostgreSQL no Supabase

1. Crie ou selecione um projeto Supabase e abra a opção **Connect**.
2. Copie os dados de conexão JDBC do **Session pooler**.
3. Coloque a URL, o usuário e a senha nas variáveis `SUPABASE_DB_URL`, `SUPABASE_DB_USER` e `SUPABASE_DB_PASSWORD`.
4. Inicie o backend. O Hibernate cria ou atualiza as tabelas mapeadas pelas entidades JPA.

Também é possível executar um PostgreSQL local; nesse caso, ajuste as variáveis para corresponder ao banco local.

### ⚡ Como executar a aplicação

Abra dois terminais na raiz do repositório.

#### Terminal 1 — Backend

No Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

No macOS/Linux:

```bash
cd backend
./mvnw spring-boot:run
```

A API ficará disponível em `http://localhost:8080`.

#### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

Abra o endereço apresentado pelo Vite, normalmente `http://localhost:5173`.

---

## 🚀 Deploy

Não há configuração de deploy ou ambiente de produção documentada para o projeto. Para uma implantação futura, será necessário publicar separadamente o frontend e a API, configurar a conexão segura com PostgreSQL e definir `CORS_ALLOWED_ORIGINS` para a origem real do frontend.

---

## 📂 Estrutura de pastas

```text
MedDesk/
├── backend/
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
│       ├── main/java/com/example/MedDesk/
│       │   ├── config/       # Configurações, incluindo CORS
│       │   ├── controller/   # Endpoints REST
│       │   ├── dto/          # Dados de requisição e resposta
│       │   ├── exception/    # Exceções e tratamento de erros
│       │   ├── model/        # Entidades e regras do domínio
│       │   ├── repository/   # Repositórios Spring Data JPA
│       │   ├── service/      # Casos de uso e regras de negócio
│       │   └── MedDeskApplication.java
│       ├── main/resources/   # application.properties
│       └── test/             # Testes unitários e de aplicação
├── docs/                     # Diagramas UML e cartões CRC
├── frontend/
│   ├── package.json
│   └── src/
│       ├── admin/            # Páginas da área administrativa
│       ├── components/       # Componentes reutilizáveis
│       ├── pages/            # Páginas compartilhadas
│       ├── profissional-saude/ # Páginas do profissional
│       └── assets/images/    # Logo e imagens
└── README.md
```

---

## 🎥 Demonstração

As capturas abaixo apresentam as telas do frontend, incluindo os detalhes da consulta nos dois perfis.

### 🌐 Aplicação web — área administrativa

| Tela e rota | Captura de tela |
| :--- | :---: |
| Dashboard (`/admin/`) | ![Dashboard administrativo](docs/screenshots/dashboard-administrativo.png) |
| Lista de pacientes (`/admin/pacientes`) | ![Lista de pacientes](docs/screenshots/pacientes.png) |
| Cadastro de paciente (`/admin/pacientes/novo`) | ![Cadastro de paciente](docs/screenshots/cadastro-paciente.png) |
| Detalhes do paciente (`/admin/pacientes/:pacienteId`) | ![Detalhes do paciente](docs/screenshots/detalhes-paciente.png) |
| Profissionais (`/admin/profissionais`) | ![Lista de profissionais](docs/screenshots/profissionais.png) |
| Cadastro de profissional (`/admin/profissionais/novo`) | ![Cadastro de profissional](docs/screenshots/cadastro-profissional.png) |
| Internações e quartos (`/admin/internacoes`) | ![Internações e quartos](docs/screenshots/internacoes-quartos.png) |
| Detalhes do quarto (`/admin/internacoes/quartos/:numeroQuarto`) | ![Detalhes do quarto](docs/screenshots/detalhes-quarto.png) |
| Salas cirúrgicas (`/admin/salas-cirurgicas`) | ![Salas cirúrgicas](docs/screenshots/salas-cirurgicas.png) |
| Cirurgias da sala (`/admin/salas-cirurgicas/:numeroSala`) | ![Cirurgias da sala](docs/screenshots/cirurgias-da-sala.png) |
| Lista de atendimentos (`/admin/atendimentos`) | ![Lista de atendimentos](docs/screenshots/atendimentos.png) |
| Criar atendimento (`/admin/atendimentos/novo`) | ![Criar atendimento](docs/screenshots/criar-atendimento.png) |
| Detalhes da consulta (`/admin/consultas/:consultaId`) | ![Dados do paciente na consulta](docs/screenshots/detalhes-consulta-administrativo1.png) ![Atendimento e ações da consulta](docs/screenshots/detalhes-consulta-administrativo2.png) |

### 🩺 Aplicação web — profissional da saúde

| Tela e rota | Captura de tela |
| :--- | :---: |
| Dashboard (`/profissional-saude`) | ![Dashboard do profissional](docs/screenshots/dashboard-profissional.png) |
| Agenda (`/profissional-saude/agenda`) | ![Agenda do profissional](docs/screenshots/agenda-profissional.png) |
| Perfil (`/profissional-saude/perfil`) | ![Perfil do profissional](docs/screenshots/perfil-profissional.png) |
| Detalhes da consulta (`/profissional-saude/consultas/:consultaId`) | ![Detalhes da consulta na área do profissional](docs/screenshots/detalhes-consulta-profissional.png) |

---

## 🧪 Testes

### Backend

No Windows:

```powershell
cd backend
.\mvnw.cmd test
```

No macOS/Linux:

```bash
cd backend
./mvnw test
```

Os testes existentes cobrem regras de domínio e serviços, incluindo consultas, internações, procedimentos, pacientes, profissionais, quartos e salas cirúrgicas.

### Frontend

Para validar tipos e gerar o build:

```bash
cd frontend
npm run build
```

Para executar o linter:

```bash
npm run lint
```

---

## 📖 Documentação

- [Diagrama UML — Sprint 1](docs/Diagrama%20UML%20Sprint%201.pdf)
- [Diagrama UML — Sprint 2](docs/Diagrama%20UML%20Sprint%202.pdf)
- [Diagrama UML — Sprint 3](docs/Diagrama%20UML%20Sprint%203.pdf)
- [Cartões CRC — Sprint 1](docs/Cartões%20CRC%20-%20MedDesk%20-%20Sprint%201.pdf)
- [Cartões CRC — Sprint 2](docs/Cartões%20CRC%20-%20MedDesk%20-%20Sprint%202.pdf)
- [Cartões CRC — Sprint 3](docs/Cartões%20CRC%20-%20MedDesk%20-%20Sprint%203.pdf)
- [Spring Boot](https://docs.spring.io/spring-boot/)
- [Spring Data JPA](https://docs.spring.io/spring-data/jpa/reference/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Supabase — Conectar ao banco](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [React](https://react.dev/)
- [Vite](https://vite.dev/guide/)

---

## 👥 Autores

- Bernardo Guedes da Silveira
- Gustavo Ryan Gomes Guedes
- Lucas Gomes Esteves da Silva
- Paulo César Silva Monteiro

---

## 🙏 Agradecimentos

Agradecemos à PUC Minas pelo contexto acadêmico, ao professor Paulo Aramuni pela disponibilização do template utilizado neste README e a Glender Brás de Medeiros pelas aulas de Programação Modular, que contribuíram para a concepção e o desenvolvimento do MedDesk.

---

## 📄 Licença

Este projeto está sob a licença MIT. Consulte o arquivo [LICENSE](backend/LICENSE) para ver os termos.

---
