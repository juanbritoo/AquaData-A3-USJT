# language: pt

Funcionalidade: Questionario de Saneamento
  Como usuario cadastrado do GeoSaneamento
  Quero responder a um questionario sobre as condicoes de saneamento da minha regiao de Sao Paulo, SP
  Para contribuir com informacoes e percepcoes que complementem os indicadores oficiais do territorio.

  Contexto:
    Dado que o usuario acessou o sistema GeoSaneamento
    E a visualizacao inicial do mapa de Sao Paulo, SP esta carregada

  @us04 @critico @smoke
  Cenario: Acessar o questionario de saneamento
    Dado que o usuario cadastrado esta no sistema
    Quando o usuario aciona a opcao de responder ao questionario
    Entao o sistema deve abrir o questionario de saneamento
    E deve permitir a escolha da regiao avaliada para iniciar o preenchimento

  @us04 @perguntas
  Cenario: Apresentar todas as perguntas definidas para o MVP
    Dado que o usuario iniciou o questionario para um distrito de Sao Paulo
    Quando o usuario percorre as etapas do questionario
    Entao o sistema deve apresentar todas as perguntas definidas para o MVP
    E cada pergunta deve exibir suas opcoes de resposta

  @us04 @perguntas @nao_morador
  Cenario: Ocultar perguntas sobre a residencia para quem nao e morador
    Dado que o usuario iniciou o questionario para um distrito de Sao Paulo
    Quando o usuario informa que nao reside no distrito
    Entao o sistema deve apresentar somente as perguntas aplicaveis a quem nao e morador
    E as respostas sobre a residencia devem ser enviadas como nao aplicaveis

  @us04 @preenchimento
  Cenario: Preencher os campos e selecionar as opcoes disponiveis
    Dado que o usuario esta respondendo ao questionario
    Quando o usuario seleciona as opcoes de resposta, atribui as notas de 0 a 10 e escreve o relato complementar
    Entao o sistema deve permitir o preenchimento de todas as respostas solicitadas
    E deve manter as respostas selecionadas durante o preenchimento

  @us04 @preenchimento @revisao
  Cenario: Alterar uma resposta antes do envio
    Dado que o usuario respondeu todas as perguntas e esta na etapa de revisao
    Quando o usuario edita uma das respostas
    Entao o sistema deve permitir atualizar o preenchimento antes do registro
    E deve apresentar a revisao com a resposta atualizada

  @us04 @relato_opcional
  Cenario: Enviar o questionario com o relato opcional em branco
    Dado que o usuario respondeu todas as perguntas obrigatorias
    E nao preencheu o relato complementar
    Quando o usuario confirma o envio
    Entao o sistema deve permitir o envio do questionario
    E deve registrar as respostas sem o relato

  @us04 @validacao @obrigatorios
  Cenario: Impedir o envio com campos obrigatorios nao preenchidos
    Dado que o usuario nao respondeu uma ou mais perguntas obrigatorias
    Quando o usuario tenta avancar ou enviar o questionario
    Entao o sistema deve impedir o envio
    E nao deve registrar as respostas

  @us04 @validacao @obrigatorios
  Cenario: Identificar os campos obrigatorios pendentes
    Dado que o usuario nao respondeu uma ou mais perguntas obrigatorias
    Quando o usuario tenta enviar o questionario
    Entao o sistema deve identificar quais campos obrigatorios estao pendentes
    E deve orientar o usuario a preenche-los

  @us04 @validacao @obrigatorios
  Cenario: Corrigir os campos pendentes e enviar novamente
    Dado que o sistema impediu o envio por campos obrigatorios pendentes
    Quando o usuario preenche os campos pendentes e envia o questionario novamente
    Entao o sistema deve realizar novamente a validacao
    E deve registrar as respostas quando todos os campos obrigatorios estiverem preenchidos

  @us04 @critico @registro
  Cenario: Registrar as respostas validas associadas ao questionario respondido
    Dado que o usuario respondeu todas as perguntas obrigatorias de um distrito valido
    Quando o usuario confirma o envio do questionario
    Entao o sistema deve registrar as respostas informadas
    E as respostas devem ficar associadas ao questionario respondido

  @us04 @regiao
  Cenario: Vincular as respostas a regiao informada
    Dado que o usuario respondeu o questionario para um distrito selecionado
    Quando o sistema registra as respostas
    Entao as respostas devem ficar vinculadas ao distrito informado
    E devem poder ser consultadas pelo codigo desse distrito

  @us04 @regiao @validacao @api @excecao
  Cenario: Impedir o registro sem regiao valida
    Dado que o usuario respondeu todas as perguntas obrigatorias
    Quando o envio e feito sem distrito ou com um distrito inexistente
    Entao o sistema deve rejeitar o registro e informar o problema
    E nao deve persistir as respostas

  @us04 @usabilidade
  Cenario: Apresentar perguntas e opcoes de forma legivel e organizada
    Dado que o usuario abriu o questionario em um navegador compativel
    Quando o usuario visualiza as perguntas e as opcoes de resposta
    Entao as perguntas e as opcoes devem ser apresentadas de forma legivel e organizada
    E nao deve haver sobreposicao de elementos nem perda de informacao

  @us04 @integridade @regiao
  Cenario: Manter o vinculo com a regiao apos o armazenamento
    Dado que as respostas de um questionario foram registradas para um distrito
    Quando as respostas armazenadas sao consultadas posteriormente
    Entao elas devem permanecer vinculadas ao distrito correspondente ao levantamento

  @us04 @confirmacao
  Cenario: Confirmar o registro concluido
    Dado que o usuario confirmou o envio de um questionario valido
    Quando o armazenamento das respostas e concluido com sucesso
    Entao o sistema deve confirmar o registro informando o sucesso ao usuario

  @us04 @excecao @api @armazenamento
  Cenario: Informar falha no envio ou no armazenamento das respostas
    Dado que o usuario confirmou o envio de um questionario valido
    Quando ocorre uma falha na comunicacao com a API ou no armazenamento das respostas
    Entao o sistema nao deve apresentar confirmacao de sucesso
    E deve informar que nao foi possivel concluir o envio
    E deve preservar as respostas e permitir uma nova tentativa
