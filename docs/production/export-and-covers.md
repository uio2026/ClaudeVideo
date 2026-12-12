# Export and covers

Check the delivered file, including transitions, the loudest or quietest passages and the closing credit when present. Match resolution, aspect ratio, timing and sound to the brief. Direct playback can establish motion and synchronization. Technical probes can confirm stream properties, and individual frames help diagnose clipping or glyph issues.

## JPEG delivery

Place both covers in the film folder. Compose each orientation separately so important text and artwork fit.

| File | Dimensions |
| --- | --- |
| `cover.jpg` | 1920×1080 |
| `cover-vertical.jpg` | 1080×1920 |

Use high-quality 4:4:4 JPEG. Pillow's `quality=92, subsampling=0` or FFmpeg's `-pix_fmt yuvj444p -q:v 2` are examples. Verify dimensions and chroma sampling on the saved files. Check the title and coloured text for clipping, compression artifacts and legibility.
