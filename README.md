# PTBlocker

Extensão para Chrome que remove da interface do YouTube vídeos e publicações associados aos canais [@ptbrasil](https://www.youtube.com/@ptbrasil) e [@NelsonDoNascimentoOficial](https://www.youtube.com/@NelsonDoNascimentoOficial), inclusive quando o conteúdo é carregado dinamicamente. Também remove prateleiras identificadas como pertencentes ao Partido dos Trabalhadores e oculta a página ao visitar diretamente um dos canais configurados.

Para adicionar ou remover canais, edite o mapa `BLOCKED_CHANNELS` em `content.js`, usando o handle em letras minúsculas e, opcionalmente, nomes que possam aparecer nos títulos de prateleiras.

## Build e instalação

Execute `./build.sh` na pasta do projeto. O script gera a extensão em `build/`, converte `assets/icon.svg` para os PNGs de ícone aceitos pelo Chrome e cria `build/PTBlocker.zip`.

Para testar localmente:

1. Abra `chrome://extensions` no Chrome.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação**.
4. Selecione a pasta `build/` (não o ZIP).

O ZIP é um pacote para distribuição ou envio à Chrome Web Store; para instalação local pelo modo de desenvolvedor, use a pasta descompactada. A geração dos ícones requer ImageMagick (`magick`), e a criação do ZIP requer Python 3.

O bloqueio remove os elementos da página no seu navegador; não apaga vídeos nem publicações do YouTube. Alguns cards de Shorts não mostram o canal no HTML. Eles são bloqueados quando pertencem a uma prateleira identificável ou quando a página aberta é do canal; sem uma dessas referências, a extensão não consegue determinar a autoria do card apenas pelo trecho de HTML.
