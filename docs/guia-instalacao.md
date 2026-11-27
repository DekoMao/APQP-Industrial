# Instalação, atualização e mudança de servidor

## 1. Uso local com SQLite

Requisito do servidor: Node.js 22.13 ou superior com node:sqlite e npm. O navegador do posto de trabalho pode estar em outra máquina na implantação de rede. No Windows, abra o PowerShell dentro da pasta do código. Em Linux ou macOS, use o terminal.

```sh
npm test
npm start
```

Abra http://127.0.0.1:8080. A primeira tela mostra um programa simulado. **Usar este exemplo** cria uma cópia persistente. **Novo projeto** inicia uma peça real com todas as atividades pendentes. Os dados locais ficam em data/apqp.sqlite. Ctrl+C encerra o processo.

Para mudar o arquivo ou a porta, copie .env.example para .env, edite os valores e execute:

```sh
node --env-file=.env server/http.js
```

## 2. Uso sem Node em tempo de execução

A pasta src é um site estático completo. Sirva-a com qualquer servidor HTTP local, por exemplo:

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory src
```

Para um provedor de site estático, execute `npm run build` e publique o conteúdo de dist. O endereço pode estar em uma subpasta. Neste modo, os dados são individuais por navegador e origem. Limpar dados do site remove a cópia local. Exporte os projetos antes de limpar o navegador ou mudar o domínio. Um servidor local atende sem internet. A edição offline após fechar um site remoto depende de manter um servidor local ou uma cópia instalada. A versão remota não instala service worker.

## 3. Uso web compartilhado

Execute o mesmo back-end com Node em um serviço de sistema ou contêiner próprio. Coloque um proxy reverso com TLS na frente da aplicação, encaminhando o cabeçalho Host original. Configure HOST (por exemplo 0.0.0.0 na rede privada do proxy), PORT, APQP_ORIGIN (origem pública HTTPS completa, sem barra final) e APQP_USERS. Restrinja o acesso direto à porta interna ao proxy.

APQP_USERS é um objeto JSON que mapeia cada nome para os campos role e password. Os papéis são leitura, engenharia e aprovação. Forneça senhas individuais de pelo menos 12 caracteres pelo gerenciador de segredos ou pelo ambiente do processo. O back-end usa autenticação HTTP Basic sob TLS. Atribui automaticamente o nome autenticado a novos eventos. Em execução local sem usuários, o autor é declarado pelo operador. Somente aprovação registra decisões de gate e restaura históricos.

Para uma instância, SQLite precisa de um volume persistente local. Para várias instâncias, provisione PostgreSQL, configure o mesmo DATABASE_URL e as mesmas credenciais de usuários em cada instância. Instale o adaptador opcional:

```sh
npm install --no-save --ignore-scripts pg@8.16.3
npm start
```

A aplicação cria o esquema v1 com permissão de criação de tabelas no primeiro início. Configure a proteção de transporte do PostgreSQL e backups conforme a instalação. A variável PG_POOL_SIZE controla o pool por processo (padrão 8). Dimensione o total dos pools pela capacidade do banco.

## 4. Backup, migração e recuperação

1. Em **Portabilidade**, exporte cada projeto em JSON. Guarde junto a versão do software e cópias dos documentos externos referenciados.
2. Inicie a aplicação no destino vazio, em modo navegador ou SQL. Importe cada arquivo. O importador valida a sequência inteira antes de gravar e recusa IDs duplicados.
3. Compare identificação da peça, quantidade de registros, datas, evidências, situação e pareceres de gate. Reabra o aplicativo e confirme a persistência.
4. Para um backup físico SQLite, pare todos os processos que usam o banco antes de copiar o diretório data inteiro. Para PostgreSQL, utilize a estratégia de backup e restauração do servidor.
5. Antes de atualizar uma instalação em uso, ensaie exportação e restauração em uma instância separada. Preserve a versão anterior até conferir os registros.

## 5. Compatibilidade e diagnóstico

No servidor, a rota /lite exibe portfólio, atividades, referências e gates em HTML, inclusive sem JavaScript. A interface completa funciona com scripts clássicos e APIs ES2015. A conformidade de navegadores antigos específicos depende de teste no equipamento de destino.

Um conflito de revisão indica alteração por outra sessão. Copie qualquer rascunho importante, reabra a atividade pela lista e reconcilie a mudança. Para validar PostgreSQL em um banco exclusivo de testes, configure TEST_DATABASE_URL e execute npm test. O teste de integração cria registros de demonstração.
