# language: pt

Funcionalidade: Geolocalizacao de Relatos de Saneamento
  Como usuario do GeoSaneamento
  Quero registrar um relato de saneamento associado a localizacao da ocorrencia em Sao Paulo, SP
  Para contribuir com evidencias para a analise territorial.

  Contexto:
    Dado que o usuario acessou o sistema GeoSaneamento
    E o questionario com o seletor de distrito esta disponivel

  @us05 @critico @smoke
  Cenario: Registrar um relato associado a um distrito com sucesso
    Dado que o usuario selecionou um distrito valido de Sao Paulo
    E preencheu as respostas do questionario e o relato opcional
    Quando o usuario revisa as informacoes e envia o registro
    Entao o sistema deve registrar o relato com os campos definidos para o MVP
    E o relato deve permanecer vinculado ao distrito selecionado
    E o sistema deve apresentar a confirmacao do registro

  @us05 @localizacao
  Cenario: Associar uma localizacao ao relato por meio da selecao do distrito
    Dado que o questionario esta aberto e o seletor de distrito e apresentado
    Quando o usuario seleciona um distrito da lista de distritos disponiveis
    Entao o sistema deve validar a selecao e permitir iniciar o questionario
    E deve manter a regiao selecionada visivel e fixada durante o preenchimento

  @us05 @relato_opcional
  Cenario: Enviar o registro com o relato opcional em branco
    Dado que o usuario selecionou um distrito valido e respondeu o questionario
    E nao preencheu o comentario de relato
    Quando o usuario envia o registro
    Entao o sistema deve permitir o envio das respostas validas
    E deve registrar a ocorrencia vinculada ao distrito selecionado

  @us05 @validacao @excecao
  Cenario: Impedir o inicio do questionario sem distrito selecionado
    Dado que o usuario abriu o questionario
    E nao selecionou nenhum distrito
    Quando o usuario tenta iniciar o preenchimento
    Entao o sistema deve impedir o inicio do questionario
    E deve solicitar a selecao de um distrito

  @us05 @navegacao
  Cenario: Alterar o distrito antes de iniciar o questionario
    Dado que o usuario selecionou um distrito e ainda nao iniciou o preenchimento
    Quando o usuario seleciona outro distrito
    Entao o sistema deve permitir a alteracao
    E deve considerar o novo distrito como a regiao avaliada

  @us05 @navegacao
  Cenario: Exigir reinicio do questionario ao alterar o distrito apos o inicio
    Dado que o usuario ja iniciou o preenchimento do questionario para um distrito
    Quando o usuario tenta alterar o distrito selecionado
    Entao o sistema deve exigir que o questionario seja reiniciado
    E nao deve manter respostas associadas ao distrito anterior no novo registro

  @us05 @revisao
  Cenario: Revisar e editar as respostas antes do envio
    Dado que o usuario preencheu o questionario e acessou a etapa de revisao
    Quando o sistema apresenta a regiao e as informacoes preenchidas
    Entao o usuario deve conseguir conferir o distrito associado
    E deve conseguir editar as respostas antes de enviar o registro

  @us05 @validacao @api @excecao
  Cenario: Impedir o registro com distrito inexistente
    Dado que o usuario preencheu o relato
    Quando o registro e enviado com um codigo de distrito invalido ou inexistente
    Entao o sistema deve rejeitar o registro e informar o problema
    E nao deve persistir o relato

  @us05 @coordenadas @pendente
  Cenario: Armazenar o relato com as coordenadas da localizacao informada
    Dado que o usuario registrou um relato com uma localizacao valida
    Quando o relato armazenado e consultado
    Entao o relato deve possuir as coordenadas correspondentes a localizacao informada
    E as informacoes do relato devem permanecer vinculadas a essas coordenadas apos o registro

  @us05 @usuario @pendente @dependencia_us03
  Cenario: Identificar o usuario responsavel pelo relato
    Dado que o usuario esta identificado no sistema
    E registrou um relato
    Quando o relato armazenado e consultado
    Entao o relato deve permitir identificar o usuario que o realizou
    E o relato deve manter corretamente suas informacoes, usuario e localizacao correspondentes

  @us05 @disponibilizacao
  Cenario: Recuperar relatos registrados por distrito
    Dado que existem relatos registrados e vinculados a um distrito
    Quando uma funcionalidade posterior do MVP solicita os registros desse distrito
    Entao o sistema deve disponibilizar os relatos correspondentes ao distrito consultado
    E nao deve realizar o cruzamento com indicadores oficiais nesta historia

  @us05 @usabilidade
  Cenario: Apresentar os campos de forma legivel e organizada
    Dado que o usuario abriu o questionario em um navegador compativel
    Quando o usuario visualiza e preenche o seletor de distrito, as respostas e o campo de relato
    Entao os campos devem ser apresentados de forma legivel e organizada
    E nao deve haver sobreposicao de elementos nem perda das informacoes preenchidas

  @us05 @confirmacao
  Cenario: Confirmar o registro valido
    Dado que o usuario preencheu o questionario com um distrito valido
    Quando o usuario envia o relato e o armazenamento e concluido com sucesso
    Entao o sistema deve confirmar o registro informando o sucesso ao usuario

  @us05 @excecao @api @armazenamento
  Cenario: Informar falha no registro do relato
    Dado que o usuario preencheu o questionario com um distrito valido
    Quando ocorre uma falha na comunicacao com a API ou no armazenamento do registro
    Entao o sistema nao deve confirmar o sucesso do registro
    E deve informar a falha ao usuario
    E deve permitir uma nova tentativa de envio
