/* Catálogo v1. A ordem dos campos integra o contrato de portabilidade. */
var CatalogoAPQP = {
  "version": 1,
  "phases": [
    "Definição do programa",
    "Projeto do produto",
    "Projeto do processo",
    "Validação",
    "Pós-lançamento"
  ],
  "gates": [
    "Conceito do programa",
    "Aprovação do programa",
    "Viabilidade do projeto",
    "Viabilidade do processo",
    "Prontidão para o lançamento",
    "Retroalimentação e ação corretiva"
  ],
  "tasks": [
    {
      "code": "1.1",
      "title": "Voz do Cliente",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Necessidade relatada",
          "type": "text"
        },
        {
          "label": "Origem e contexto",
          "type": "text"
        },
        {
          "label": "Requisito mensurável",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.2",
      "title": "Plano de Negócio e Estratégia de Marketing",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Segmento e demanda",
          "type": "text"
        },
        {
          "label": "Volume previsto",
          "type": "text"
        },
        {
          "label": "Premissa comercial",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.3",
      "title": "Dados de Benchmarking do Produto e Processo",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Referência comparada",
          "type": "text"
        },
        {
          "label": "Indicador comparável",
          "type": "text"
        },
        {
          "label": "Desempenho atual",
          "type": "number"
        },
        {
          "label": "Desempenho de referência",
          "type": "number"
        }
      ]
    },
    {
      "code": "1.4",
      "title": "Premissas do Produto - Processo",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Hipótese de projeto",
          "type": "text"
        },
        {
          "label": "Impacto se incorreta",
          "type": "text"
        },
        {
          "label": "Método de confirmação",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.5",
      "title": "Estudos de Confiabilidade do Produto",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Perfil de uso",
          "type": "text"
        },
        {
          "label": "Modo de degradação",
          "type": "text"
        },
        {
          "label": "Plano de ensaio",
          "type": "text"
        },
        {
          "label": "Critério de confiabilidade",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.6",
      "title": "Dados de Entrada do Cliente",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Documento do cliente",
          "type": "text"
        },
        {
          "label": "Revisão recebida",
          "type": "text"
        },
        {
          "label": "Requisito aplicável",
          "type": "text"
        },
        {
          "label": "Tratamento",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.7",
      "title": "Objetivos do Projeto",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Objetivo de engenharia",
          "type": "text"
        },
        {
          "label": "Indicador e unidade",
          "type": "text"
        },
        {
          "label": "Meta",
          "type": "text"
        },
        {
          "label": "Critério de verificação",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.8",
      "title": "Metas de Confiabilidade e Qualidade",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Indicador de qualidade",
          "type": "text"
        },
        {
          "label": "Unidade",
          "type": "text"
        },
        {
          "label": "Linha de base",
          "type": "number"
        },
        {
          "label": "Meta",
          "type": "number"
        }
      ]
    },
    {
      "code": "1.9",
      "title": "Lista Preliminar de Materiais",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Código do componente",
          "type": "text"
        },
        {
          "label": "Descrição do componente",
          "type": "text"
        },
        {
          "label": "Quantidade por conjunto",
          "type": "positive"
        },
        {
          "label": "Origem prevista",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.10",
      "title": "Fluxograma prelimiar do processo",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Número da operação",
          "type": "text"
        },
        {
          "label": "Entrada",
          "type": "text"
        },
        {
          "label": "Operação preliminar",
          "type": "text"
        },
        {
          "label": "Saída",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.11",
      "title": "Identificação preliminar das características especiais de produto e processo",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Característica preliminar",
          "type": "text"
        },
        {
          "label": "Justificativa da seleção",
          "type": "text"
        },
        {
          "label": "Função afetada",
          "type": "text"
        },
        {
          "label": "Classificação proposta",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.12",
      "title": "Plano de Garantia do produto",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Risco para o cliente",
          "type": "text"
        },
        {
          "label": "Medida de garantia",
          "type": "text"
        },
        {
          "label": "Teste previsto",
          "type": "text"
        },
        {
          "label": "Critério de aceite",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.13",
      "title": "Planejamento da Capacidade",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Recurso ou linha",
          "type": "text"
        },
        {
          "label": "Unidades requeridas por turno",
          "type": "positive"
        },
        {
          "label": "Unidades disponíveis por turno",
          "type": "positive"
        }
      ]
    },
    {
      "code": "1.14",
      "title": "Suporte da Liderança",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Recurso solicitado",
          "type": "text"
        },
        {
          "label": "Decisão da liderança",
          "type": "text"
        },
        {
          "label": "Compromisso assumido",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.15",
      "title": "Implementação da Gestão de Mudanças",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Mudança proposta",
          "type": "text"
        },
        {
          "label": "Motivo",
          "type": "text"
        },
        {
          "label": "Documentos impactados",
          "type": "text"
        },
        {
          "label": "Autorização e vigência",
          "type": "text"
        }
      ]
    },
    {
      "code": "1.16",
      "title": "Métricas do Programa APQP",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Indicador do programa",
          "type": "text"
        },
        {
          "label": "Unidade",
          "type": "text"
        },
        {
          "label": "Valor atual",
          "type": "number"
        },
        {
          "label": "Meta",
          "type": "number"
        }
      ]
    },
    {
      "code": "1.17",
      "title": "Plano de Mitigação da Avaliação do Risco",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Evento de risco",
          "type": "text"
        },
        {
          "label": "Consequência",
          "type": "text"
        },
        {
          "label": "Medida de mitigação",
          "type": "text"
        },
        {
          "label": "Critério de eficácia",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.1",
      "title": "DFMEA",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Função do produto",
          "type": "text"
        },
        {
          "label": "Modo e efeito da falha",
          "type": "text"
        },
        {
          "label": "Causa",
          "type": "text"
        },
        {
          "label": "Controles e prioridade de ação",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.2",
      "title": "Projeto de Manufaturabilidade, Montagem e Serviço",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Operação de montagem ou serviço",
          "type": "text"
        },
        {
          "label": "Restrição identificada",
          "type": "text"
        },
        {
          "label": "Alternativa avaliada",
          "type": "text"
        },
        {
          "label": "Decisão técnica",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.3",
      "title": "Verificação do Projeto",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Requisito de projeto",
          "type": "text"
        },
        {
          "label": "Método de verificação",
          "type": "text"
        },
        {
          "label": "Critério de aceite",
          "type": "text"
        },
        {
          "label": "Resultado obtido",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.4",
      "title": "Análise Critica do Projeto",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Escopo da revisão",
          "type": "text"
        },
        {
          "label": "Participantes",
          "type": "text"
        },
        {
          "label": "Decisão de engenharia",
          "type": "text"
        },
        {
          "label": "Ações pendentes",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.5",
      "title": "Construção de Protótipo - Plano de Controle",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Operação do protótipo",
          "type": "text"
        },
        {
          "label": "Característica e tolerância",
          "type": "text"
        },
        {
          "label": "Método e amostragem",
          "type": "text"
        },
        {
          "label": "Plano de reação",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.6",
      "title": "Desenhos de Engenharia",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Número do desenho",
          "type": "text"
        },
        {
          "label": "Revisão do desenho",
          "type": "text"
        },
        {
          "label": "Característica afetada",
          "type": "text"
        },
        {
          "label": "Aprovação técnica",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.7",
      "title": "Especificações de Engenharia",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Código da especificação",
          "type": "text"
        },
        {
          "label": "Parâmetro e unidade",
          "type": "text"
        },
        {
          "label": "Limite aplicável",
          "type": "text"
        },
        {
          "label": "Método de verificação",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.8",
      "title": "Especificações de Material",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Material e classe",
          "type": "text"
        },
        {
          "label": "Propriedade requerida",
          "type": "text"
        },
        {
          "label": "Critério de ensaio",
          "type": "text"
        },
        {
          "label": "Certificado aplicável",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.9",
      "title": "Mudanças nos desenhos e nas especificações",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Documento e revisão anterior",
          "type": "text"
        },
        {
          "label": "Nova revisão",
          "type": "text"
        },
        {
          "label": "Descrição da alteração",
          "type": "text"
        },
        {
          "label": "Impacto e vigência",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.10",
      "title": "Requisitos para novos equipamentos, ferramentais e instalações",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Equipamento ou ferramental",
          "type": "text"
        },
        {
          "label": "Capacidade requerida",
          "type": "text"
        },
        {
          "label": "Critério de qualificação",
          "type": "text"
        },
        {
          "label": "Resultado",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.11",
      "title": "Características especiais do produto e do processo",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Identificador da característica",
          "type": "text"
        },
        {
          "label": "Classe e justificativa",
          "type": "text"
        },
        {
          "label": "Tolerância",
          "type": "text"
        },
        {
          "label": "Operação vinculada",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.12",
      "title": "Requisitos para dispositivos de medição - equipamentos de testes",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Característica medida",
          "type": "text"
        },
        {
          "label": "Faixa e resolução",
          "type": "text"
        },
        {
          "label": "Método de medição",
          "type": "text"
        },
        {
          "label": "Requisito de qualificação",
          "type": "text"
        }
      ]
    },
    {
      "code": "2.13",
      "title": "Compromisso da equipe com a viabilidade e suporte da liderança",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Requisito analisado",
          "type": "text"
        },
        {
          "label": "Condição de viabilidade",
          "type": "text"
        },
        {
          "label": "Parecer da equipe",
          "type": "text"
        },
        {
          "label": "Ressalvas ou ações",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.1",
      "title": "Padrões e Especificações de Embalagem",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Produto e embalagem",
          "type": "text"
        },
        {
          "label": "Condição de transporte",
          "type": "text"
        },
        {
          "label": "Critério de proteção",
          "type": "text"
        },
        {
          "label": "Método de verificação",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.2",
      "title": "Análise do sistema da qualidade do produto e processo",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Processo avaliado",
          "type": "text"
        },
        {
          "label": "Requisito de qualidade",
          "type": "text"
        },
        {
          "label": "Lacuna identificada",
          "type": "text"
        },
        {
          "label": "Ação definida",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.3",
      "title": "Fluxograma de Processo",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Número da operação",
          "type": "text"
        },
        {
          "label": "Processo e recurso",
          "type": "text"
        },
        {
          "label": "Entrada",
          "type": "text"
        },
        {
          "label": "Saída e próxima operação",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.4",
      "title": "Lay-out das instalações",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Estação de trabalho",
          "type": "text"
        },
        {
          "label": "Fluxo de material",
          "type": "text"
        },
        {
          "label": "Restrição de layout",
          "type": "text"
        },
        {
          "label": "Revisão da planta",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.5",
      "title": "PFMEA",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Operação vinculada",
          "type": "text"
        },
        {
          "label": "Modo e efeito da falha",
          "type": "text"
        },
        {
          "label": "Causa do processo",
          "type": "text"
        },
        {
          "label": "Controle e ação",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.6",
      "title": "Plano de Controle - Pré Lançamento",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Operação de pré-lançamento",
          "type": "text"
        },
        {
          "label": "Característica e limite",
          "type": "text"
        },
        {
          "label": "Controle reforçado",
          "type": "text"
        },
        {
          "label": "Reação e responsável",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.7",
      "title": "Instruções de Processo",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Operação e posto",
          "type": "text"
        },
        {
          "label": "Sequência de execução",
          "type": "text"
        },
        {
          "label": "Parâmetro crítico",
          "type": "text"
        },
        {
          "label": "Reação ao desvio",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.8",
      "title": "Plano para Análise do Sistema de Medição",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Instrumento e característica",
          "type": "text"
        },
        {
          "label": "Tipo de estudo MSA",
          "type": "text"
        },
        {
          "label": "Plano de coleta",
          "type": "text"
        },
        {
          "label": "Critério de avaliação",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.9",
      "title": "Plano para estudo preliminar da capabilidade do processo",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Característica do processo",
          "type": "text"
        },
        {
          "label": "Especificação",
          "type": "text"
        },
        {
          "label": "Plano de subgrupos",
          "type": "text"
        },
        {
          "label": "Índice e critério acordados",
          "type": "text"
        }
      ]
    },
    {
      "code": "3.10",
      "title": "Suporte da Liderança",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Necessidade do processo",
          "type": "text"
        },
        {
          "label": "Recurso ou decisão",
          "type": "text"
        },
        {
          "label": "Patrocinador",
          "type": "text"
        },
        {
          "label": "Compromisso firmado",
          "type": "text"
        }
      ]
    },
    {
      "code": "4.1",
      "title": "Corrida Significativa de Produção",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Lote e turno",
          "type": "text"
        },
        {
          "label": "Peças produzidas",
          "type": "positive"
        },
        {
          "label": "Peças conformes",
          "type": "nonnegative"
        },
        {
          "label": "Duração em minutos",
          "type": "positive"
        }
      ]
    },
    {
      "code": "4.2",
      "title": "Análises do sistema de medição",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Sistema de medição",
          "type": "text"
        },
        {
          "label": "Método MSA",
          "type": "text"
        },
        {
          "label": "Resultado do estudo",
          "type": "text"
        },
        {
          "label": "Critério e parecer",
          "type": "text"
        }
      ]
    },
    {
      "code": "4.3",
      "title": "Estudo preliminar da capacidade do processo",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Característica e unidade",
          "type": "text"
        },
        {
          "label": "Limite inferior",
          "type": "number"
        },
        {
          "label": "Limite superior",
          "type": "number"
        },
        {
          "label": "Medições da corrida",
          "type": "series"
        }
      ]
    },
    {
      "code": "4.4",
      "title": "Aprovação de peça de produção",
      "sourceModels": 1,
      "fields": [
        {
          "label": "Peça e revisão submetidas",
          "type": "text"
        },
        {
          "label": "Nível de submissão",
          "type": "text"
        },
        {
          "label": "Situação do PSW",
          "type": "text"
        },
        {
          "label": "Referência do cliente",
          "type": "text"
        }
      ]
    },
    {
      "code": "4.5",
      "title": "Testes de validação de produção",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Teste de validação",
          "type": "text"
        },
        {
          "label": "Condição do ensaio",
          "type": "text"
        },
        {
          "label": "Resultado observado",
          "type": "text"
        },
        {
          "label": "Critério de aprovação",
          "type": "text"
        }
      ]
    },
    {
      "code": "4.6",
      "title": "Avaliação da embalagem",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Configuração da embalagem",
          "type": "text"
        },
        {
          "label": "Condição do teste",
          "type": "text"
        },
        {
          "label": "Defeito ou dano observado",
          "type": "text"
        },
        {
          "label": "Parecer",
          "type": "text"
        }
      ]
    },
    {
      "code": "4.7",
      "title": "Plano de controle de produção",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Operação de produção",
          "type": "text"
        },
        {
          "label": "Característica e método",
          "type": "text"
        },
        {
          "label": "Frequência e tamanho da amostra",
          "type": "text"
        },
        {
          "label": "Reação e dono",
          "type": "text"
        }
      ]
    },
    {
      "code": "4.8",
      "title": "Aprovação do planejamento da qualidade e suporte da liderança",
      "sourceModels": 2,
      "fields": [
        {
          "label": "Escopo de aprovação",
          "type": "text"
        },
        {
          "label": "Evidências de prontidão",
          "type": "text"
        },
        {
          "label": "Parecer da liderança",
          "type": "text"
        },
        {
          "label": "Pendências",
          "type": "text"
        }
      ]
    },
    {
      "code": "5.1",
      "title": "Variação reduzida",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Característica e unidade",
          "type": "text"
        },
        {
          "label": "Dispersão anterior",
          "type": "positive"
        },
        {
          "label": "Dispersão posterior",
          "type": "nonnegative"
        }
      ]
    },
    {
      "code": "5.2",
      "title": "Melhoria da satisfação do cliente",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Canal de retorno",
          "type": "text"
        },
        {
          "label": "Respostas recebidas",
          "type": "positive"
        },
        {
          "label": "Respostas favoráveis",
          "type": "nonnegative"
        },
        {
          "label": "Ação decorrente",
          "type": "text"
        }
      ]
    },
    {
      "code": "5.3",
      "title": "Melhoria da entrega e assistência técnica",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Período ou cliente",
          "type": "text"
        },
        {
          "label": "Entregas previstas",
          "type": "positive"
        },
        {
          "label": "Entregas no prazo",
          "type": "nonnegative"
        },
        {
          "label": "Ação de assistência",
          "type": "text"
        }
      ]
    },
    {
      "code": "5.4",
      "title": "Uso Efetivo das Lições Aprendidas - Melhores Práticas",
      "sourceModels": 0,
      "fields": [
        {
          "label": "Ocorrência e causa",
          "type": "text"
        },
        {
          "label": "Lição validada",
          "type": "text"
        },
        {
          "label": "Documento ou família de destino",
          "type": "text"
        },
        {
          "label": "Verificação da reaplicação",
          "type": "text"
        }
      ]
    }
  ]
};
if (typeof module !== "undefined") module.exports = CatalogoAPQP;
