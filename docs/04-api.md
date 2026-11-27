# API e contrato de intercâmbio

Todas as rotas abaixo usam o prefixo /api/v1. O modo web autentica pelo serviço HTTP Basic dentro da conexão TLS do proxy. Corpos de escrita usam application/json. Requisições de navegador de outra origem são recusadas.

| Método e rota | Entrada | Saída |
|---|---|---|
| GET /session | Credenciais | Nome e papel |
| GET /projects?offset=0 | Deslocamento inteiro, lote de 40 | Resumos do portfólio |
| POST /projects | Objeto meta com name, customer, part, drawing, lead | Projeto novo, identificador gerado no servidor |
| GET /projects/{id} | Identificador | Documento JSON exportável (1 ou 2) |
| POST /projects/{id}/events | revision, event; actor apenas para modo local declaratório | Documento após commit |
| POST /import | Documento JSON completo (1 ou 2) | Novo projeto restaurado, histórico preservado |

```json
{
  "revision": 0,
  "event": {
    "kind": "activity", "code": "1.1", "status": "concluída",
    "owner": "Engenharia", "due": "2026-12-04",
    "values": ["Posicionar sensor", "Reunião de projeto", "Posição conforme desenho C"],
    "ref": "VOC-01 Rev. A", "note": "Requisito revisado com a equipe."
  }
}
```

O documento raiz contém schema (1 ou 2), id (32 dígitos hexadecimais minúsculos), meta, created e events. A revisão esperada equivale ao número de eventos. O histórico original admite activity, gate e drawing. Gate requer gate (0 a 5), decision (aprovado ou retido), note e ref. Drawing requer a nova drawing, note e ref. Os valores de formulário seguem a ordem da matriz do catálogo e são strings UTF-8, inclusive decimais. Cada evento gravado contém actor e at. O arquivo compacto tem limite de 2 milhões de caracteres.

Resultados HTTP: 200 leitura ou alteração confirmada, 201 criação, 400 validação, 401 identificação, 403 permissão, 404 inexistente, 409 revisão obsoleta ou ID duplicado, 413 tamanho e 415 tipo de conteúdo. Após perda de resposta, consulte a revisão antes de tentar novamente. Uma repetição com a revisão antiga retorna conflito e preserva a gravação confirmada.

## Intercâmbio 2

A primeira gravação de um dos eventos abaixo muda o campo schema para 2. O leitor da versão 1.3 restaura os dois formatos por reprodução na ordem dos registros. Versões anteriores requerem um arquivo de esquema 1. A alteração dispensa migração das tabelas SQL.

| kind | Campos além de actor e at | Regra |
|---|---|---|
| trace | operation, characteristic, failure, control, failureLine, controlLine | Os quatro números identificam registros de atividade a partir de 1 no mesmo histórico. As duas strings identificam as linhas documentais. A operação deve coincidir nas quatro fichas vigentes. |
| dependency | before, after, enabled | Os dois códigos identificam atividades. O booleano inclui ou remove a dependência e conserva o histórico. |
| baseline | ref | Referência da aprovação. O conjunto de datas é reconstruído até esse evento. No servidor compartilhado, exige perfil de aprovação. |

Uma revisão de desenho inicia um novo conjunto de vínculos, dependências e planejamento. As decisões anteriores continuam consultáveis no Histórico.
