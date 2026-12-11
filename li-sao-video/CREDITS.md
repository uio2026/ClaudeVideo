# 图片与来源 · Credits

Most of what is on screen is drawn by the code in `web/film.js`. The ten pictures below come from Wikimedia Commons and are in the public domain or under a free licence. In the film each picture's label and credit is shown while it is on screen.

| 图 · Work | Image author | Licence | Source |
|---|---|---|---|
| 陈洪绶 《屈子行吟图》 | Chen Hongshou | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Qu_Yuan_Chen_Hongshou.jpg) |
| 张渥 《九歌图》（局部） | Zhang Wo | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:%27The_Nine_Songs%27,_detail_of_ink_on_paper_handscroll_by_Zhang_Wo,_1361,_Cleveland_Museum_of_Art.jpg) |
| 人物御龙帛画 | Unknown | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Figure_Driving_a_Dragon_-_Google_Art_Project.jpg) |
| 人物龙凤帛画 | Unknown | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Figure_with_Dragon_and_Phoenix_-_Google_Art_Project.jpg) |
| 马王堆一号墓 T形帛画（天上部分） | Unknown | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:T-shaped_Painting_on_Silk_-_Google_Art_Project.jpg) |
| 彩绘漆木鹤鼓架（虎座鸟架鼓式） | anonymous | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Commons](https://commons.wikimedia.org/wiki/File:Clevelandart_1938.9.jpg) |
| 萧云从 《离骚图》 · 三闾大夫卜居 | Xiao Yuncong | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Li_sao_illustr%C3%A9_2_1.png) |
| 萧云从 《离骚图》 · 羿射河伯 | Xiao Yuncong | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Li_sao_illustr%C3%A9_4_21.png) |
| 文徵明 《湘君湘夫人图》 | Wen Zhengming 文徵明 (1470-1559) | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Portrait_of_the_Goddess_and_the_Lady_of_the_Xiang,_Wen_Zhengming.jpg) |
| 《洛神图》（摹顾恺之） | https://digitalarchive.npm.gov.tw/Painting/Content?pid=14621&Dept=P | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:%E5%90%8D%E7%BB%98%E9%9B%86%E7%8F%8D%E5%86%8C_1_%E5%8D%97%E5%AE%8B_%E4%BD%9A%E5%90%8D_%E6%91%B9%E6%99%8B%E9%A1%BE%E6%81%BA%E4%B9%8B%E6%B4%9B%E7%A5%9E%E5%9B%BE.jpg) |

## Text, fonts, voice and music

* 《离骚》 follows 洪兴祖《楚辞补注》卷第一 as transcribed in Chinese Wikisource, [楚辭補註/卷第一](https://zh.wikisource.org/wiki/楚辭補註/卷第一) (public domain), in simplified characters; `tools/verify_text.py` checks it character by character (see `text/README.md`).
* The narration, the chapter titles and the modern Chinese rendering of the poem were written for this film. Quotations in the narration are from 《史记·屈原贾生列传》, 王逸《楚辞章句》, 班固《离骚序》, 黄伯思《校定楚辞序》 and 《渔父》.
* Fonts: [LXGW WenKai GB 霞鹜文楷 GB](https://github.com/lxgw/LxgwWenkaiGB) (web package [lxgw-wenkai-gb-web](https://www.npmjs.com/package/lxgw-wenkai-gb-web)), [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) and [Zhi Mang Xing 志莽行书](https://fonts.google.com/specimen/Zhi+Mang+Xing), all under the SIL Open Font License 1.1.
* Narration: Microsoft neural voice `zh-CN-YunjianNeural`, through [edge-tts](https://github.com/rany2/edge-tts).
* Music: synthesized in Python for this film (`tools/music.py`).
