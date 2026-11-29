# BDD — US05: Geolocalização

## 1. Identificação

-   **Código:** US05
-   **Título:** Geolocalização
-   **Épico:** MVP1 — GeoSaneamento
-   **Produto:** GeoSaneamento
-   **Prioridade:** Alta
-   **Status:** Em andamento
-   **Sprint:** A definir

## 2. História de usuário

**EU COMO** usuário do GeoSaneamento,\
**QUERO** registrar um relato de saneamento associado à localização da ocorrência em São Paulo, SP,\
**PARA** contribuir com evidências para a análise territorial.

## 3. Funcionalidade

**Funcionalidade:** Associação geográfica de relatos de saneamento aos distritos de São Paulo, SP.

Os cenários abaixo descrevem os comportamentos esperados para a US05, com base nos requisitos funcionais, requisitos não funcionais, regras de negócio, fluxos alternativos, exceções, critérios de aceitação e itens de escopo definidos na especificação da história.

## 4. Cenários BDD

### Cenário 01 — Registrar um relato associado a um distrito com sucesso

``` gherkin
Cenário: Registrar um relato associado a um distrito com sucesso
  Dado que o usuário selecionou um distrito válido de São Paulo
  E preencheu as respostas do questionário e o relato opcional
  Quando o usuário revisa as informações e envia o registro
  Então o sistema deve registrar o relato com os campos definidos para o MVP
  E o relato deve permanecer vinculado ao distrito selecionado
  E o sistema deve apresentar a confirmação do registro
```

### Cenário 02 — Associar uma localização ao relato por meio da seleção do distrito

``` gherkin
Cenário: Associar uma localização ao relato por meio da seleção do distrito
  Dado que o questionário está aberto e o seletor de distrito é apresentado
  Quando o usuário seleciona um distrito da lista de distritos disponíveis
  Então o sistema deve validar a seleção e permitir iniciar o questionário
  E deve manter a região selecionada visível e fixada durante o preenchimento
```

### Cenário 03 — Enviar o registro com o relato opcional em branco

``` gherkin
Cenário: Enviar o registro com o relato opcional em branco
  Dado que o usuário selecionou um distrito válido e respondeu o questionário
  E não preencheu o comentário de relato
  Quando o usuário envia o registro
  Então o sistema deve permitir o envio das respostas válidas
  E deve registrar a ocorrência vinculada ao distrito selecionado
```

### Cenário 04 — Impedir o início do questionário sem distrito selecionado

``` gherkin
Cenário: Impedir o início do questionário sem distrito selecionado
  Dado que o usuário abriu o questionário
  E não selecionou nenhum distrito
  Quando o usuário tenta iniciar o preenchimento
  Então o sistema deve impedir o início do questionário
  E deve solicitar a seleção de um distrito
```

### Cenário 05 — Alterar o distrito antes de iniciar o questionário

``` gherkin
Cenário: Alterar o distrito antes de iniciar o questionário
  Dado que o usuário selecionou um distrito e ainda não iniciou o preenchimento
  Quando o usuário seleciona outro distrito
  Então o sistema deve permitir a alteração
  E deve considerar o novo distrito como a região avaliada
```

### Cenário 06 — Exigir reinício do questionário ao alterar o distrito após o início

``` gherkin
Cenário: Exigir reinício do questionário ao alterar o distrito após o início
  Dado que o usuário já iniciou o preenchimento do questionário para um distrito
  Quando o usuário tenta alterar o distrito selecionado
  Então o sistema deve exigir que o questionário seja reiniciado
  E não deve manter respostas associadas ao distrito anterior no novo registro
```

### Cenário 07 — Revisar e editar as respostas antes do envio

``` gherkin
Cenário: Revisar e editar as respostas antes do envio
  Dado que o usuário preencheu o questionário e acessou a etapa de revisão
  Quando o sistema apresenta a região e as informações preenchidas
  Então o usuário deve conseguir conferir o distrito associado
  E deve conseguir editar as respostas antes de enviar o registro
```

### Cenário 08 — Impedir o registro com distrito inexistente

``` gherkin
Cenário: Impedir o registro com distrito inexistente
  Dado que o usuário preencheu o relato
  Quando o registro é enviado com um código de distrito inválido ou inexistente
  Então o sistema deve rejeitar o registro e informar o problema
  E não deve persistir o relato
```

### Cenário 09 — Armazenar o relato com as coordenadas da localização informada

> **Pendente:** coordenadas individuais (RF25) previstas, mas não evidenciadas na implementação analisada.

``` gherkin
Cenário: Armazenar o relato com as coordenadas da localização informada
  Dado que o usuário registrou um relato com uma localização válida
  Quando o relato armazenado é consultado
  Então o relato deve possuir as coordenadas correspondentes à localização informada
  E as informações do relato devem permanecer vinculadas a essas coordenadas após o registro
```

