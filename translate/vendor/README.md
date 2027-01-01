Third-party parts of the translate app, unmodified unless noted.

- `tinyasr*.wasm`, `tinyasr-*.js`, `../models/en-ru-uk.tzf.gz`, `../models/ko.tzf.gz`: TinyASR, https://github.com/dkaraush/tinyasr, Apache-2.0 (LICENSE-tinyasr.txt). Commit caecfc07cc1ebc5cc13337642ae7641c56455a6d. The two .js files are script blocks taken from its web demo.
- `../models/silero_vad.onnx.gz`: Silero VAD, https://github.com/snakers4/silero-vad, MIT. Copyright (c) 2020-present Silero Team.
- `bergamot-translator-worker.*`, `translator-worker.js`: Bergamot Translator, npm @mkljczk/bergamot-translator 0.4.16, MPL-2.0 (LICENSE-MPL-2.0.txt). Changed: in translator-worker.js, `workspace` is 24 instead of 128, to use less memory.
- `../models/model.*`, `lex.*`, `*vocab.*`: Firefox Translations models en-ko and ko-en 2.1 by Mozilla, MPL-2.0. Gzip-compressed, otherwise byte for byte.
