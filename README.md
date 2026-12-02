# 🌎 GeoSaneamento

O GeoSaneamento é uma aplicação web desenvolvida como parte do projeto acadêmico A3 da Universidade São Judas Tadeu (USJT), alinhada ao Objetivo de Desenvolvimento Sustentável 6 (ODS 6) — Água Potável e Saneamento.

O projeto tem como objetivo facilitar a visualização e a análise de informações sobre saneamento básico nos distritos do município de São Paulo, integrando dados territoriais, indicadores de saneamento e percepções da população por meio de uma plataforma interativa.

## 📌 Funcionalidades

- Visualização dos distritos de São Paulo em um mapa interativo.
- Consulta de indicadores de saneamento básico.
- Seleção e diagnóstico territorial por distrito.
- Questionário participativo.
- Consolidação dos indicadores de percepção popular.
- Geolocalização do usuário.
- Cruzamento de evidências entre dados de referência e percepção popular.
- Identificação de divergências entre indicadores comparáveis.
- Visualização geográfica da participação popular.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Desenvolvimento da interface |
| Vite | Ambiente de desenvolvimento |
| Leaflet | Visualização cartográfica |
| React Leaflet | Integração do mapa com o React |
| Lucide React | Biblioteca de ícones |
| Python | Desenvolvimento do backend |
| FastAPI | Desenvolvimento e documentação das APIs |
| PostgreSQL | Banco de dados relacional |
| PostGIS | Armazenamento e processamento de dados geográficos |
| GeoJSON | Representação das geometrias territoriais |
| Docker | Conteinerização dos serviços |
| Docker Compose | Gerenciamento dos containers |
| Git e GitHub | Controle de versão |

## 📋 Pré-requisitos

Antes de executar o projeto, certifique-se de que as seguintes ferramentas estejam instaladas:

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/) — recomendado Node.js 24 LTS
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

Verifique as instalações pelo PowerShell:

```powershell
git --version
node --version
npm --version
docker --version
docker compose version
```

Certifique-se de que o Docker Desktop esteja aberto antes de iniciar a aplicação.

Não é necessário instalar o Python ou o PostgreSQL diretamente na máquina, pois esses serviços são executados em containers.

## 🚀 Primeira execução

### 1. Clonar o repositório

Caso ainda não possua o projeto em sua máquina:

```powershell
git clone https://github.com/juanbritoo/GeoSaneamento-A3-USJT.git
```

### 2. Acessar o projeto

Abra o PowerShell na raiz do repositório.

```powershell
cd C:\GIT\GeoSaneamento-A3-USJT
```

> Ajuste o caminho conforme o diretório em que o projeto foi clonado.

Confira a branch atual:

```powershell
git branch --show-current
```

### 3. Configurar as variáveis de ambiente

**Diretório: raiz do projeto**

Crie o arquivo `.env` somente se ele ainda não existir:

```powershell
Copy-Item backend/env.example backend/.env
```

Abra o arquivo para configuração:

```powershell
notepad backend/.env
```

Configure as variáveis de ambiente conforme o exemplo:

```env
POSTGRES_DB=geosaneamento
POSTGRES_USER=geosaneamento
POSTGRES_PASSWORD=troque_esta_senha_local
POSTGRES_PORT=5432
API_PORT=8000
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

JWT_SECRET=troque_esta_chave_local_por_uma_aleatoria_32_caracteres
JWT_EXPIRA_MINUTOS=60
```

Antes de salvar o arquivo:

- Defina uma senha local em `POSTGRES_PASSWORD`.
- Defina uma chave secreta aleatória com pelo menos 32 caracteres em `JWT_SECRET`.
- Mantenha `JWT_EXPIRA_MINUTOS=60` para estabelecer o tempo de validade dos tokens de autenticação.

Salve e feche o arquivo.

> Caso o banco já esteja configurado, mantenha as credenciais existentes e adicione as variáveis de autenticação caso ainda não estejam presentes.

> O arquivo `.env` contém informações sensíveis e não deve ser compartilhado ou versionado no GitHub.

