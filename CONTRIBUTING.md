# Como contribuir

1. Abra uma issue com atividade, revisão do catálogo, comportamento esperado e exemplo fictício.
2. Faça a alteração em uma branch. Uma mudança de regra começa com o critério de aceite no SDD.
3. Execute `npm test` e `npm run build`. Alterações SQL passam pelo contrato de persistência nos dois bancos. Use uma base descartável para testes de integração.
4. No pull request, explique como o dado antigo volta a abrir e como testar uma atualização interrompida.

Use código e exemplos autorais. Remova dados de clientes, desenhos, logins e evidências industriais de capturas e fixtures. Modificações de formato devem incluir leitor de versões anteriores e teste de migração. Preserve a distinção entre uma regra interna da aplicação e uma exigência documental de cliente.
