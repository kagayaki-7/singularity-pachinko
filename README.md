# Singularity Game pachinko

Drop 100 futures through the [Singularity Game](https://kagayaki-7.github.io/singularity-game/) and see where they land in 2045.

Each ball is one simulated future. The balls fall down a pegged chute with real physics (three.js). At each of six questions (the race with China, who runs the best AI, biological safeguards, who is in charge, how people get paid, what people become) a gate swings into the stream as far as the odds say, and the futures it catches roll off to one of nine endings, from Doom to Utopia. Flip an answer and the gates move.

**Live:** https://kagayaki-7.github.io/singularity-pachinko/

## Put in your own assumptions

**On the page:** move the sliders under *Your assumptions*:
- when more intelligence stops paying off
- how fast AI gets adopted
- how fast the economy and robots can grow
- p(doom), p(orwell), catastrophe risk

Then press *Copy link*. The link keeps your assumptions and gates, so anyone who opens it sees your board.

**In the code:** fork this repo and edit:

| File | What to change |
|---|---|
| `model.js` | The world model. Every assumption is one row of the table `P`: key, default, low, high, step, group, label, unit, and the source or reason. Change a default and the whole board follows. |
| `pachinko.js` | The board. `F` lists each question, its answers, and which of the game's answers each one stands for. `AK` picks which assumptions get sliders. `BASE` is the starting set of answers. The physics and the three.js scene are further down. |
| `index.html` | Page layout and colors. |
| `three.min.js` | three.js r159 (MIT license), unchanged apart from its deprecation notice. |

There is no build step. Open `index.html` in a browser, or turn on GitHub Pages for your fork (Settings → Pages → Deploy from branch → main, root).

## How the numbers work

Each board runs the game's own model 300 times to 2045 with a fixed seed, and the counts are shown per 100. Each ball's ending comes from the model, not from the bounces: the physics shows the result, and a gate opens only as wide as its ending's odds. An open gate raises those odds; it does not make the ending certain. This is a scenario model, not a prediction. Starting values are the game's: the practical limit (more intelligence stops paying off) in mid-2031, and p(doom) at 5%, the median answer in the AI Impacts 2023 survey. Every dial's source note is in `model.js`.

Made by [@kagayakikiki](https://x.com/kagayakikiki).
