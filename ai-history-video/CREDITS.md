# Sources and credits

The narration and code-rendered graphics are original to this film. Historical claims were checked against the sources below on December 9, 2026. Dates describe major milestones, not the only origins of each idea; the historical labels “AI winter” and “AI spring” are approximate.

## Historical sources

- Alan Turing, “Computing Machinery and Intelligence,” *Mind* (1950): [Oxford Academic](https://academic.oup.com/mind/article/LIX/236/433/986238)
- John McCarthy, Marvin Minsky, Nathaniel Rochester and Claude Shannon, “A Proposal for the Dartmouth Summer Research Project on Artificial Intelligence” (proposal dated August 31, 1955, for a 1956 workshop): [Stanford-hosted transcript](https://www-formal.stanford.edu/jmc/history/dartmouth/dartmouth.html)
- Frank Rosenblatt, “The Perceptron: A Probabilistic Model for Information Storage and Organization in the Brain” (1958): [American Psychological Association, DOI](https://doi.org/10.1037/h0042519)
- James Lighthill, “Artificial Intelligence: A General Survey” (1973 report): [UCL archive catalogue](https://archives.ucl.ac.uk/CALMVIEW/TreeBrowse.aspx?field=RefNo&key=LIGHTHILL%2FK%2F668-685%2F683-685&src=CalmView.Catalog); [University of Edinburgh Lighthill debate archive](https://www.aiai.ed.ac.uk/events/lighthill1973/)
- Edward Shortliffe, *Computer-Based Medical Consultations: MYCIN* (1976): [Stanford collection and references](https://cs.stanford.edu/people/eaf/wordpress/)
- David Rumelhart, Geoffrey Hinton and Ronald Williams, “Learning Representations by Back-propagating Errors” (1986): [Nature](https://doi.org/10.1038/323533a0)
- Deep Blue’s 1997 match against Garry Kasparov: [Computer History Museum timeline](https://www.computerhistory.org/timeline/1997/)
- Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton, “ImageNet Classification with Deep Convolutional Neural Networks” (2012): [NeurIPS proceedings](https://proceedings.neurips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c-Abstract.html)
- David Silver et al., “Mastering the Game of Go with Deep Neural Networks and Tree Search” (2016): [Nature](https://www.nature.com/articles/nature16961)
- Ashish Vaswani et al., “Attention Is All You Need” (2017): [arXiv](https://arxiv.org/abs/1706.03762)
- Tom Brown et al., “Language Models are Few-Shot Learners” (GPT-3, 2020): [NeurIPS proceedings](https://proceedings.neurips.cc/paper/2020/hash/1457c0d6bfcb4967418bfb8ac142f64a-Abstract.html)
- “Introducing ChatGPT” (November 30, 2022): [OpenAI](https://openai.com/index/chatgpt/)

## Visuals, narration and music

- The scene plates in `assets/scene-automata.png`, `scene-turing.png`, `scene-dartmouth.png`, `scene-expert-systems.png` and `scene-modern-ai.png` are original images generated for this film with OpenAI image generation (2026). The binary images are excluded from Git by the repository's media policy; code-rendered backgrounds keep the film buildable without them.
- All shot-specific diagrams, timelines, charts, transitions and animations are original Canvas graphics in `web/visuals.js`, mapped to narration statements by `web/storyboard.js`.
- Narration uses Microsoft Ava through `edge-tts`.
- Original background music is synthesized sample by sample in `tools/music.py`; it uses no recordings or samples.
