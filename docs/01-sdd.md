# SDD 01 • APQP Industrial v1.0

## Visão e critério de sucesso

Uma equipe de engenharia consegue sair do requisito de cliente, identificar o trabalho por peça e revisão, documentar uma atividade que não tinha formulário e recuperar a decisão de gate associada. O supervisor vê quais atividades ainda estão abertas. A pessoa responsável pelos dados consegue mudar de máquina ou provedor conservando o histórico.

A unidade de trabalho é um programa para uma peça de um cliente. As atividades podem avançar em paralelo. A decisão de gate segue a sequência B-0 a B-5 adotada nesta implementação. O sistema serve à gestão das evidências. Critérios específicos de cliente e disposição do produto ficam sob responsabilidade da autoridade designada pela organização.

## Escopo executado

| ID | Requisito e comportamento observável | Implementação e aceite |
|---|---|---|
| F01 | Identificar projeto, cliente, peça, líder e revisão de desenho | Domínio e cadastro web. Nova revisão exige motivo e documento, mantém eventos anteriores e reabre a análise. |
| F02 | Instanciar 52 atividades distribuídas em 17, 13, 10, 8 e 4 itens | Catálogo v1. Os códigos são strings. Teste percorre e grava todos os formulários. |
| F03 | Cobrir 33 pastas sem modelo e 19 com modelos de apoio | Cada ficha traz dados próprios, responsável, prazo, estado, observação e referência documental. Ver matriz 52 × campos. |
| F04 | Gravar evidência e verificar encerramento | Conclusão exige campos técnicos completos e referência com revisão informada pelo operador. N/A exige justificativa. Datas impossíveis e contagens incompatíveis são rejeitadas. |
| F05 | Reter ou aprovar B-0 a B-5 | Aprovação exige gate anterior vigente e atividades da fase encerradas. B-0 tem parecer e evidência próprios. Uma revisão de atividade reabre seu gate e os seguintes. Regras de bloqueio são decisões deste produto. |
| F06 | Reconstruir uma decisão | Histórico cronológico com conteúdo, autor, instante e referência. A sequência do evento identifica os registros disponíveis no momento do parecer. |
| F07 | Transferir dados entre motores | JSON v1 por projeto com reprodução e validação do histórico. Restauração cria um projeto e recusa colisão do identificador. |
| F08 | Controlar alterações simultâneas | Revisão esperada, transação e identificador de sequência por projeto. Duas gravações sobre a mesma revisão produzem uma confirmação e um conflito. |
| F09 | Operar em posto local e na web | Estático com IndexedDB, HTTP local com SQLite e HTTP compartilhado com SQLite ou PostgreSQL. Modo compartilhado identifica leitura, engenharia e aprovação. |
| F10 | Calcular resultados próprios dos formulários | Saldo de capacidade, rendimento e taxa da corrida, Ppk preliminar, redução de dispersão, satisfação e entrega no prazo. Testes verificam exemplos e denominadores. |

## Arquitetura e longevidade

| Pilar | Decisão de implementação | Verificação ou limite |
|---|---|---|
| Modularidade | Catálogo e regras puras em src/domain. A interface depende do contrato de armazenamento. SQL fica no servidor. | O mesmo domínio executa no navegador e no Node. O contrato de persistência serve aos dois motores SQL. |
| Padrões abertos | HTML, CSS, JavaScript, HTTP, UTF-8, SQL e JSON v1. Código executável sem etapa de compilação. | Build copia os arquivos. A API e o formato de intercâmbio estão documentados. |
| Compatibilidade | Scripts clássicos, XMLHttpRequest, fontes do sistema e formulário nativo. A rota /lite do servidor gera HTML simples para consultar sem JavaScript. | O catálogo v1 tem fixture de regressão. A edição requer Promise e APIs ES2015; no modo estático também exige IndexedDB, Web Crypto e Blob. Homologar navegadores legados reais antes de prometer uma versão específica. |
| Consumo | Zero dependências de execução nos modos estático e SQLite. O servidor pagina listas em lotes de 40 e consulta histórico de um projeto por vez. | Teste impõe orçamento de 128 KiB a todos os arquivos do cliente, sem compressão. Tamanho do histórico determina o custo de abrir um projeto. |
| Independência | Deploy estático em servidor HTTP comum ou back-end Node em máquina própria. PostgreSQL é opcional. Exportações servem como ponte entre ambientes. | A versão estática utiliza armazenamento local da origem do navegador. Para migrar de endereço, exportar antes da mudança. |

## Dados, integridade e evolução

