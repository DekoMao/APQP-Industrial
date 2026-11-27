# Cronograma por peça

A imagem de referência associa projeto, responsável, fase, calendário e abertura da atividade. A página pública do QualityManager descreve painéis por fase, formulários e ferramentas de qualidade integradas. As imagens adicionais ilustram indicadores de peças, edição de PFMEA e acompanhamento de fluxos. A interação dentro do produto do fornecedor depende de acesso à demonstração.

## Decisões

| Pergunta de engenharia | Comportamento entregue |
|---|---|
| Quem responde pela peça e por sua liberação? | O cabeçalho mostra líder, peça, desenho, cliente e o último gate vigente aprovado com autor e data. |
| Quando a atividade foi planejada? | A ficha registra início opcional e prazo. O Gantt alinha as cinco fases à mesma escala UTC. A tabela apresenta datas completas e o cartão reúne a informação no celular. |
| Como encontrar e atualizar uma entrega? | Buscar código, nome ou responsável, filtrar fase e situação, alternar de vista e abrir a ficha. Salvar retorna ao cronograma filtrado. |
| O que significam os indicadores? | O contador por fase informa encerradas sobre o total da fase e inclui atividades justificadas como não aplicáveis. O atraso é avaliado sobre atividades em andamento com prazo anterior ao dia UTC. |
| Como funcionam os dados anteriores? | O importador aceita registros antigos. Atividades com apenas prazo viram marcos. As sem prazo continuam listadas. Importar uma exportação nova na versão 1.1 pode descartar a data inicial opcional. |

## Evidências e reprodução

[Produto de referência](https://qualitymanager.com.br/apqp/#apqp) · [Scrapling](https://github.com/D4Vinci/Scrapling) · [REA](https://github.com/morluto/rea/blob/main/docs/readme/README_pt-BR.md)

A consulta direta pelo executor remoto recebeu HTTP 403. A amostra em `docs/benchmark/qualitymanager-titulos.json` contém títulos obtidos da representação pública consultada em 27/11/2026. O script reconstrói os elementos de texto com a linha de origem e seleciona os marcadores com Scrapling. O hash identifica essa amostra. A execução sem `--amostra` consulta o HTML original em ambientes com acesso.

O fluxo de benchmarking no GitHub Actions gera os resultados JSON de Scrapling e do REA sobre o JavaScript próprio, além de executar um ensaio de interação. Os elementos visuais da referência, como as barras e a alternância de vistas, foram identificados nas imagens fornecidas. Não houve extração de dados de clientes do fornecedor.

## Limites do cronograma

A duração representa o intervalo entre datas planejadas. Dependências entre atividades, linha de base, caminho crítico e vínculos entre linhas de PFMEA e Plano de Controle permanecem fora desta entrega. Formulários e aprovações usam o domínio e o controle de acesso já existentes.

[Marcadores extraídos com Scrapling](benchmark/qualitymanager-coleta.json) · [Primeira execução concluída do benchmark e do teste de interface](https://github.com/DekoMao/APQP-Industrial/actions/runs/46049037981)
