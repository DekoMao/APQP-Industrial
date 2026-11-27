# Como projetar um sistema APQP que sobreviva à troca de tecnologia

Uma linha muda de servidor no meio de um lançamento. No dia seguinte, a equipe recebe uma pergunta simples: quem aprovou a revisão anterior do plano e quais evidências estavam disponíveis naquele momento? Se a resposta depende da cor de uma célula ou da memória de quem coordenou o projeto, a migração já perdeu uma parte da história.

No desenvolvimento do APQP Industrial, o ponto de partida foi um acervo com 52 atividades em cinco fases. Em 33 pastas de atividade não havia formulário local. Uma delas tratava da melhoria da entrega e da assistência técnica. Criamos uma ficha que registra período, entregas previstas, entregas no prazo, ação decorrente e referência documental. Em um exemplo fictício com 19 entregas no prazo para 20 previstas, o indicador é 95%. A revisão seguinte conserva os números e a decisão anteriores.

## O registro que precisa atravessar a migração

Cada programa identifica cliente, peça e revisão. As atividades produzem registros sucessivos. Um parecer de gate tem autor, instante, justificativa e referência à evidência. Uma mudança posterior pode reabrir o gate. A equipe continua conseguindo reconstruir o que havia sido aprovado.

Essa escolha tem uma consequência prática: o índice de progresso pode ser recalculado a partir dos eventos. A tela pode mudar inteira sem exigir que um engenheiro redigite o histórico.

## Cinco decisões para prolongar a vida útil

A primeira foi isolar as regras. Concluir uma atividade exige evidência tanto em um notebook sem rede externa quanto em um servidor compartilhado. Os dois ambientes executam o mesmo módulo de domínio.

A segunda foi escolher um formato que outra equipe consiga ler. Um projeto sai em JSON UTF-8 com versão declarada. A terceira foi manter um contrato de compatibilidade: o campo que significava “entregas no prazo” continua com esse significado nos arquivos antigos. Um teste detecta mudanças na ordem ou no tipo dos campos.

A quarta foi definir um orçamento de tamanho. Os arquivos do cliente têm um teste de limite de 128 KiB antes da compressão. Fontes locais e formulários HTML reduzem transferências. Para terminais com navegador restrito, o servidor oferece consulta HTML sem JavaScript.

A quinta foi exercitar a saída. O mesmo projeto pode ser exportado de um navegador e importado em uma instalação SQL. A equipe pode conferir as referências documentais e restaurar as evidências externas junto com seu sistema de documentos. Esse exercício revela as dependências que uma tela bonita consegue esconder.

## Um exercício para a equipe

Escolha uma peça de demonstração. Registre uma atividade, uma evidência e um parecer. Exporte o projeto, abra outra instalação e reconstrua a decisão. Depois altere a revisão do desenho. A pergunta de aceite é concreta: a equipe consegue distinguir os dados atuais daqueles que sustentaram o primeiro parecer?

O repositório contém o exemplo do suporte de sensor, o SDD, o guia de instalação e os testes que sustentam esse exercício.
