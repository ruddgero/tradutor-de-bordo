// Tradutor de Bordo — motor de IA local (roda dentro do celular)
// Voz -> texto: Whisper | Tradução: NLLB-200 (Meta) | tudo via transformers.js + ONNX (WebAssembly)
import { pipeline, env } from './lib/transformers.min.js';

env.allowLocalModels = false;
env.useBrowserCache = true; // modelos ficam guardados no celular (Cache Storage) depois do 1º download
env.backends.onnx.wasm.wasmPaths = new URL('./lib/', self.location.href).href;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated
  ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1))
  : 1;

const MT_MODEL = 'Xenova/nllb-200-distilled-600M';
const NLLB = { pt: 'por_Latn', en: 'eng_Latn', zh: 'zho_Hans', ru: 'rus_Cyrl', uk: 'ukr_Cyrl', el: 'ell_Grek' };
const WHISPER = { pt: 'portuguese', en: 'english', zh: 'chinese', ru: 'russian', uk: 'ukrainian', el: 'greek' };

let asrPromise = null, asrName = null, mtPromise = null;

const progress = (model) => (d) => {
  if (['initiate', 'progress', 'done'].includes(d.status)) {
    postMessage({ type: 'progress', model, file: d.file, loaded: d.loaded || 0, total: d.total || 0, status: d.status });
  }
};

function getASR(name) {
  if (!asrPromise || asrName !== name) {
    asrName = name;
    asrPromise = pipeline('automatic-speech-recognition', name, {
      dtype: 'q8', device: 'wasm', progress_callback: progress('asr'),
    }).catch((e) => { asrPromise = null; throw e; });
  }
  return asrPromise;
}

function getMT() {
  if (!mtPromise) {
    mtPromise = pipeline('translation', MT_MODEL, {
      dtype: 'q8', device: 'wasm', progress_callback: progress('mt'),
    }).catch((e) => { mtPromise = null; throw e; });
  }
  return mtPromise;
}

// Divide textos longos em frases (o NLLB traduz melhor frase a frase)
function splitSentences(text) {
  const parts = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?。！？;；])\s*/);
  const out = [];
  let buf = '';
  for (const p of parts) {
    if (!p) continue;
    if ((buf + ' ' + p).length > 220 && buf) { out.push(buf); buf = p; }
    else buf = buf ? buf + ' ' + p : p;
  }
  if (buf) out.push(buf);
  return out;
}

async function translate(text, src, tgt) {
  if (src === tgt) return text;
  const mt = await getMT();
  const res = [];
  for (const s of splitSentences(text)) {
    const out = await mt(s, { src_lang: NLLB[src], tgt_lang: NLLB[tgt], max_new_tokens: 300 });
    res.push(out[0].translation_text.trim());
  }
  return res.join(tgt === 'zh' ? '' : ' ');
}

async function transcribe(audio, lang, model) {
  const asr = await getASR(model);
  const opts = { task: 'transcribe', chunk_length_s: 30, stride_length_s: 5 };
  if (lang && WHISPER[lang]) opts.language = WHISPER[lang];
  const out = await asr(audio, opts);
  return (out.text || '').trim();
}

self.onmessage = async ({ data }) => {
  const { type, id } = data;
  try {
    if (type === 'load') {
      postMessage({ type: 'status', text: 'Carregando motor de voz…' });
      await getASR(data.asrModel);
      postMessage({ type: 'status', text: 'Carregando motor de tradução…' });
      await getMT();
      postMessage({ type: 'ready', threads: env.backends.onnx.wasm.numThreads });
    } else if (type === 'asr') {
      const text = await transcribe(data.audio, data.lang, data.asrModel);
      postMessage({ type: 'asr-result', id, text });
    } else if (type === 'translate') {
      const text = await translate(data.text, data.src, data.tgt);
      postMessage({ type: 'translate-result', id, text });
    }
  } catch (e) {
    postMessage({ type: 'error', id, message: String(e && e.message || e) });
  }
};
