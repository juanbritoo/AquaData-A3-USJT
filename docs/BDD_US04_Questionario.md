# BDD — US04: Questionário

## 1. Identificação

-   **Código:** US04
-   **Título:** Questionário
-   **Épico:** MVP1 — GeoSaneamento
-   **Produto:** GeoSaneamento
-   **Prioridade:** Alta
-   **Status:** Em andamento
-   **Sprint:** Ciclo 1 (Metodologia Espiral)

## 2. História de usuário

**EU COMO** usuário cadastrado do GeoSaneamento,\
**QUERO** responder a um questionário sobre as condições de saneamento da minha região de São Paulo, SP,\
**PARA** contribuir com informações e percepções que complementem os indicadores oficiais do território.

## 3. Funcionalidade

**Funcionalidade:** Apresentação, preenchimento, validação e registro do questionário de saneamento associado às regiões de São Paulo, SP.

Os cenários abaixo descrevem os comportamentos esperados para a US04, com base nos requisitos funcionais, requisitos não funcionais, regras de negócio, fluxos alternativos, exceções, critérios de aceitação e itens de escopo definidos na especificação da história.

## 4. Cenários BDD

### Cenário 01 — Acessar o questionário de saneamento

``` gherkin
Cenário: Acessar o questionário de saneamento
  Dado que o usuário cadastrado está no sistema
  Quando o usuário aciona a opção de responder ao questionário
  Então o sistema deve abrir o questionário de saneamento
  E deve permitir a escolha da região avaliada para iniciar o preenchimento
```

### Cenário 02 — Apresentar todas as perguntas definidas para o MVP

``` gherkin
Cenário: Apresentar todas as perguntas definidas para o MVP
  Dado que o usuário iniciou o questionário para um distrito de São Paulo
  Quando o usuário percorre as etapas do questionário
  Então o sistema deve apresentar todas as perguntas definidas para o MVP
  E cada pergunta deve exibir suas opções de resposta
```

### Cenário 03 — Ocultar perguntas sobre a residência para quem não é morador

``` gherkin
Cenário: Ocultar perguntas sobre a residência para quem não é morador
  Dado que o usuário iniciou o questionário para um distrito de São Paulo
  Quando o usuário informa que não reside no distrito
  Então o sistema deve apresentar somente as perguntas aplicáveis a quem não é morador
  E as respostas sobre a residência devem ser enviadas como não aplicáveis
```

### Cenário 04 — Preencher os campos e selecionar as opções disponíveis

``` gherkin
Cenário: Preencher os campos e selecionar as opções disponíveis
  Dado que o usuário está respondendo ao questionário
  Quando o usuário seleciona as opções de resposta, atribui as notas de 0 a 10 e escreve o relato complementar
  Então o sistema deve permitir o preenchimento de todas as respostas solicitadas
  E deve manter as respostas selecionadas durante o preenchimento
```

### Cenário 05 — Alterar uma resposta antes do envio

``` gherkin
Cenário: Alterar uma resposta antes do envio
  Dado que o usuário respondeu todas as perguntas e está na etapa de revisão
  Quando o usuário edita uma das respostas
  Então o sistema deve permitir atualizar o preenchimento antes do registro
  E deve apresentar a revisão com a resposta atualizada
```

### Cenário 06 — Enviar o questionário com o relato opcional em branco

``` gherkin
Cenário: Enviar o questionário com o relato opcional em branco
  Dado que o usuário respondeu todas as perguntas obrigatórias
  E não preencheu o relato complementar
  Quando o usuário confirma o envio
  Então o sistema deve permitir o envio do questionário
  E deve registrar as respostas sem o relato
```

### Cenário 07 — Impedir o envio com campos obrigatórios não preenchidos

``` gherkin
Cenário: Impedir o envio com campos obrigatórios não preenchidos
  Dado que o usuário não respondeu uma ou mais perguntas obrigatórias
  Quando o usuário tenta avançar ou enviar o questionário
  Então o sistema deve impedir o envio
  E não deve registrar as respostas
```

### Cenário 08 — Identificar os campos obrigatórios pendentes

``` gherkin
Cenário: Identificar os campos obrigatórios pendentes
  Dado que o usuário não respondeu uma ou mais perguntas obrigatórias
  Quando o usuário tenta enviar o questionário
  Então o sistema deve identificar quais campos obrigatórios estão pendentes
  E deve orientar o usuário a preenchê-los
```

### Cenário 09 — Corrigir os campos pendentes e enviar novamente

``` gherkin
Cenário: Corrigir os campos pendentes e enviar novamente
  Dado que o sistema impediu o envio por campos obrigatórios pendentes
  Quando o usuário preenche os campos pendentes e envia o questionário novamente
  Então o sistema deve realizar novamente a validação
  E deve registrar as respostas quando todos os campos obrigatórios estiverem preenchidos
```

### Cenário 10 — Registrar as respostas válidas associadas ao questionário respondido

``` gherkin
Cenário: Registrar as respostas válidas associadas ao questionário respondido
  Dado que o usuário respondeu todas as perguntas obrigatórias de um distrito válido
  Quando o usuário confirma o envio do questionário
  Então o sistema deve registrar as respostas informadas
  E as respostas devem ficar associadas ao questionário respondido
```

