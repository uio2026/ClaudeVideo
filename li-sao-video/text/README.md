# The text of 《离骚》

`lisao.txt` is the poem as the film reads it: 188 lines, one couplet per line, in the 13 chapters the film divides it into
(separated by blank lines), 2,486 characters.

## Source

洪兴祖《楚辞补注》卷第一, the standard edition (王逸's 《楚辞章句》 with 洪兴祖's supplementary notes), as transcribed in Chinese
Wikisource: [楚辭補註/卷第一](https://zh.wikisource.org/wiki/楚辭補註/卷第一). The poem's text was taken from that page with
the commentary (王逸's notes and 洪兴祖's 「補曰」, set in small type there) removed, and converted to simplified characters.

`tools/verify_text.py` repeats this from the source page every time the film is built (it downloads the page once into
`build/src/`): it strips the commentary, converts the text with OpenCC (`t2s`), applies the variant table below, and checks
that the result equals `lisao.txt` character for character, punctuation included. `tools/check_script.py` then checks that
the poem in `script.json` equals `lisao.txt`.

## Characters

* **Graphic variants** in the transcription are given the standard simplified form used by modern editions:
  擥→揽, 㠯→以, 雧→集, 椉→乘, 恖→思, 臯→皋, 鮌→鲧, 焭→茕, 緫→总, 翶→翱, 敶→陈, 猒→厌, 竢→俟, 昡→眩.
* **Rare characters** keep their traditional form where the newly coded simplified form is missing from almost every font:
  纚 (not 𫄥), 纕 (not 𬙋), 薆 (not 𫉁); 緤 becomes the common 绁.
* **Readings of 补注** are kept where other editions differ: 路曼曼其修远兮 (often printed 漫漫), 荃不察余之中情 (not 忠情),
  何不改此度 (without 乎), 惟夫党人之偷乐兮, 又何必用夫行媒, 使夫百草为之不芳, 芬至今犹未沬 (沬 *mèi*, not 沫),
  榝又欲充夫佩帏.
* The two lines 曰黄昏以为期兮，羌中道而改路 are in the Wikisource 补注 text and in most modern editions, so the film reads
  them; 洪兴祖 notes that one version has them and that 王逸 does not comment on them, and many scholars think they were added
  later.

## Compared with 《楚辞章句》

The Wikisource transcription of 王逸's 《楚辞章句》 ([楚辭章句/卷01](https://zh.wikisource.org/wiki/楚辭章句/卷01)) differs from
补注 in about sixty places, almost all variant characters (修/脩, 俟/竢, 揽/擥, 蘅/衡, 皋繇/咎繇, 委蛇/委移 …) or single particles
(乎, 又, 夫, 以). The film follows 补注 throughout.

## Every glyph

All 2,486 characters are in **LXGW WenKai GB** (霞鹜文楷 GB), which covers GB 18030; the film writes the poem in it. The
subtitles and the modern rendering are set in Noto Serif SC, which lacks 娀 and 媭; for those two the page falls back to
WenKai GB. `tools/check_script.py` reads the font files and fails the build if any character on screen has no glyph.
