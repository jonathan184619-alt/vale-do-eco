# Paintball

Paintball tático 3D em primeira pessoa para duas pessoas, cada uma no seu aparelho: Android ou PC, em qualquer combinação, com robôs completando os times.

**Jogar**

- **Android:** baixe e instale o [paintball.apk](https://github.com/jonathan184619-alt/vale-do-eco/raw/main/baixar/paintball.apk).
- **PC:** baixe o [paintball-pc.html](https://github.com/jonathan184619-alt/vale-do-eco/raw/main/baixar/paintball-pc.html) e abra no Chrome ou no Edge.

Uma pessoa toca em *Criar partida* e passa o código de 4 números; a outra toca em *Entrar com código*.

Para o link funcionar: Settings → Pages → *Deploy from a branch* → `main` → `/ (root)` → Save.

## Como jogar

1. Uma pessoa toca em **Criar partida** e envia o convite (ou dita o código de 4 números).
2. A outra abre o link e toca em **Entrar**.
3. Quem criou escolhe modo, campo e robôs e toca em **Começar**.

**Modos:** bomba de tinta (rodadas, compra de equipamento, locais A e B), mata-mata, corrida de marcadores e capturar a bandeira. **Mapas:** cidade do deserto, armazém, mata, arena e noite.

**No PC:** WASD anda, mouse mira e atira, botão direito aproxima, Shift anda em silêncio, espaço pula, Ctrl ou C abaixa, R recarrega, 1 e 2 (ou roda) trocam o marcador, G granada de tinta, F fumaça, E planta e desarma, B compra, Tab placar, Esc pausa.

**No celular:** só na horizontal (paisagem). Em Pausa → *Mover botões* dá para arrumar os botões do seu jeito; em *Ajustes* ficam tamanho, sensibilidade e tiro automático.

A internet serve para abrir a página e para um aparelho achar o outro (PeerJS); a partida vai direto entre os dois.

## Código

`src/` é o jogo; `npm install && npm run build` gera `index.html`, `game.js` e `assets/`. O RPG Vale do Eco está em [`rpg/`](rpg/).

## Créditos

Personagens e animações: exemplos do three.js, Mixamo e Ready Player Me. Árvores: EZ-Tree (MIT). Texturas de tijolo e madeira: exemplos do three.js. Terra, pedra e grama: Babylon.js Assets (CC BY 4.0, reduzidas). Iluminação: Poly Haven (CC0). Mãos em primeira pessoa: WebXR Input Profiles (MIT). Rede: PeerJS (MIT). 3D: three.js (MIT).
