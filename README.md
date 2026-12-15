# etiquetas-serra

App de etiquetas para a seccionadora: abre uma lista de corte (CSV ou Excel), desenha o plano de corte por placas e imprime a etiqueta de cada peça ao tocar nela no plano. É uma PWA de ficheiro único (`index.html`, `sw.js`, `manifest.webmanifest` e ícones), sem build nem dependências instaladas.

## Como usar

1. **Abrir a lista** — botão **Abrir lista** e escolher o ficheiro (`.csv`, `.txt`, `.tsv`, `.xlsx` ou `.xls`). No Android, com a app instalada, também dá para partilhar a lista de outra app (WhatsApp, email) diretamente para as Etiquetas. Se a app estiver aberta pelo servidor do PC da oficina, o botão **Listas do PC** mostra os ficheiros da pasta de listas desse PC.
2. **Confirmar as colunas** — a app tenta reconhecer as colunas pelo nome. Se não encontrar pelo menos **Comprimento** e **Largura**, abre o diálogo **Colunas** para indicar que coluna do ficheiro corresponde a cada campo. O mapeamento fica guardado para as listas seguintes.
3. **Ver o plano** — as peças são agrupadas por material e espessura e distribuídas por placas com um otimizador de guilhotina por faixas. Peças com veio não são rodadas. Peças maiores que a placa ficam de fora e a app avisa. Dá para alternar entre **Plano** e **Lista** e navegar entre placas com as setas (ou ←/→ no teclado).
4. **Imprimir** — com **Imprimir ao tocar** ligado, tocar numa peça por etiquetar imprime a etiqueta e marca a peça a verde. Tocar numa peça já etiquetada só a seleciona; para reimprimir, usar **Reimprimir esta peça**. O botão **Desmarcar** retira a marcação da peça selecionada. A barra inferior mostra o progresso total.
5. **Cliente/projeto** — o campo no topo entra na etiqueta, a menos que a lista tenha uma coluna de cliente/obra, que tem prioridade.

A etiqueta mostra cliente/projeto, placa e número da peça (ex.: 2/4), referência, designação e módulo, material e espessura, orlas, dimensões em grande, observações, código de barras CODE128 com a referência (opcional) e um desenho da peça com os lados orlados a traço grosso e o veio a tracejado.

## Formato da lista

A primeira linha é o cabeçalho. Só **Comprimento** e **Largura** (em mm) são obrigatórios; as restantes colunas são opcionais e reconhecidas pelo nome (aceita variantes em português e inglês):

| Campo | Exemplos de cabeçalho |
| --- | --- |
| Referência da peça | `Ref. peça`, `Referência`, `Código` |
| Módulo | `Módulo`, `Móvel`, `Conjunto` |
| Designação | `Designação`, `Descrição`, `Nome` |
| Material / Espessura | `Material`, `Espessura` |
| Comprimento / Largura | `Comprimento`, `Largura` |
| Quantidade | `Qtd`, `Quantidade` |
| Veio | `Veio` (`S`/`Sim` = não rodar a peça) |
| Orlas | `Orla C1`, `Orla C2`, `Orla L1`, `Orla L2` |
| Observações | `Obs.`, `Notas`, `CNC` |
| Cliente / obra | `Cliente`, `Obra`, `Projeto` |

Nos CSV, o separador (`;`, tabulação ou `,`) é detetado automaticamente e os números podem usar vírgula decimal. Ficheiros Excel são lidos na primeira folha. Sem lista aberta, a app mostra um exemplo inventado (cozinha + roupeiro) para experimentar.

## Definições

No botão **Definições**:

- **Como imprimir** — ver modos abaixo.
- **Etiqueta** — largura e altura em mm (por omissão 100 × 50) e resolução da Zebra (203 ou 300 dpi). Confirmar que estes valores correspondem ao rolo e à impressora reais, e imprimir uma **Etiqueta de teste** depois de qualquer mudança.
- **Código de barras** — ligar/desligar o CODE128 com a referência.
- **Placas e corte** — tamanho da placa (por omissão 2850 × 2100 mm), refilo por lado (10 mm) e espessura do disco (4,4 mm). Mudar estes valores volta a otimizar o plano, sem perder as marcações.
- **Apagar marcações** — limpa as peças marcadas como etiquetadas na lista atual.