### Cenário 10 — Identificar o usuário responsável pelo relato

> **Pendente:** vínculo ao usuário (RF26) previsto, mas não evidenciado; depende da integração com a US03.

``` gherkin
Cenário: Identificar o usuário responsável pelo relato
  Dado que o usuário está identificado no sistema
  E registrou um relato
  Quando o relato armazenado é consultado
  Então o relato deve permitir identificar o usuário que o realizou
  E o relato deve manter corretamente suas informações, usuário e localização correspondentes
```

### Cenário 11 — Recuperar relatos registrados por distrito

``` gherkin
Cenário: Recuperar relatos registrados por distrito
  Dado que existem relatos registrados e vinculados a um distrito
  Quando uma funcionalidade posterior do MVP solicita os registros desse distrito
  Então o sistema deve disponibilizar os relatos correspondentes ao distrito consultado
  E não deve realizar o cruzamento com indicadores oficiais nesta história
```

### Cenário 12 — Apresentar os campos de forma legível e organizada

``` gherkin
Cenário: Apresentar os campos de forma legível e organizada
  Dado que o usuário abriu o questionário em um navegador compatível
  Quando o usuário visualiza e preenche o seletor de distrito, as respostas e o campo de relato
  Então os campos devem ser apresentados de forma legível e organizada
  E não deve haver sobreposição de elementos nem perda das informações preenchidas
```

### Cenário 13 — Confirmar o registro válido

``` gherkin
Cenário: Confirmar o registro válido
  Dado que o usuário preencheu o questionário com um distrito válido
  Quando o usuário envia o relato e o armazenamento é concluído com sucesso
  Então o sistema deve confirmar o registro informando o sucesso ao usuário
```

### Cenário 14 — Informar falha no registro do relato

``` gherkin
Cenário: Informar falha no registro do relato
  Dado que o usuário preencheu o questionário com um distrito válido
  Quando ocorre uma falha na comunicação com a API ou no armazenamento do registro
  Então o sistema não deve confirmar o sucesso do registro
  E deve informar a falha ao usuário
  E deve permitir uma nova tentativa de envio
```

## 5. Rastreabilidade dos cenários

| Cenário | Critérios de aceitação / Requisitos relacionados |
| :--- | :--- |
| 01 — Registrar relato com sucesso | CA01, CA10, RF23, RF24, RN05, INT02, INT04, FP01 a FP07 |
| 02 — Associar localização | CA02, RF24, RN01, RN02, RN04, INT01, FP01, FP02 |
| 03 — Relato opcional em branco | RN03, FA01 |
| 04 — Distrito não selecionado | RN02, EX01 |
| 05 — Alterar distrito antes de iniciar | FA02 |
| 06 — Alterar distrito após iniciar | FA03 |
| 07 — Revisar antes do envio | INT03, FA04, FP04 |
| 08 — Distrito inexistente | CA09, RN04, EX02, FP05 |
| 09 — Coordenadas do relato | CA03, CA06, RF25, RNF14, RN06 |
| 10 — Usuário responsável | CA04, CA08, RF26, RNF16, RN07 |
| 11 — Recuperar por distrito | CA05, RF27, INT06, RN08 |
| 12 — Legibilidade dos campos | CA07, RNF15 |
| 13 — Confirmar registro válido | CA10, FP07 |
| 14 — Falha no registro | CA10, EX03, EX04 |

## 6. Observações

1. **Implementação atual:** O registro utiliza o código territorial do distrito e o comentário opcional do questionário. Coordenadas individuais (RF25) e identificação da conta (RF26) são requisitos previstos, ainda não evidenciados na implementação analisada. Os cenários 09 e 10 permanecem descritos conforme os critérios de aceitação e devem falhar ou ficar bloqueados até a implementação.
2. **Dependências:** A US05 depende da US03 (identificação do usuário) e da US04 (questionário e campo de relato opcional).
3. **Integração de Arquitetura:** O frontend em React envia o identificador territorial à API em FastAPI, que valida a existência do distrito e persiste a associação em PostgreSQL/PostGIS.
4. **Escopo:** Esta US restringe-se ao registro e à associação geográfica de relatos nos distritos de São Paulo, SP. Cadastro e login (US03), coleta de indicadores oficiais, rastreamento contínuo da posição do usuário, cruzamento de dados (US06), classificação de regiões, análises avançadas e outros municípios estão fora do escopo.
5. **Automação:** Os cenários descritos em Gherkin servem de documentação executável para guiar os testes manuais e a automação de testes correspondente. A criação do BDD corresponde à task `TAS22-42`.
