# PTBlocker

O algoritmo do YouTube continua recomendando vídeos e publicações do PT, mesmo depois de você tentar bloquear esses canais? Com o PTBlocker, você remove esse conteúdo da sua página e decide o que quer ver. Configure os canais que deseja bloquear; o controle do seu feed é seu.

Extensão para Chrome que remove da interface do YouTube vídeos e publicações associados aos handles configurados em `content.js`, inclusive no YouTube mobile (`m.youtube.com`) e quando o conteúdo é carregado dinamicamente. Também reconhece alguns títulos específicos de prateleiras e oculta o conteúdo ao visitar diretamente a página de um canal configurado.

O bloqueio de cards é baseado no link exato do canal, não em palavras do título do vídeo. Prateleiras são removidas somente quando o cabeçalho corresponde a um nome completo explicitamente listado em `BLOCKED_SHELF_NAMES`. Abreviações genéricas como `ICL`, `PT`, `247`, `MST`, `CUT` e `TVT` não são usadas para identificar conteúdo por texto, para evitar falsos positivos.

Para adicionar ou remover canais, edite o conjunto `BLOCKED_CHANNELS` em `content.js`, usando os handles do YouTube em letras minúsculas. Se necessário, adicione em `BLOCKED_SHELF_NAMES` somente nomes completos e específicos que apareçam nos cabeçalhos das prateleiras.

Também é possível gerenciar canais sem editar arquivos: abra a página do canal no YouTube, clique com o botão direito no ícone do PTBlocker e escolha **Adicionar canal atual ao PTBlocker** ou **Remover canal atual da lista de bloqueio**. Clicar normalmente no ícone não altera o bloqueio. As alterações ficam salvas localmente; ao remover um bloqueio, a página é recarregada para restaurar o conteúdo. O nome do canal é salvo quando disponível para ajudar a reconhecer prateleiras.

## Build e instalação

Execute `./build.sh` na pasta do projeto. O script gera a extensão em `build/`, converte `assets/icon.svg` para os PNGs de ícone aceitos pelo Chrome e cria `build/PTBlocker.zip`.

Para testar localmente:

1. Abra `chrome://extensions` no Chrome.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação**.
4. Selecione a pasta `build/` (não o ZIP).

O ZIP é um pacote para distribuição ou envio à Chrome Web Store; para instalação local pelo modo de desenvolvedor, use a pasta descompactada. A geração dos ícones requer ImageMagick (`magick`), e a criação do ZIP requer Python 3.

Os handles `@iclnoticias` e `@institutoconhecimentoliberta` foram adicionados para cobrir os canais ICL Notícias e Instituto Conhecimento Liberta. O handle curto `@icl` foi removido: ele redireciona para o Instituto Católico de Liderança e poderia ocultar um canal não relacionado. O bloqueio remove elementos somente da página no seu navegador; não apaga vídeos nem publicações do YouTube. Alguns cards de Shorts não expõem o canal autor no HTML e, sem link ou cabeçalho identificável, não é possível determinar sua autoria com segurança.