## Modos de impressão

- **Zebra por USB** — cabo ligado ao tablet/PC, via WebUSB. Precisa de Chrome (Android ou PC) e de a app estar aberta por `https://` (contexto seguro). Botão **Ligar Zebra** para emparelhar.
- **PC da oficina (servidor)** — a app é aberta pelo endereço do servidor no PC e envia o ZPL para esse servidor imprimir na Zebra ligada ao PC. Este servidor não faz parte deste repositório; a app espera os endpoints `/ping`, `/print`, `/printers`, `/listas` e `/config` na mesma origem. Se esse endereço for `http://` na rede local, não há instalação como app, funcionamento offline nem USB (ver abaixo).
- **Zebra na rede** — envia ZPL para o IP da impressora (campo nas Definições). Como o envio é feito sem confirmação da impressora, a app marca a peça como etiquetada sem saber se a etiqueta saiu. Nota: numa página `https://`, o browser bloqueia o pedido a um IP `http://`, por isso este modo só funciona com a app aberta por `http://`.
- **Pelo sistema** — usa o diálogo de impressão do sistema (Zebra Print Service, AirPrint ou driver), com o tamanho de página definido para o tamanho da etiqueta. A peça fica marcada mesmo que o diálogo seja cancelado.
- **Só descarregar .zpl** — guarda um ficheiro `.zpl` com a etiqueta, para enviar depois por outra via.

Nos modos USB e PC, uma falha de envio é detetada e a peça **não** fica marcada. Nos modos rede, sistema e .zpl, a marcação é feita sem prova de que a etiqueta saiu — confirmar visualmente.

## Instalar como app e uso offline

A instalação e o funcionamento offline exigem que a app seja servida por `https://`:

- **Android (Chrome)** — botão **Instalar app** no topo, quando aparece. Depois de instalada, a app também passa a receber listas partilhadas de outras apps.
- **iPad/iPhone (Safari)** — Partilhar → **Adicionar ao ecrã principal**. O botão de instalação e a partilha de listas para a app não existem no iOS.
- **Offline** — depois de abrir a app com internet, ela fica em cache e abre sem rede. Atenção: as bibliotecas de código de barras (JsBarcode), de Excel (SheetJS) e as fontes vêm de CDN e só entram em cache depois de serem carregadas com a app já controlada pelo service worker, ou seja, convém abrir a app uma segunda vez com internet antes de depender dela offline. Sem essas bibliotecas, a app abre na mesma, mas sem código de barras na pré-visualização/impressão pelo sistema e sem leitura de Excel (CSV continua a funcionar).

## O que fica guardado

Tudo fica no browser do dispositivo (localStorage), nada é enviado para fora:

- Definições, mapeamento de colunas e a opção **Imprimir ao tocar**.
- As marcações de peças etiquetadas, **por nome de ficheiro** da lista. Reabrir uma lista com o mesmo nome recupera as marcações — mas uma lista nova com o mesmo nome de uma antiga herda as marcações dela. Se as listas tiverem sempre o mesmo nome (ex.: `lista.csv`), apagar as marcações nas Definições ao começar uma lista nova.

A lista aberta em si **não** é guardada: ao fechar e reabrir a app, volta o exemplo e é preciso abrir a lista outra vez (as marcações são recuperadas pelo nome do ficheiro).

## Desenvolvimento

Não há build: são ficheiros estáticos. Para testar instalação, offline, partilha e USB, servir a pasta por `https://` (por exemplo GitHub Pages ou um servidor local com certificado). Abrir o `index.html` diretamente do disco serve para ver o plano e a pré-visualização, mas sem service worker nem WebUSB.