### 4. Instalar as dependências do frontend

**Diretório: raiz do projeto**

```powershell
npm ci
```

### 5. Inicializar o backend e o banco de dados

Acesse a pasta do backend:

```powershell
cd backend
```

Inicie os containers:

```powershell
docker compose up -d --build
```

Confira se os serviços estão em execução:

```powershell
docker compose ps
```

### 6. Inicializar a estrutura do banco de dados

**Diretório: backend/**

```powershell
docker compose exec api python seed/init_db.py
```

Esse comando inicializa a estrutura do banco de dados, incluindo as tabelas, relacionamentos e configurações necessárias para o funcionamento da aplicação.

### 7. Carregar os dados iniciais

**Diretório: backend/**

Copie os arquivos de carga para o container da API:

```powershell
docker compose cp seed/load_db.py api:/app/seed/load_db.py
docker compose cp seed/distritos.csv api:/app/seed/distritos.csv
docker compose cp seed/indicador_catalogo.csv api:/app/seed/indicador_catalogo.csv
docker compose cp seed/valor_indicador_json.csv api:/app/seed/valor_indicador_json.csv
docker compose cp seed/sidra_municipio_sp.csv api:/app/seed/sidra_municipio_sp.csv
docker compose cp seed/distritos.geojson api:/app/seed/distritos.geojson
docker compose cp seed/seed_questionario_demo.py api:/app/seed/seed_questionario_demo.py
```

Verifique os dados antes de realizar a carga:

```powershell
docker compose exec api python seed/load_db.py --check-only
```

Caso não sejam identificados conflitos, execute a carga:

```powershell
docker compose exec api python seed/load_db.py
```

Carregue os usuários fictícios e as respostas demonstrativas do questionário participativo:

```powershell
docker compose exec api python seed/seed_questionario_demo.py --apply
```

Após a conclusão da carga, reinicie a API:

```powershell
docker compose restart api
```

Esse procedimento realiza a carga dos seguintes dados:

- 96 distritos do município de São Paulo.
- Catálogo de indicadores de saneamento.
- Valores dos indicadores distritais.
- Indicadores municipais provenientes do IBGE/SIDRA.
- Geometrias territoriais utilizadas no mapa.
- Indicadores simulados de saneamento.
- 3 usuários fictícios inativos.
- 564 respostas demonstrativas do questionário participativo.
- 141 comentários demonstrativos.

Os dados carregados também permitem a visualização e utilização das funcionalidades de percepção popular, análise comparativa, cruzamento de evidências e participação popular no mapa.

Os registros existentes são preservados. Caso sejam identificados conflitos durante a carga, interrompa o procedimento e verifique os dados antes de continuar.

### 8. Inicializar o frontend

Retorne à raiz do projeto:

```powershell
cd ..
```

Inicie a aplicação:

```powershell
npm run dev
```

## 🌐 Acesso à aplicação

Após a inicialização dos serviços, utilize os seguintes endereços:

| Serviço | Endereço |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

## ▶️ Execução diária

Após realizar a primeira configuração, não é necessário instalar novamente as dependências, inicializar o banco ou repetir a carga dos dados.

### Backend

**Diretório: backend/**

```powershell
cd C:\GIT\GeoSaneamento-A3-USJT\backend
docker compose up -d
```

### Frontend

**Diretório: raiz do projeto**

```powershell
cd C:\GIT\GeoSaneamento-A3-USJT
npm run dev
```

Acesse a aplicação em:

http://localhost:5173

## 🔄 Atualização do projeto

Caso existam novas alterações no repositório, atualize o código local.

**Diretório: raiz do projeto**

```powershell
git pull
npm ci
```

Atualize os serviços do backend:

```powershell
cd backend
docker compose up -d --build
```

Retorne à raiz e inicie o frontend:

```powershell
cd ..
npm run dev
```

### Atualização da estrutura do questionário

Para bancos existentes que ainda não possuem a estrutura atualizada do questionário participativo, execute no diretório `backend/`:

```powershell
docker compose up -d --wait db
docker compose build api
docker compose run --rm --no-deps api python seed/init_db.py --questionario-only
docker compose up -d api
```

Esse procedimento é necessário somente para bancos que ainda não receberam essa atualização.

## 🗺️ Diagnóstico territorial

Ao selecionar um distrito no mapa, o sistema disponibiliza três áreas de consulta.

### Dados oficiais

Apresenta os indicadores de saneamento básico disponíveis para o distrito selecionado, acompanhados de suas respectivas fontes e períodos de referência.

### Percepção popular

Apresenta informações consolidadas a partir das respostas coletadas pelo questionário participativo, incluindo:

- Quantidade de questionários respondidos.
- Indicadores percentuais de saneamento.
- Avaliações médias de 0 a 10.
- Frequência de problemas relacionados ao saneamento.
- Nível de satisfação da população.

### Análise comparativa

Apresenta o cruzamento de evidências entre os indicadores de referência e os resultados da percepção popular.

O sistema permite identificar diferenças em pontos percentuais entre indicadores que atendam aos critérios de comparabilidade.

As regras de cálculo, validação e classificação são processadas pelo backend.

## 🧪 Validação da aplicação

Para verificar a qualidade do código e a compilação do frontend, execute na raiz do projeto:

```powershell
npm run lint
npm run build
```

Para consultar e testar os endpoints disponíveis, acesse o Swagger:

http://localhost:8000/docs

## 🔧 Comandos úteis

Os comandos Docker devem ser executados no diretório `backend/`.

| Comando | Finalidade |
|---|---|
| `docker compose ps` | Conferir os containers |
| `docker compose up -d` | Iniciar os containers |
| `docker compose up -d --build` | Reconstruir e iniciar os containers |
| `docker compose stop` | Parar os containers |
| `docker compose restart api` | Reiniciar a API |
| `docker compose logs -f api` | Visualizar os logs da API |
| `docker compose logs -f db` | Visualizar os logs do banco |
| `docker compose down` | Remover os containers, preservando os dados |

## ⚠️ Solução de problemas

### Erro de execução do npm no PowerShell

Caso o PowerShell bloqueie a execução dos comandos npm, utilize:

```powershell
npm.cmd ci
npm.cmd run dev
```

### Erro de conexão com o banco de dados

Verifique se:

- O Docker Desktop está em execução.
- O container do banco de dados está ativo.
- As credenciais do arquivo `.env` estão corretas.
- A porta 5432 está disponível.

### Erro de comunicação com a API

Verifique se:

- O container da API está em execução.
- A porta 8000 está disponível.
- O Swagger está acessível.
- O endereço do frontend está autorizado em `CORS_ORIGINS`.

Para consultar os logs da API:

```powershell
docker compose logs -f api
```

Pressione `Ctrl + C` para sair da visualização dos logs.

## 🛑 Encerramento da aplicação

Para encerrar o frontend, pressione `Ctrl + C` no terminal em que ele está sendo executado.

Para encerrar o backend e o banco de dados:

```powershell
cd C:\GIT\GeoSaneamento-A3-USJT\backend
docker compose stop
```

Os dados armazenados no banco serão preservados.

> Não utilize `docker compose down -v`, pois esse comando remove os volumes do projeto e pode excluir os dados armazenados.

## 📊 Considerações sobre os dados

- As respostas do questionário são voluntárias e não representam necessariamente toda a população.
- Dados simulados ou de procedência não verificada são identificados na aplicação.
- A ausência de informações não significa ausência de saneamento básico.
- A análise comparativa considera a compatibilidade entre fontes, períodos e metodologias.
- Divergências entre indicadores não comprovam, isoladamente, irregularidades.

## 📚 Documentação complementar

- [Documentação do backend](backend/README.md)
- [Swagger da API](http://localhost:8000/docs)

## 🎓 Contexto acadêmico

| Informação | Descrição |
|---|---|
| Instituição | Universidade São Judas Tadeu (USJT) |
| Projeto | Avaliação A3 — GeoSaneamento |
| Objetivo de Desenvolvimento Sustentável | ODS 6 — Água Potável e Saneamento |

---
