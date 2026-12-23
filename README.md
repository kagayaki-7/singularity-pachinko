# Singularity Game pachinko

Drop 100 futures through the [Singularity Game](https://kagayaki-7.github.io/singularity-game/) and see where they land in 2045.

Each ball is one simulated future. The balls fall down a pegged chute with real physics (three.js). Every gate has a button beside it, and each button is one answer from the game, in the game's own words: U.S. and China both slow down, only labs can build superintelligence, screen DNA orders, require work for UBI, UBI + public ownership of AI, jobs can require brain chips, fund mind uploads, and mass surveillance. One more, no practical intelligence limit, is not in the game (see below). A filled button is on. Flip one (or tap its gate) and that gate swings into the stream as far as the odds say; the futures it catches roll off to one of ten endings. "Who makes the final decision?" has the game's three answers as three buttons, and one is always on: humans make the final decision, AI-human hybrid government (the game's recommended answer, on by default), or AI makes the final decision. AI government has its own gate; human government and the AI-human hybrid are the two trays at the bottom, and a flipper sends the futures to one of them. The hybrid's numbers are the game's own estimates, not findings, and without public ownership of AI the hybrid mostly ends in technofeudalism. The title asks "What if...?" and names every button you moved off its default, so each combination has its own question.

**Live:** https://kagayaki-7.github.io/singularity-pachinko/  
**日本語:** https://kagayaki-7.github.io/singularity-pachinko/?lang=ja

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
| `pachinko.js` | The board. `F` places the gates, `SW` lists the buttons and which of the game's answers each one stands for, `AK` picks which assumptions get sliders. `BASE` is the starting set of answers. The physics and the three.js scene are further down. |
| `index.html` | Page layout and colors. |
| `three.min.js` | three.js r159 (MIT license), unchanged apart from its deprecation notice. |

There is no build step. Open `index.html` in a browser, or turn on GitHub Pages for your fork (Settings → Pages → Deploy from branch → main, root).

## How the numbers work

Each board runs the game's own model 300 times to 2045 with a fixed seed, and the counts are shown per 100. Each ball's ending comes from the model, not from the bounces: the physics shows the result, and a gate opens only as wide as its ending's odds. An open gate raises those odds; it does not make the ending certain. This is a scenario model, not a prediction. Starting values are the game's: the practical limit (more intelligence stops paying off) in mid-2031, and p(doom) at 5%, the median answer in the AI Impacts 2023 survey. Every dial's source note is in `model.js`. The game has no answer for "no practical intelligence limit", so that button is a stand-in: it sets p(doom) to 50%. That number is a guess, not a measurement.

Made by [@kagayakikiki](https://x.com/kagayakikiki). MIT license, see `LICENSE`.
