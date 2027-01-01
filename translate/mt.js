// Translation worker: Bergamot (Firefox Translations). Two builds of the same engine, so a phone that trips over one
// can use the other. All the memory is taken at once: growing it step by step is slow and costly on phones.
const INITIAL = 640 * 1048576;
const GEMM = { int8_prepare_a: "int8PrepareAFallback", int8_prepare_b: "int8PrepareBFallback", int8_prepare_b_from_transposed: "int8PrepareBFromTransposedFallback", int8_prepare_b_from_quantized_transposed: "int8PrepareBFromQuantizedTransposedFallback", int8_prepare_bias: "int8PrepareBiasFallback", int8_multiply_and_add_bias: "int8MultiplyAndAddBiasFallback", int8_select_columns_of_b: "int8SelectColumnsOfBFallback" };
const CONFIG = `beam-size: 1
normalize: 1.0
word-penalty: 0
cpu-threads: 0
gemm-precision: int8shiftAlphaAll
skip-cost: true
alignment: soft
quiet: true
quiet-translation: true
max-length-break: 128
mini-batch-words: 1024
workspace: 128
max-length-factor: 2.0
`;
// names start with $: the engine's own script puts many short names (run, abort, ...) on the worker
let $M, $S, $T;
async function $engine(kind, wasm) {
  if (kind === "b") {
    self.module = { exports: {} }; self.exports = self.module.exports;
    importScripts("vendor/bergamot-b.js");
    return (self.module.exports.default || self.module.exports)({ wasmBinary: wasm, INITIAL_MEMORY: INITIAL });
  }
  return new Promise((ok, no) => {
    self.Module = {
      INITIAL_MEMORY: INITIAL,
      instantiateWasm(info, accept) {
        WebAssembly.instantiate(wasm, { ...info, wasm_gemm: Object.fromEntries(Object.entries(GEMM).map(([k, n]) => [k, (...a) => self.Module.asm[n](...a)])) }).then(r => accept(r.instance), no);
        return {};
      },
      onAbort: no, onRuntimeInitialized: () => ok(self.Module)
    };
    importScripts("vendor/bergamot-translator-worker.js");
  });
}
function $memory(buf, align) { const b = new Int8Array(buf), m = new $M.AlignedMemory(b.length, align); m.getByteArrayView().set(b); return m; }
function $run(text) {
  const i = new $M.VectorString(), o = new $M.VectorResponseOptions();
  i.push_back(text); o.push_back({ alignment: false, html: false, qualityScores: false });
  const r = $S.translate($T, i, o), out = r.get(0).getTranslatedText();
  r.delete(); i.delete(); o.delete();
  return out;
}
const $why = e => String(e && (e.name ? e.name + ": " : "") + (e.message || e)) + (e && e.stack ? " @ " + String(e.stack).split("\n").slice(0, 5).join(" < ").slice(0, 260) : "");
onmessage = async ({ data: m }) => {
  try {
    if (m.type === "init") {
      $M = await $engine(m.kind, m.wasm);
      const v = new $M.AlignedMemoryList(); for (const b of m.vocabs) v.push_back($memory(b, 64));
      $S = new $M.BlockingService({ cacheSize: 0 });
      $T = new $M.TranslationModel(CONFIG, $memory(m.model, 256), $memory(m.lex, 64), v, null);
      postMessage({ id: m.id, out: $run(m.first) });           // the first run is slow: done before anyone speaks
    } else postMessage({ id: m.id, out: $run(m.text) });
  } catch (e) { postMessage({ id: m.id, error: $why(e) }); }
};
