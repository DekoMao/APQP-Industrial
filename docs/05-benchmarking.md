# Benchmarking aplicado ao dossiê de gate • v1.1

Consulta em 27/11/2026. A decisão de produto foi responder, na mesma tela de revisão, a três perguntas: o que impede a aprovação, quem responde por cada entrega e qual evidência estava vigente na data do parecer?

| Projeto e fonte pública | Evidência observada | Situação da v1.0 | Decisão na v1.1 |
|---|---|---|---|
| [OpenQMS, módulo Planning, seções 5.2 e 5.5](https://github.com/Open-Industry-System/OpenQMS/blob/main/docs/en/modules/planning.md) | A documentação apresenta verificação de entregáveis no gate e histórico de decisões. | O domínio bloqueava o gate. O formulário exibia somente decisão, referência e parecer. | Consultar a mesma lógica antes do envio e reconstruir o dossiê na revisão exata de uma decisão. |
| [SupplyOn, guia de Project Management, seção Overview](https://supportcenter.supplyon.com/system/files/content-public/document/15_project-management_tg_v1.0_en_s_r2019_vfinal.pdf) | O guia distribui responsabilidades, trata datas dos entregáveis e prevê acompanhamento em relatórios de situação. | Responsáveis e prazos estavam disponíveis nas fichas individuais. | Consolidar dono e prazo por entrega. Distinguir atividade pendente sem atribuição de trabalho em andamento com prazo vencido. |
| [Special Processes Institute, APQP Knowledge & Project](https://sp-i.org/webapps/apqp.html) | A interface pública oferece exemplo, intercâmbio JSON, revisão por evidências e relatório para impressão/PDF. | O produto já tinha demonstração e intercâmbio JSON v1. | Acrescentar impressão do dossiê atual ou histórico, preservando navegação e edição leves. |

As referências são documentação e interface pública. A comparação mede presença de comportamentos declarados ou visíveis. Não houve ensaio em contas comerciais nem comparação de desempenho ou aderência normativa.

## Extração com Scrapling

Obtivemos o HTML, o Markdown e o PDF dos três endereços públicos. O script usa o parser Selector do Scrapling 0.5.1. No HTML, seleciona os elementos da página. No Markdown, mantém cada linha como texto escapado. Para o PDF, Poppler extrai linhas com layout antes da seleção. As contagens representam elementos encontrados para cada marcador. Não representam uma nota de qualidade do concorrente. O resultado preserva URL, data, SHA-256 do original e marcadores curtos.

[Dados extraídos](benchmark/coleta.json) · [Script de reprodução](../scripts/benchmark.py)

## Inspeção com REA

O comando abaixo foi executado contra a pasta src da própria aplicação, antes e depois da mudança. O REA identificou sete assets JavaScript, incluindo src/index.js, src/domain/programa.js e src/storage.js. A inspeção do código confirmou que a contagem de bloqueios estava em append, enquanto a tela gateForm desenhava o formulário sem apresentar esses bloqueios. A alteração extraiu a projeção gateReadiness para o domínio e passou a utilizá-la na aprovação e na consulta. Os dois adaptadores de persistência continuam com o contrato v1.

```sh
npx --yes rea-agents@6.10.1 analyze-javascript-application ./src --json
```

Os dois inventários retornaram zero contradições de integridade. Quatro assets, incluindo index.js e programa.js, tiveram parsing parcial. As conclusões sobre comportamento foram verificadas por leitura do fluxo e testes. O REA e o Scrapling são ferramentas de pesquisa e não integram o runtime do aplicativo.

[Resumo das duas inspeções](benchmark/rea.json) · [Guia do REA](https://github.com/morluto/rea/blob/main/docs/readme/README_pt-BR.md) · [Scrapling](https://github.com/D4Vinci/Scrapling)

## Aceite e limites

1. Abra **Gates → Revisar gate** para ver os bloqueios e **Consultar dossiê completo** para identificar as entregas, os donos e os prazos. B-0 registra o conceito e não possui linhas de atividade próprias.
2. Abra **Histórico**, expanda uma decisão e selecione **Ver dossiê desta decisão**. Uma troca posterior do desenho deve reabrir o dossiê atual e preservar a revisão de desenho, a justificativa N/A e a autoria no dossiê histórico.
3. Use **Imprimir ou salvar PDF**. A folha de impressão remove a navegação. Cada evidência externa continua identificada pela referência documental da ficha.
4. Um prazo igual ao dia de referência ainda está em dia. A data é UTC, exibida no documento. Para decisões passadas, usa-se o dia do evento. A conclusão de atividades e o resultado do gate continuam a ser conceitos separados.

A primeira melhoria prioriza a reunião de gate. Ações corretivas com múltiplos responsáveis e vínculo automático DFMEA–PFMEA–Plano de Controle permanecem oportunidades para outro ciclo de especificação.