**Projeto** possui um cabeçalho inicial e uma sequência ordenada de eventos. O catálogo não contém dados de clientes. O formulário por atividade recebe novas revisões. A situação vigente usa a última revisão daquela atividade para o desenho atual. Reabrir uma atividade conserva todas as decisões anteriores no histórico. Pareceres, observações e autoria são parte do registro.

**Persistência SQL** usa projects, events e schema_version. No SQLite, WAL e transações curtas atendem à instalação de uma máquina. No PostgreSQL, as réplicas da API compartilham o mesmo banco e o mesmo conjunto de usuários. A gravação compara a revisão antes de acrescentar o evento. Só retorna sucesso após o commit. Em conflito, reabrir a ficha e reconciliar a alteração.

**Limites**. Um projeto aceita até 20 mil eventos e 2 milhões de caracteres JSON compacto. O limite HTTP por solicitação é 8 MiB. As referências a evidências apontam para documentos controlados pela organização. O arquivo JSON guarda conteúdo das fichas, revisões e decisões. O arquivo externo de evidência requer backup no sistema documental de origem. A importação privilegiada aceita a autoria histórica declarada no backup. O histórico da v1 não implementa assinatura digital.

**Evolução do contrato**. Congelar códigos de atividade, ordem, significado e tipos dos campos v1. Uma mudança incompatível requer um leitor v2 com migração explícita, preservação do leitor v1 e fixture da versão anterior. Uma migração SQL deve usar transação, cópia de segurança e teste de restauração antes de alterar o número da versão. A v1 rejeita esquemas que desconhece.

## Teste de aceitação do fluxo principal

1. Criar o projeto de uma peça e informar revisão A.
2. Abrir 1.1, informar necessidade, origem, requisito mensurável, prazo, responsável e referência de evidência. Registrar conclusão.
3. No gate B-0, registrar o parecer e a ata. Tentar B-1 com atividades abertas. Conferir a mensagem e a situação vigente.
4. Em 5.3, registrar 20 entregas previstas e 19 no prazo. Conferir 95%. Consultar os valores no histórico.
5. Exportar o JSON e importar em outro ambiente vazio. Conferir o identificador, a ordem e o teor das revisões.
6. Registrar a revisão B do desenho. Conferir que as fichas voltam a pendentes e os registros do desenho A continuam no histórico.

## Limites da primeira implantação

O modelo web compartilhado corresponde a uma equipe em um único espaço de trabalho. O perfil de leitura consulta todos os projetos desse espaço. Antes de atender organizações independentes, implementar isolamento por organização, homologação com usuários industriais e ensaio de carga dimensionado para a instalação. FMEA, PPAP e MSA recebem fichas de acompanhamento e referência dos estudos. A v1 não substitui uma suíte de análise MSA/ANOVA nem implementa as macros dos exemplos. A aprovação de produto e os limites de aceitação dependem do cliente.

## Incremento v1.1 • revisão por evidências

F11. Apresentar as condições da aprovação antes de salvar o parecer e usar a mesma projeção do domínio na validação. F12. Reconstruir a situação da peça e de cada entrega na sequência de eventos de uma decisão. A impressão deve incluir identificação da peça, revisão, parecer, responsáveis, prazos e referências. O intercâmbio permanece na versão 1. Os critérios executáveis estão em tests/dossie.test.js. O racional e as fontes estão em docs/05-benchmarking.md.

## Incremento v1.3

| Requisito | Critério de aceite |
|---|---|
| F13 · Rastreabilidade | Vincular uma linha da PFMEA a uma linha de plano de pré-lançamento ou produção da mesma operação e à característica. Preservar as quatro fichas de origem pelo número de registro. Exibir revisão necessária após alteração de uma das fichas. |
| F14 · Planejamento aprovado | Fixar as datas originais uma vez por revisão do desenho, com referência e autoria. Comparar datas de início e prazo em dias corridos. Indicar datas acrescentadas ou retiradas. |
| F15 · Dependências | Registrar inclusão ou remoção de predecessoras. Recusar ciclos e duplicatas. Sinalizar sobreposição de datas e predecessora aberta. |
| F16 · Uso em reunião | Abrir a ficha pelo dossiê atual, confirmar descarte de edição pendente e voltar ao gate após salvar. Dossiês de decisões anteriores permanecem em leitura. |
| F17 · Design | Usar a distribuição visual 60–30–10 como orientação para fundo grafite, superfícies secundárias e acento âmbar. Validar contraste da paleta, sublinhado de ações, foco, estados textuais e navegação estreita. |

A relação de precedência orienta a equipe. A aprovação do gate continua usando os critérios do dossiê. A aplicação não recalcula automaticamente o calendário. Os identificadores de linha são informados por quem examina as evidências.