### Cenário 11 — Vincular as respostas à região informada

``` gherkin
Cenário: Vincular as respostas à região informada
  Dado que o usuário respondeu o questionário para um distrito selecionado
  Quando o sistema registra as respostas
  Então as respostas devem ficar vinculadas ao distrito informado
  E devem poder ser consultadas pelo código desse distrito
```

### Cenário 12 — Impedir o registro sem região válida

``` gherkin
Cenário: Impedir o registro sem região válida
  Dado que o usuário respondeu todas as perguntas obrigatórias
  Quando o envio é feito sem distrito ou com um distrito inexistente
  Então o sistema deve rejeitar o registro e informar o problema
  E não deve persistir as respostas
```

### Cenário 13 — Apresentar perguntas e opções de forma legível e organizada

``` gherkin
Cenário: Apresentar perguntas e opções de forma legível e organizada
  Dado que o usuário abriu o questionário em um navegador compatível
  Quando o usuário visualiza as perguntas e as opções de resposta
  Então as perguntas e as opções devem ser apresentadas de forma legível e organizada
  E não deve haver sobreposição de elementos nem perda de informação
```

### Cenário 14 — Manter o vínculo com a região após o armazenamento

``` gherkin
Cenário: Manter o vínculo com a região após o armazenamento
  Dado que as respostas de um questionário foram registradas para um distrito
  Quando as respostas armazenadas são consultadas posteriormente
  Então elas devem permanecer vinculadas ao distrito correspondente ao levantamento
```

### Cenário 15 — Confirmar o registro concluído

``` gherkin
Cenário: Confirmar o registro concluído
  Dado que o usuário confirmou o envio de um questionário válido
  Quando o armazenamento das respostas é concluído com sucesso
  Então o sistema deve confirmar o registro informando o sucesso ao usuário
```

### Cenário 16 — Informar falha no envio ou no armazenamento das respostas

``` gherkin
Cenário: Informar falha no envio ou no armazenamento das respostas
  Dado que o usuário confirmou o envio de um questionário válido
  Quando ocorre uma falha na comunicação com a API ou no armazenamento das respostas
  Então o sistema não deve apresentar confirmação de sucesso
  E deve informar que não foi possível concluir o envio
  E deve preservar as respostas e permitir uma nova tentativa
```

## 5. Rastreabilidade dos cenários

| Cenário | Critérios de aceitação / Requisitos relacionados |
| :--- | :--- |
| 01 — Acessar o questionário | CA01, RF18, RN02, INT01, FP01 |
| 02 — Apresentar todas as perguntas | CA02, RF18, RN03, IN1, FP01 |
| 03 — Perguntas para não morador | RN03, IN1 (comportamento da implementação atual) |
| 04 — Preencher os campos | CA03, RF19, IN2, INT02, FP02 |
| 05 — Alterar resposta antes do envio | FA02, FP02 |
| 06 — Relato opcional em branco | FA01 |
| 07 — Impedir envio com pendências | CA04, RF21, RN04, IN3, FA03, FP04 |
| 08 — Identificar pendências | CA05, RF21, RN04, INT03, FA03 |
| 09 — Corrigir pendências e reenviar | FA04, FP05 |
| 10 — Registrar respostas | CA06, RF20, RN05, IN4, INT04, FP05, FP06 |
| 11 — Vincular à região | CA07, RF22, RN01, RN06, IN5, INT05, FP03, FP06 |
| 12 — Região ausente ou inválida | EX02, RN01 |
| 13 — Legibilidade e organização | CA08, RNF12, IN6 |
| 14 — Vínculo após o armazenamento | CA09, RNF13, RN06 |
| 15 — Confirmar o registro | CA10, INT06, FP07 |
| 16 — Falha no envio ou armazenamento | CA10, EX03, EX04 |

## 6. Observações

1. **Implementação atual:** As perguntas do questionário estão definidas no frontend, e a API valida e registra as respostas (FastAPI e PostgreSQL). Por isso a exceção EX01 (falha no carregamento do questionário) não possui cenário próprio nesta versão.
2. **Usuário cadastrado:** O acesso ao questionário depende do cadastro e da identificação de usuários (US03). Na implementação atual o questionário abre sem exigir login, então o cenário 01 deve ser validado levando em conta essa dependência.
3. **Perguntas por vínculo:** A implementação adapta o questionário ao vínculo do usuário com o distrito. Quem não é morador não responde às perguntas sobre a residência (cenário 03).
4. **Integração de Arquitetura:** O frontend em React envia as respostas e o código do distrito à API em FastAPI, que valida os campos e persiste o registro em PostgreSQL.
5. **Escopo:** Esta US restringe-se à apresentação, ao preenchimento, à validação e ao registro do questionário. Cadastro e login (US03), associação geográfica avançada (US05), cruzamento com dados oficiais (US06), classificação de regiões, análises avançadas, formulários complexos e outros municípios estão fora do escopo.
6. **Automação:** Os cenários descritos em Gherkin servem de documentação executável para guiar os testes manuais e a automação de testes correspondente. A criação do BDD corresponde à task "Criar BDD da User Story" (código Jira a definir).
