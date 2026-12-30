# Paintball

Paintball 3D para duas pessoas, cada uma no seu aparelho: iPhone, Android ou PC, em qualquer combinação.

**Jogar:** https://jonathan184619-alt.github.io/vale-do-eco/

Para o link funcionar: Settings → Pages → *Deploy from a branch* → `main` → `/ (root)` → Save.

## Como jogar

1. Uma pessoa toca em **Criar partida** e envia o convite (ou dita o código de 4 números).
2. A outra abre o link e toca em **Entrar**.
3. Quem criou escolhe modo, campo e robôs e toca em **Começar**.

Modos: um contra o outro, juntos contra robôs, capturar a bandeira e treino. Campos: mata, arena inflável e neon à noite.

**No PC:** WASD anda, mouse mira, botão esquerdo atira, direito aproxima, Shift corre, espaço pula, C ou Ctrl abaixa, G granada, R recarrega, Esc pausa.

A internet serve para abrir a página e para um aparelho achar o outro (PeerJS); a partida vai direto entre os dois.

## Código

`src/` é o jogo; `npm install && npm run build` gera `index.html`, `game.js` e `assets/`. O RPG Vale do Eco está em [`rpg/`](rpg/).

## Créditos

Personagens e animações: exemplos do three.js, Mixamo e Ready Player Me. Árvores: EZ-Tree (MIT). Rede: PeerJS (MIT). 3D: three.js (MIT).
