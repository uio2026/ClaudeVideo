# Storyboard and visual pacing reference

The film treats each narrated statement as its own visual beat. `script.json` assigns each statement a `shot` ID; `web/storyboard.js` gives that shot its art direction, and `web/visuals.js` renders the corresponding animation. Subtitle phrase cues remain synchronized inside each shot. Short pauses carry the preceding shot's motion; longer chapter pauses get their own transition artwork in `web/interludes.js`.

Generated scene plates establish a historical place and period. Camera drift, layered motion, animated diagrams and data graphics then change with the spoken idea. The lower part of the frame stays visually quiet for subtitles. Quantitative charts use cited values; illustrative timelines and comparisons are labeled as qualitative.

## Statement-by-statement plan

| Line | Shot ID | Visual beat |
|---:|---|---|
| 0 | `threshold` | Clockwork and a luminous portal connect an old idea of a machine to the present. |
| 1 | `capability-sequence` | Five capabilities illuminate in order: calculate, play, talk, draw and code. |
| 2 | `history-journey` | A moving marker travels across the historical milestones. |
| 3 | `clockwork-dreams` | The automaton plate is reframed with rotating mechanical rings. |
| 4 | `question-to-machine` | A split composition turns imagined servants into a testable question. |
| 5 | `turing-machine` | A punched tape advances through a simple instruction-reading head. |
| 6 | `imitation-game` | Human, machine and judge connect through timed dialogue cards. |
| 7 | `dartmouth-proposal` | A proposal page slides into view beside the workshop date. |
| 8 | `field-name` | “Artificial Intelligence” is revealed as a two-line title over the Dartmouth plate. |
| 9 | `intelligence-conjecture` | Learning and intelligence flow into a machine diagram. |
| 10 | `proof-tree` | Premises branch through rule steps to a theorem. |
| 11 | `perceptron` | Signals pass through a small network while its connections pulse. |
| 12 | `toy-world` | A tidy grid contrasts with a noisy, open-ended world. |
| 13 | `scarcity` | Compute, data and promise use qualitative gauges, with no invented historical series. |
| 14 | `lighthill-review` | A review document shifts the visual balance from expectation toward funding pressure. |
| 15 | `winter-cycle` | An animated loop shows optimism, limits and renewal. |
| 16 | `expert-rules` | IF, THEN and ADVISE cards assemble into a rule path over the period plate. |
| 17 | `mycin-advice` | A clinical evidence path leads through rules to a possible suggestion. |
| 18 | `knowledge-bottleneck` | Specialist knowledge narrows through the human work of gathering and encoding. |
| 19 | `market-collapse` | A growing rule structure buckles into a falling maintenance-cost line. |
| 20 | `learn-from-examples` | Rule branches give way to moving examples and learned patterns. |
| 21 | `scale-factors` | Statistics, computers, data and algorithms converge on practical systems. |
| 22 | `backpropagation` | A reverse-moving error signal highlights network updates. |
| 23 | `deep-blue` | A chessboard is paired with an animated search tree. |
| 24 | `imagenet-vision` | Sample images pass through a scanning line into visual features. |
| 25 | `imagenet-result` | Source-based top-five error bars reveal the 2012 comparison. |
| 26 | `layered-features` | Edges, shapes, parts and objects build across four animated panels. |
| 27 | `alphago` | A full 19 × 19 Go board uses star points and a dispersed opening to show influence, groups and territory rather than five-in-a-row; policy and search cards guide the next move. |
| 28 | `transformer-attention` | Attention links pulse between tokens in a sequence. |
| 29 | `language-training` | Text patterns flow through a model and branch toward different tasks. |
| 30 | `gpt3-scaling` | Selected GPT-3 paper model sizes animate on a logarithmic axis. |
| 31 | `few-shot-learning` | Two examples enter a prompt before a new task appears. |
| 32 | `chatgpt` | A generic conversation interface builds from question to response. |
| 33 | `multimodal-output` | Text, image, audio, video and code cards appear beside a clear fallibility cue. |
| 34 | `not-a-line` | A moving spiral revisits ideas, limits and learning rather than drawing a straight progress line. |
| 35 | `closing-credit` | The modern scene plate frames the creator credit. |
| 36 | `subscribe` | A pulsing end card accompanies the closing invitation. |

## Reuse this approach

- Give every spoken statement or short beat a shot ID in the script and a visual treatment in the storyboard map.
- Tie the shot’s most important movement to its narration or subtitle cue. Ambient motion should support that action, not substitute for it.
- Change composition, scale, image crop or diagram between adjacent statements so the film does not linger on one unchanged scene.
- Give each chapter transition a visual tied to its period or idea. Avoid repeating one generic row of labeled dots between statements or chapters.
- Use generated art for scenes that benefit from texture and place; use Canvas for precise diagrams, timelines, charts and repeatable animation.
- Preserve a subtitle-safe area and check frames from the rendered video at scene changes, chart reveals and closing cards.

## Chapter transitions

Pauses shorter than 0.6 seconds keep the previous shot moving. Longer pauses use a transition built for that part of the story instead of repeating a generic title card:

| Section | Transition image |
|---|---|
| Opening | A clockwork gear feeds a strip of binary into a computer display. |
| The dream becomes a question | A machine-era question mark forms between an automaton and a test panel. |
| A field gets a name | The Dartmouth proposal resolves into the letters AI. |
| The winters of overconfidence | A clearly illustrative expectation-versus-capacity chart falls into an AI winter. |
| Teach the rules, then learn from examples | A branching rule diagram gives way to sample cards. |
| Data changes the scale | Data bars flow through a compute block into a learned feature grid. |
| From recognition to generation | A written prompt becomes a small generated landscape. |
| Closing | A continuous path circles forward across the screen. |
