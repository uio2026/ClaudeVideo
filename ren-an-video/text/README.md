# The text of the letter

`wenxuan.txt` is the text the film reads: the letter as it appears in the 《文选》 (*Selections of Refined Literature*, compiled by Xiao Tong, 6th century), 卷四十一, under the title 《报任少卿书》. The same text is in the 《古文观止》.

**Source.** Chinese Wikisource, [報任少卿書](https://zh.wikisource.org/wiki/報任少卿書) (public domain), fetched in December 2026. Its paragraphs and modern punctuation are kept.

**How it was prepared.**

1. The wiki markup was removed (author links, book-title marks, proper-noun marks). Where Wikisource gives a variant reading, the main reading was kept, for example 慎 (not 顺) in 慎于接物, 发 (not 见) in 发笑, and 戮笑, where some editions have only 笑.
2. The text was converted from traditional to simplified characters with OpenCC (`t2s`).
3. Variant characters were then normalised to the forms used in mainland school editions: 勤勤 (懃懃), 卫 (衞), 奈 (柰), 历 (歴, 暦), 斗 (鬭), 强 (彊), 蚁 (螘), 欢 (懽), 厄 (戹), 阱 (穽), and 闺阁, where OpenCC had wrongly given 闺合 for 閨閤. Classical characters with their own meaning are kept: 罢驽, 憯, 畜积, 沬血, 空弮, 蚤, 箠, 剌谬, 雕瑑, 深臧.

**The 《汉书》 version.** Ban Gu's 《汉书·司马迁传》 gives the letter too, with small differences: it begins 「少卿足下：曩者辱赐书」 without the opening line 「太史公牛马走司马迁再拜言」, and has a few different words. The film follows the 《文选》 text throughout.

`tools/check_script.py` checks that the letter's lines in `script.json`, joined paragraph by paragraph, are exactly this text.
