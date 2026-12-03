# APQP Industrial

Aplicação para acompanhar as 52 atividades das cinco fases do APQP por cliente, peça e revisão de desenho. Cada ficha registra responsável, prazo, dados técnicos e evidência. Os gates B-0 a B-5 conservam o parecer e a revisão examinada.

![Painel de um programa simulado de suporte de sensor](assets/painel.jpg)

## Abrir localmente

Com Node.js 22.13+ instalado, execute `npm start` na raiz e abra http://127.0.0.1:8080. O modo padrão usa SQLite local. Escolha **Usar este exemplo** para experimentar o programa do suporte de sensor ou **Novo projeto** para começar em branco. A rota /lite oferece consulta leve sem JavaScript.

## Índice do projeto

1. [SDD, arquitetura e critérios de aceite](docs/01-sdd.md)
2. [Artigo • Como projetar um sistema APQP que sobreviva à troca de tecnologia](docs/02-artigo.md)
3. [Matriz das 52 ferramentas e seus campos](docs/03-matriz-apqp.md)
4. [API e intercâmbio JSON v1](docs/04-api.md)
5. [Instalação local, implantação web e migração](docs/guia-instalacao.md)
6. [Anotações de engenharia](docs/anotacoes.md)
7. [Regras de contribuição](CONTRIBUTING.md) e [licença MIT](LICENSE)

## Modos de operação

| Modo | Dados | Uso |
|---|---|---|
| Site estático | IndexedDB por origem e navegador | Estudo, demonstração e operação individual |
| Servidor Node local | SQLite em disco | Posto de engenharia, operação sem conexão externa |
| Serviço HTTP com autenticação | SQLite ou PostgreSQL | Equipe em um espaço de trabalho compartilhado, por proxy HTTPS |

## Ferramentas desenvolvidas

A matriz cobre as 33 atividades que não dispunham de arquivo próprio na pasta de evidências. Exemplos incluem voz do cliente, lista preliminar de materiais, saldo de capacidade, revisão de desenhos, corrida significativa, estudo preliminar de desempenho do processo, avaliação de embalagem e reaplicação de lições aprendidas.

As fichas de estudos especializados guardam resultados e referência da evidência controlada pela organização. A licença cobre a implementação e os textos autorais. O acervo de treinamento e os manuais de terceiros permanecem nas fontes privadas do projeto.

## Desenvolvimento

```sh
npm test
npm run build
npm start
```

O build gera arquivos estáticos em dist. A automação .github/workflows/testes.yml contempla Node 22/24 em Linux e Windows e o contrato SQL com PostgreSQL 16. A estrutura src/domain contém regras compartilhadas, src/components e src/styles formam a interface, server contém transporte e persistência e tests verifica os comportamentos do SDD.

## Revisão 1.1 • Dossiê de gate

Em **Gates**, consulte as pendências antes de dar o parecer. Abra o dossiê para ver responsáveis, prazos e referências e imprimir o relatório. Em **Histórico**, cada decisão abre a fotografia das entregas naquela revisão.

[Benchmarking, fontes e evidências de execução](docs/05-benchmarking.md) · [Abrir a versão web privada](https://apqp-industrial-deko.rednote512.chatgpt.site)

## Cronograma por peça

Abra **Cronograma** na navegação ou **Abrir cronograma da peça** no painel. Alterne entre Gantt, Tabela e Cartões com os mesmos filtros. Abra uma atividade pelo código e título e registre o início planejado e o prazo. O Gantt mostra uma barra entre as datas ou um marco quando apenas o prazo está disponível. A ficha de demonstração permite criar uma cópia editável da própria atividade.

## Versão 1.3 · Risco e controle e planejamento aprovado

Em **Risco e controle**, siga a operação OP-20 da peça de demonstração. A linha PF-20.1 da PFMEA registra o furo deslocado. A linha PC-20.1 do plano registra a medição da posição. O cartão identifica os documentos e as revisões usados. Uma ficha atualizada sinaliza que o vínculo precisa de revisão.

Em **Controle do cronograma**, consulte a data original e a atual de cada entrega. No exemplo, o prazo da atividade 3.6 passou de 2 para 4 de dezembro. A tela também identifica predecessoras abertas e sobreposições. No dossiê atual, selecione uma entrega em aberto para editar e retornar ao mesmo gate.

A versão web usa armazenamento individual no navegador. Para gravar, crie uma cópia do exemplo ou um projeto. O modo servidor mantém os perfis de leitura, engenharia e aprovação. A linha de base é única por revisão de desenho. [Contrato de dados](docs/04-api.md)

## Versão 1.7 · Da característica ao retorno de produção

| Evolução | Onde usar | Resultado |
|---|---|---|
| 1.4 | Matriz e impacto | Cobertura por peça/desenho, valores anterior e atual, referências da PFMEA e do controle, dono e medição da identificação no piloto. |
| 1.5 | Evidências e ações e Gates | Referencie uma URL HTTPS controlada por revisão. Reter gera uma ação; outras pendências podem ser acrescentadas. Registrar execução e, quando exigida, verificar eficácia antes de aprovar o gate. |
| 1.6 | PPAP | Configure os elementos para a peça e o cliente. Congele os registros de origem, registre a devolução, atualize a evidência e compare a ressubmissão linha a linha. |
| 1.7 | Safe Launch | Escolha um vínculo vigente, defina controle reforçado e condição de saída. Desvios requerem contenção e decisão sobre PFMEA e plano. Registre os lotes conformes e a lição no encerramento. |

Na demonstração SUP-042, consulte CE-01 para observar a mudança de tolerância e CE-02 para observar a lacuna de cobertura. Para experimentar gravação, crie uma cópia. O cronômetro do piloto começa com **Iniciar medição da identificação** e termina quando a pessoa confirma a lista de documentos afetados. O indicador do gate conta características cadastradas sem controle vigente no instante da decisão. Dados simulados servem para validar o fluxo; o ganho de tempo requer observação em uso real.

O esquema JSON 3 é ativado ao usar os novos registros. O leitor aceita os esquemas 1 e 2. Documentos permanecem no repositório documental de origem: registre links de versões imutáveis e use as permissões de acesso da organização. O módulo PPAP registra o parecer recebido do cliente; a submissão ao portal do cliente segue o processo acordado.

## Versão 1.8 · Planejamento de entregas

Registre um nome específico para a entrega e mantenha atividades pendentes ou em andamento sem prazo enquanto as datas não estiverem definidas. As entregas do tipo projeto possuem ação, critério e evidência próprios, sem exigir campos industriais; sua conclusão requer esses dados e admite prazo não definido. O código e a atividade original do catálogo permanecem visíveis na ficha. O cronograma identifica “Sem prazo” sem marcar atraso; as tarefas pendentes continuam abertas nos gates. Os arquivos que usam esses recursos passam a usar o esquema de intercâmbio 4 e exigem esta versão ou superior para importação. Projetos anteriores continuam sendo aceitos.
