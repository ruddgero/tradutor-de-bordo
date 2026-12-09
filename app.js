(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Idiomas ----------
const LANGS = ['pt', 'en', 'zh', 'ru', 'uk', 'el'];
const L = {
  pt: { name: 'Português', pt: 'português', tts: 'pt-BR', talk: 'Toque para falar', stop: 'Toque para parar', type: 'Digite aqui', empty: 'Toque no botão e fale. A tradução aparece aqui.', heard: 'Não entendi, tente de novo' },
  en: { name: 'English', pt: 'inglês', tts: 'en-US', talk: 'Tap to speak', stop: 'Tap to stop', type: 'Type here', empty: 'Tap the button and speak. The translation appears here.', heard: 'I did not understand, please try again' },
  zh: { name: '中文', pt: 'chinês', tts: 'zh-CN', talk: '点击说话', stop: '点击停止', type: '在此输入', empty: '点击按钮并说话，翻译会显示在这里。', heard: '没听清，请再说一遍' },
  ru: { name: 'Русский', pt: 'russo', tts: 'ru-RU', talk: 'Нажмите и говорите', stop: 'Нажмите, чтобы остановить', type: 'Введите текст', empty: 'Нажмите кнопку и говорите. Перевод появится здесь.', heard: 'Не понял, повторите, пожалуйста' },
  uk: { name: 'Українська', pt: 'ucraniano', tts: 'uk-UA', talk: 'Натисніть і говоріть', stop: 'Натисніть, щоб зупинити', type: 'Введіть текст', empty: 'Натисніть кнопку і говоріть. Переклад з\'явиться тут.', heard: 'Не зрозумів, повторіть, будь ласка' },
  el: { name: 'Ελληνικά', pt: 'grego', tts: 'el-GR', talk: 'Πατήστε και μιλήστε', stop: 'Πατήστε για διακοπή', type: 'Πληκτρολογήστε εδώ', empty: 'Πατήστε το κουμπί και μιλήστε. Η μετάφραση εμφανίζεται εδώ.', heard: 'Δεν κατάλαβα, δοκιμάστε ξανά' },
};

// Textos da conversa por idioma (os botões aparecem no idioma de quem está usando)
const T = {
  pt: { you: 'Sua vez', msg: 'Mensagem para você', tap: 'Toque em Falar e fale. O texto aparece aqui.', speak: 'Falar', stop: 'Parar', type: 'Digitar', proc: 'Processando a voz', said: 'O que você falou', will: 'Como vai sair', back: 'Volta para o seu idioma (confira o sentido)', trans: 'Traduzindo', confirm: 'Confirmar e falar', edit: 'Editar', done: 'Pronto', redo: 'Refazer', again: 'Ouvir de novo', slow: 'Mais devagar', zoom: 'Ampliar', reply: 'Responder', orig: 'Original', heard: 'Não entendi, tente de novo' },
  en: { you: 'Your turn', msg: 'Message for you', tap: 'Tap Speak and talk. The text appears here.', speak: 'Speak', stop: 'Stop', type: 'Type', proc: 'Processing voice', said: 'What you said', will: 'How it will be said', back: 'Back to your language (check the meaning)', trans: 'Translating', confirm: 'Confirm and speak', edit: 'Edit', done: 'Done', redo: 'Redo', again: 'Listen again', slow: 'Slower', zoom: 'Enlarge', reply: 'Reply', orig: 'Original', heard: 'I did not understand, please try again' },
  zh: { you: '轮到您了', msg: '给您的消息', tap: '点击“说话”并开始讲话，文字会显示在这里。', speak: '说话', stop: '停止', type: '输入', proc: '正在处理语音', said: '您说的内容', will: '翻译结果', back: '翻译回您的语言（请核对意思）', trans: '正在翻译', confirm: '确认并朗读', edit: '编辑', done: '完成', redo: '重说', again: '再听一遍', slow: '慢一点', zoom: '放大', reply: '回复', orig: '原文', heard: '没听清，请再说一遍' },
  ru: { you: 'Ваша очередь', msg: 'Сообщение для вас', tap: 'Нажмите «Говорить» и говорите. Текст появится здесь.', speak: 'Говорить', stop: 'Стоп', type: 'Ввести', proc: 'Обработка речи', said: 'Что вы сказали', will: 'Как это прозвучит', back: 'Обратно на ваш язык (проверьте смысл)', trans: 'Перевод', confirm: 'Подтвердить и озвучить', edit: 'Изменить', done: 'Готово', redo: 'Заново', again: 'Прослушать снова', slow: 'Медленнее', zoom: 'Увеличить', reply: 'Ответить', orig: 'Оригинал', heard: 'Не понял, повторите, пожалуйста' },
  uk: { you: 'Ваша черга', msg: 'Повідомлення для вас', tap: 'Натисніть «Говорити» і говоріть. Текст з’явиться тут.', speak: 'Говорити', stop: 'Стоп', type: 'Ввести', proc: 'Обробка мовлення', said: 'Що ви сказали', will: 'Як це прозвучить', back: 'Назад вашою мовою (перевірте зміст)', trans: 'Переклад', confirm: 'Підтвердити й озвучити', edit: 'Змінити', done: 'Готово', redo: 'Знову', again: 'Прослухати знову', slow: 'Повільніше', zoom: 'Збільшити', reply: 'Відповісти', orig: 'Оригінал', heard: 'Не зрозумів, повторіть, будь ласка' },
  el: { you: 'Σειρά σας', msg: 'Μήνυμα για εσάς', tap: 'Πατήστε «Μιλήστε» και μιλήστε. Το κείμενο εμφανίζεται εδώ.', speak: 'Μιλήστε', stop: 'Διακοπή', type: 'Πληκτρολόγηση', proc: 'Επεξεργασία φωνής', said: 'Τι είπατε', will: 'Πώς θα ακουστεί', back: 'Πίσω στη γλώσσα σας (ελέγξτε το νόημα)', trans: 'Μετάφραση', confirm: 'Επιβεβαίωση και ομιλία', edit: 'Επεξεργασία', done: 'Έτοιμο', redo: 'Ξανά', again: 'Ακούστε ξανά', slow: 'Πιο αργά', zoom: 'Μεγέθυνση', reply: 'Απάντηση', orig: 'Πρωτότυπο', heard: 'Δεν κατάλαβα, δοκιμάστε ξανά' },
};

// Detecção de idioma pelo texto (offline, por alfabeto + palavras comuns)
const UK_W = /(?<!\p{L})(що|це|як|і|та|я|ви|ми|не|так|ні|будь|ласка|дякую|мене|звати|є)(?!\p{L})/giu;
const RU_W = /(?<!\p{L})(что|это|как|и|я|вы|мы|не|да|нет|пожалуйста|спасибо|меня|зовут|есть|он|она)(?!\p{L})/giu;
const PT_W = /(?<!\p{L})(não|você|que|de|o|a|é|para|com|um|uma|os|as|do|da|em|por|favor|obrigado|sim|eu|meu|minha|está|tem)(?!\p{L})/giu;
const EN_W = /(?<!\p{L})(the|is|you|and|to|of|a|in|it|please|what|i|my|are|have|yes|no|thank|this|we|where|can)(?!\p{L})/giu;
function detectLang(text) {
  const t = text || '';
  const han = (t.match(/[㐀-鿿]/g) || []).length;
  const grk = (t.match(/[Ͱ-Ͽἀ-῿]/g) || []).length;
  const cyr = (t.match(/[Ѐ-ӿ]/g) || []).length;
  const lat = (t.match(/[a-zà-ÿ]/gi) || []).length;
  const max = Math.max(han, grk, cyr, lat);
  if (!max) return null;
  if (max === han) return 'zh';
  if (max === grk) return 'el';
  if (max === cyr) {
    let uk = (t.match(/[іїєґ]/gi) || []).length * 3 + (t.match(UK_W) || []).length;
    let ru = (t.match(/[ыэъё]/gi) || []).length * 3 + (t.match(RU_W) || []).length;
    return uk > ru ? 'uk' : 'ru';
  }
  const pt = (t.match(/[ãõçâêôáéíóú]/gi) || []).length * 2 + (t.match(PT_W) || []).length;
  const en = (t.match(EN_W) || []).length;
  return pt >= en && pt > 0 ? 'pt' : 'en';
}

// ---------- Estado ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('tb.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tb.' + k, JSON.stringify(v)); } catch {} },
};
const S = {
  me: store.get('me', 'pt'),
  other: (() => { const o = store.get('other', 'en'); return o === 'auto' ? store.get('lastOther', 'en') : o; })(),
  speak: store.get('speak', true),
  live: store.get('live', true),
  back: store.get('back', true),
  gloss: null,
  rate: store.get('rate', '1'),
  asr: store.get('asr', 'Xenova/whisper-base'),
  ready: store.get('ready', false),
  conv: [],
  hist: store.get('hist', []),
  phrCat: 0,
};

// ---------- Utilidades de UI ----------
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function setStatus(txt, cls) { const p = $('#status'); p.textContent = txt; p.className = 'pill ' + (cls || ''); }
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const sideLang = (side) => (side === 'me' ? S.me : S.other);
const otherSide = (side) => (side === 'me' ? 'other' : 'me');

function fillSelects() {
  const opts = LANGS.map((l) => `<option value="${l}">${esc(L[l].name)}${l === 'pt' ? '' : ' · ' + L[l].pt}</option>`).join('');
  $('#lang-me').innerHTML = opts; $('#lang-me').value = S.me;
  $('#lang-other').innerHTML = opts; $('#lang-other').value = S.other;
  $('#phr-lang').innerHTML = LANGS.filter((l) => l !== 'pt').map((l) => `<option value="${l}">${esc(L[l].name)} · ${L[l].pt}</option>`).join('');
  $('#phr-lang').value = S.other === 'pt' ? 'en' : S.other;
}

// ---------- Motor (Web Worker) ----------
let worker = null; const pend = new Map(); let seq = 0;
const prog = { mt: {}, asr: {} };
function startWorker() {
  if (worker) return worker;
  worker = new Worker('worker.js', { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') {
      if (data.file) prog[data.model][data.file] = { l: data.loaded, t: data.total, done: data.status === 'done' };
      paintProgress(data.model);
    } else if (data.type === 'status') {
      $('#p-msg').textContent = data.text;
    } else if (data.type === 'ready') {
      S.ready = true; store.set('ready', true);
      $('#setup').classList.remove('on');
      setStatus('Offline pronto', 'ok'); render(); engineInfo();
      persistStorage();
    } else if (data.type === 'error' && data.id == null) {
      $('#p-err').textContent = 'Falhou: ' + data.message + '. Verifique a internet e tente de novo.';
      $('#dl').disabled = false; $('#dl').textContent = 'Tentar de novo';
      setStatus(S.ready ? 'Erro no motor' : 'Motor não baixado', 'warn');
    } else if (data.id != null && pend.has(data.id)) {
      const { ok, ko } = pend.get(data.id); pend.delete(data.id);
      data.type === 'error' ? ko(new Error(data.message)) : ok(data.text);
      busy();
    }
  };
  return worker;
}
function call(msg, transfer) {
  const id = ++seq;
  return new Promise((ok, ko) => { pend.set(id, { ok, ko }); busy(); startWorker().postMessage({ ...msg, id }, transfer || []); });
}
function busy() { const b = $('#busy'); if (b) b.textContent = pend.size ? 'Processando…' : ''; }
function paintProgress(model) {
  const files = Object.values(prog[model]);
  const big = files.filter((f) => f.t > 1e6);
  const t = big.reduce((a, f) => a + f.t, 0), l = big.reduce((a, f) => a + (f.done ? f.t : f.l), 0);
  const pc = t ? Math.min(100, Math.round((l / t) * 100)) : 0;
  $('#p-' + model).style.width = pc + '%';
  $('#p-' + model + '-t').textContent = t ? `${pc}% · ${(l / 1e6).toFixed(0)} de ${(t / 1e6).toFixed(0)} MB` : '…';
}
function loadEngine() {
  $('#p-err').textContent = ''; $('#dl').disabled = true; $('#dl').textContent = 'Baixando… não feche o app';
  setStatus('Carregando motor…');
  startWorker().postMessage({ type: 'load', asrModel: S.asr });
}
async function persistStorage() { try { await navigator.storage?.persist?.(); } catch {} engineInfo(); }
async function engineInfo() {
  $('#eng-info').textContent = S.ready ? 'Instalado neste celular' : 'Não instalado';
  try { const e = await navigator.storage.estimate(); $('#eng-store').textContent = (e.usage / 1e6).toFixed(0) + ' MB usados'; } catch {}
}

// ---------- Conversa por turnos ----------
// Fases: idle (esperando falar) -> listen (gravando) -> proc (motor próprio transcrevendo)
//        -> review (conferir: original, tradução e volta) -> show (mensagem para o outro)
const C = { turn: 'me', phase: 'idle', text: '', live: '', trans: '', back: '', err: '', editing: false, busy: false, tok: 0, last: null };
const viewer = () => (C.phase === 'show' ? otherSide(C.last.who) : C.turn);

function render() {
  const side = viewer(); const lang = sideLang(side); const t = T[lang];
  $('#turn').className = 'turn ' + side;
  $('#turn-who').textContent = (C.phase === 'show' ? t.msg : t.you) + ' · ' + L[lang].name;
  const acts = $('#acts'); acts.className = 'acts ' + side;
  const st = $('#stage');
  if (C.phase === 'idle') {
    st.innerHTML = `<div class="hint" lang="${lang}">${esc(t.tap)}</div>`;
    acts.innerHTML = `<button class="main" data-a="speak" ${S.ready ? '' : 'disabled'}>${MIC}<span>${esc(t.speak)}</span></button><button data-a="type">⌨️ ${esc(t.type)}</button>`;
  } else if (C.phase === 'listen') {
    st.innerHTML = `<div class="rstat" id="rstat"></div><div class="live" lang="${lang}"></div>`; paintLive();
    acts.innerHTML = `<button class="main rec" data-a="stop">■ <span>${esc(t.stop)}</span></button>`;
  } else if (C.phase === 'proc') {
    st.innerHTML = `<div class="hint"><span class="dots">${esc(t.proc)}</span></div>`;
    acts.innerHTML = '';
  } else if (C.phase === 'review') {
    const tl = sideLang(otherSide(C.turn));
    st.innerHTML = `<div class="box"><div class="lbl">${esc(t.said)} · ${esc(L[lang].name)}</div>${C.editing
      ? `<textarea id="ed" lang="${lang}">${esc(C.text)}</textarea>`
      : `<div class="tx" lang="${lang}">${esc(C.text)}</div>`}</div>
      ${C.editing ? '' : `<div class="box tr"><div class="lbl">${esc(t.will)} · ${esc(L[tl].name)}</div><div class="tx" lang="${tl}">${C.trans ? esc(C.trans) : C.err ? esc(C.err) : `<span class="dots">${esc(t.trans)}</span>`}</div></div>
      ${S.back && C.trans ? `<div class="box bk"><div class="lbl">🔁 ${esc(t.back)}</div><div class="tx" lang="${lang}">${C.back ? esc(C.back) : '<span class="dots"></span>'}</div></div>` : ''}`}`;
    acts.innerHTML = C.editing
      ? `<button class="main" data-a="done">✓ ${esc(t.done)}</button>`
      : `<button class="main" data-a="confirm" ${C.trans && !C.busy ? '' : 'disabled'}>✅ ${esc(t.confirm)}</button><button data-a="edit">⌨️ ${esc(t.edit)}</button><button data-a="redo">🎤 ${esc(t.redo)}</button>`;
    if (C.editing) { const ed = $('#ed'); ed.focus(); ed.setSelectionRange(ed.value.length, ed.value.length); }
  } else if (C.phase === 'show') {
    const m = C.last;
    st.innerHTML = `<div class="shown" lang="${m.tgt}">${esc(m.trans)}</div><div class="orig"><div class="lbl">${esc(t.orig)} · ${esc(L[m.src].name)}</div><div lang="${m.src}">${esc(m.text)}</div></div>`;
    acts.innerHTML = `<button class="main" data-a="reply">${MIC}<span>${esc(t.reply)}</span></button><button data-a="again">🔊 ${esc(t.again)}</button><button data-a="slow">🐢 ${esc(t.slow)}</button><button data-a="zoom">🔍 ${esc(t.zoom)}</button>`;
  }
}
function paintLive() {
  const el = $('#stage .live'); if (!el) return;
  el.innerHTML = `${esc(C.text)} <span class="int">${esc(C.live)}</span>${C.text || C.live ? '' : '<span class="int dots"></span>'}`;
  const secs = Math.floor((Date.now() - live.t0) / 1000);
  const tm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const pause = live.mode === 'sr' && (C.text || C.live) && Date.now() - live.last > 1500;
  $('#rstat').innerHTML = `<span class="recdot"></span> ${tm}` + (live.mode === 'rec' ? ' · gravando (motor offline: o texto aparece ao tocar em Parar)' : pause ? ' · pausa… continuo ouvindo' : ' · ouvindo');
  $('#stage').scrollTop = 1e9;
}
function setPhase(p) { C.phase = p; render(); }
function reset() { C.tok++; C.text = ''; C.live = ''; C.trans = ''; C.back = ''; C.err = ''; C.editing = false; C.busy = false; }

// Começar a falar: voz ao vivo (Android) se possível; senão, motor próprio (Whisper)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let srFail = false; // nesta sessão a voz ao vivo não funcionou: vai direto para o motor próprio
// Estado da captura. A mensagem SÓ termina quando a pessoa toca em Parar:
// pausas, silêncio e sessões que o Android fecha sozinho são religadas automaticamente.
const live = { on: false, mode: '', r: null, active: false, base: '', fin: '', int: '', got: false, err: '', fails: 0, t0: 0, last: 0, tick: null, again: null };
const FATAL = new Set(['not-allowed', 'service-not-allowed', 'language-not-supported', 'audio-capture']);

// Diagnóstico da voz (Ajustes): guarda os últimos avisos do Android
const diag = store.get('diag', []);
function log(msg) { diag.unshift(new Date().toLocaleTimeString('pt-BR') + ' · ' + msg); diag.length = Math.min(diag.length, 40); store.set('diag', diag); }

const join = (...p) => p.map((x) => (x || '').trim()).filter(Boolean).join(' ');
// Junta dois trechos sem repetir palavras que o Android às vezes devolve de novo ao religar
function ov(a, b) {
  a = (a || '').trim(); b = (b || '').trim();
  if (!a) return b; if (!b) return a;
  const wa = a.split(/\s+/), wb = b.split(/\s+/), n = (w) => w.toLowerCase().replace(/[.,!?;:]/g, '');
  if (b.toLowerCase().startsWith(a.toLowerCase())) return b;
  for (let k = Math.min(12, wa.length, wb.length); k > 0; k--) {
    if (wa.slice(-k).map(n).join(' ') === wb.slice(0, k).map(n).join(' ')) return [...wa, ...wb.slice(k)].join(' ');
  }
  return a + ' ' + b;
}

function startListen() {
  if (!S.ready) { $('#setup').classList.add('on'); return; }
  speechSynthesis?.cancel(); reset();
  Object.assign(live, { on: true, base: '', fin: '', int: '', got: false, err: '', fails: 0, t0: Date.now(), last: Date.now() });
  clearInterval(live.tick); live.tick = setInterval(() => C.phase === 'listen' && paintLive(), 500);
  navigator.vibrate?.(30);
  if (SR && S.live && !srFail) startSR(); else startRec(false);
}
function stopListen() {
  live.on = false; clearTimeout(live.again); navigator.vibrate?.(20);
  if (live.mode === 'rec') return stopRec();
  if (live.active) { try { live.r.stop(); return; } catch {} }
  finishListen();
}
function startSR() {
  live.mode = 'sr'; setPhase('listen');
  const make = () => {
    const r = live.r = new SR();
    r.lang = L[sideLang(C.turn)].tts; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
    r.onresult = (e) => {
      live.got = true; live.fails = 0; live.last = Date.now();
      let fin = '', int = '';
      for (const res of e.results) {
        const t = res[0].transcript;
        if (res.isFinal) fin = fin && t.toLowerCase().trim().startsWith(fin.toLowerCase()) ? t.trim() : ov(fin, t);
        else int += t + ' ';
      }
      live.fin = fin; live.int = int.trim();
      C.text = ov(live.base, fin); C.live = live.int; paintLive();
    };
    r.onerror = (e) => { live.err = e.error; if (e.error !== 'no-speech') log('aviso do Android: ' + e.error); };
    r.onend = () => {
      live.active = false;
      live.base = ov(live.base, join(live.fin, live.int)); live.fin = ''; live.int = '';
      C.text = live.base; C.live = '';
      const err = live.err; live.err = '';
      if (!live.on) return live.mode === 'sr' ? finishListen() : undefined;
      if (FATAL.has(err)) { log('voz ao vivo indisponível (' + err + '): passando para o motor offline'); return toRec(); }
      if (err && err !== 'no-speech' && err !== 'aborted') live.fails++;
      if (live.fails >= 4) { log('voz ao vivo falhou 4 vezes seguidas: passando para o motor offline'); return toRec(); }
      log('sessão fechada pelo Android' + (err ? ' (' + err + ')' : '') + ': religando');
      live.again = setTimeout(() => { if (!live.on) return; try { make(); } catch (e) { log('não religou: ' + e.message); toRec(); } }, 150 + live.fails * 400);
      paintLive();
    };
    r.start(); live.active = true;
  };
  try { make(); } catch (e) { log('voz ao vivo não iniciou: ' + e.message); toRec(); }
}
// Troca para o motor offline sem perder o que já foi dito
function toRec() {
  srFail = true;
  toast(C.text ? 'Voz ao vivo caiu. Continue falando: o motor offline segue gravando.' : 'Voz ao vivo indisponível. Usando o motor offline: o texto aparece ao tocar em Parar.');
  startRec(true);
}
function finishListen() {
  clearInterval(live.tick); live.mode = '';
  const text = join(C.text, C.live);
  if (!text) { toast(T[sideLang(C.turn)].heard); setPhase('idle'); return; }
  goReview(text, true);
}

// Motor próprio (Whisper): grava e transcreve quando a pessoa toca em Parar
const rec = { mr: null, stream: null, timer: null, prefix: '' };
async function startRec(append) {
  live.mode = 'rec'; rec.prefix = append ? C.text : '';
  try {
    rec.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) { live.on = false; clearInterval(live.tick); toast('Libere o microfone para o app nas permissões do Chrome'); setPhase(rec.prefix ? 'review' : 'idle'); return; }
  if (!live.on) { rec.stream.getTracks().forEach((t) => t.stop()); return; }
  const chunks = [];
  const mr = rec.mr = new MediaRecorder(rec.stream);
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  mr.onstop = () => onAudio(new Blob(chunks, { type: mr.mimeType }));
  mr.start();
  rec.timer = setTimeout(() => { toast('Limite de 5 minutos por mensagem'); stopListen(); }, 300000);
  setPhase('listen');
}
function stopRec() {
  clearTimeout(rec.timer); clearInterval(live.tick);
  if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop();
  rec.stream?.getTracks().forEach((t) => t.stop());
  rec.mr = null; live.mode = '';
  if (C.phase === 'listen') setPhase('proc');
}
async function decode16k(blob) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    return buf.getChannelData(0).slice();
  } finally { ctx.close(); }
}
const HALLU = /^(\s*(obrigad[oa]|thank you|thanks for watching|продолжение следует|субтитры|字幕|謝謝觀看|you)[.!…\s]*)$/i;
async function onAudio(blob) {
  const lang = sideLang(C.turn); const tok = C.tok; const prefix = rec.prefix;
  try {
    const audio = await decode16k(blob);
    let rms = 0; for (let i = 0; i < audio.length; i += 4) rms += audio[i] * audio[i];
    rms = Math.sqrt(rms / (audio.length / 4));
    let text = '';
    if (audio.length >= 16000 * 0.4 && rms >= 0.004) text = await call({ type: 'asr', audio, lang, asrModel: S.asr }, [audio.buffer]);
    if (HALLU.test(text)) text = '';
    if (tok !== C.tok) return;
    text = ov(prefix, text);
    if (!text) throw new Error('quiet');
    goReview(text, true);
  } catch (e) {
    if (tok !== C.tok) return;
    toast(e.message === 'quiet' ? T[lang].heard : 'Erro: ' + e.message); setPhase('idle');
  }
}

// ---------- Glossário de bordo, pontuação e números ----------
const GLOSS_PADRAO = `# Glossário de bordo — uma regra por linha. Linhas com # são comentários.
# "ouvido -> correto": corrige o que o reconhecimento de voz costuma errar.
# "português = inglês": tradução fixa (vale nos dois sentidos).
prática gem -> praticagem
bom bordo -> bombordo
passa diço -> passadiço
convés = deck
bombordo = port side
boreste = starboard
proa = bow
popa = stern
casa de máquinas = engine room
praça de máquinas = engine room
passadiço = bridge
porão = cargo hold
tanque de lastro = ballast tank
lastro = ballast
praticagem = pilotage
prático = pilot
escada de prático = pilot ladder
escada de portaló = accommodation ladder
rebocador = tugboat
atracação = berthing
desatracação = unberthing
cabo de amarração = mooring line
amarração = mooring
âncora = anchor
guincho = winch
molinete = windlass
guindaste = crane
colete salva-vidas = life jacket
baleeira = lifeboat
balsa salva-vidas = life raft
ponto de encontro = muster station
exercício de abandono = abandon ship drill
homem ao mar = man overboard
permissão de trabalho = work permit
trabalho a quente = hot work
espaço confinado = confined space
bloqueio e etiquetagem = lockout tagout
óleo combustível = fuel oil
abastecimento de combustível = bunkering
derramamento de óleo = oil spill
vazamento = leak
imediato = chief officer
comandante = captain
chefe de máquinas = chief engineer
contramestre = bosun
quarto de serviço = watch
EPI = PPE`;
let GL = { fix: [], terms: [] };
const reW = (t) => new RegExp('(?<![\\p{L}\\p{N}])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '(?![\\p{L}\\p{N}])', 'giu');
function parseGloss() {
  GL = { fix: [], terms: [] };
  for (const raw of (S.gloss || '').split('\n')) {
    const l = raw.trim(); if (!l || l.startsWith('#')) continue;
    let m;
    if ((m = l.split('->')).length === 2 && m[0].trim() && m[1].trim()) GL.fix.push([reW(m[0].trim()), m[1].trim()]);
    else if ((m = l.split('=')).length === 2 && m[0].trim() && m[1].trim()) GL.terms.push({ pt: m[0].trim(), en: m[1].trim() });
  }
  // termos mais longos primeiro ("escada de prático" antes de "prático")
  GL.terms.sort((a, b) => b.pt.length - a.pt.length);
}
// Tradução fixa: troca o termo pelo equivalente antes de mandar ao motor (o motor mantém a palavra)
function lockTerms(text, src, tgt) {
  const from = src === 'pt' && tgt === 'en' ? 'pt' : src === 'en' && tgt === 'pt' ? 'en' : null;
  if (!from) return text;
  const to = from === 'pt' ? 'en' : 'pt';
  const list = [...GL.terms].sort((a, b) => b[from].length - a[from].length);
  for (const t of list) text = text.replace(reW(t[from]), t[to]);
  return text;
}
const NUM_PT = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100 };
const NW = Object.keys(NUM_PT).sort((a, b) => b.length - a.length).join('|');
const NUM_RE = `((?:${NW})(?:\\s+e\\s+(?:${NW}))?)`;
const numVal = (w) => w.toLowerCase().split(/\s+e\s+/).reduce((a, x) => a + NUM_PT[x], 0);
const UNIT = 'horas?|minutos?|segundos?|graus?|metros?|nós|toneladas?|litros?|bar|quilos?|quilômetros?|milhas?|pés|dias?|pessoas?|por\\s+cento';
const PLACE = 'tanque|porão|bomba|gerador|motor|escotilha|camarote|cabine|baleeira|convés|deck|nível|setor|compartimento|guindaste';
function polish(text, lang) {
  let t = (text || '').replace(/\s+/g, ' ').trim();
  for (const [re, to] of GL.fix) t = t.replace(re, to);
  if (lang === 'pt') {
    t = t.replace(new RegExp(`(?<![\\p{L}])${NUM_RE}\\s+(${UNIT})(?![\\p{L}])`, 'giu'), (_, n, u) => numVal(n) + ' ' + u);
    t = t.replace(new RegExp(`(?<![\\p{L}])(${PLACE})\\s+${NUM_RE}(?![\\p{L}])`, 'giu'), (_, p, n) => p + ' ' + numVal(n));
    t = t.replace(/(\d)\s*por\s+cento/giu, '$1%');
  }
  if (!t) return t;
  t = t[0].toLocaleUpperCase(L[lang]?.tts) + t.slice(1);
  if (lang !== 'zh' && !/[.!?…:;]$/.test(t)) t += '.';
  return t;
}

// Conferir: traduz e, se ligado, traduz de volta para checar o sentido
function goReview(text, fix) { C.text = fix ? polish(text, sideLang(C.turn)) : text; C.editing = false; setPhase('review'); doTranslate(); }
async function doTranslate() {
  const tok = ++C.tok; const src = sideLang(C.turn), tgt = sideLang(otherSide(C.turn));
  C.trans = ''; C.back = ''; C.err = ''; C.busy = true; render();
  try {
    const tr = src === tgt ? C.text : await call({ type: 'translate', text: lockTerms(C.text, src, tgt), src, tgt });
    if (tok !== C.tok) return;
    C.trans = tr; render();
    if (S.back && src !== tgt) {
      const bk = await call({ type: 'translate', text: lockTerms(tr, tgt, src), src: tgt, tgt: src });
      if (tok !== C.tok) return;
      C.back = bk;
    }
  } catch (e) { if (tok !== C.tok) return; C.err = 'Erro: ' + e.message; }
  C.busy = false; render();
}
function confirmMsg() {
  if (!C.trans || C.busy) return;
  const m = { id: Date.now() + '', who: C.turn, text: C.text, trans: C.trans, back: C.back, src: sideLang(C.turn), tgt: sideLang(otherSide(C.turn)), time: Date.now() };
  S.conv.push(m); if (S.conv.length > 40) S.conv.shift();
  saveHist(m); C.last = m; setPhase('show');
  if (S.speak) say(m.trans, m.tgt);
}
function onAct(a) {
  const m = C.last;
  if (a === 'speak') startListen();
  else if (a === 'stop') stopListen();
  else if (a === 'type') { speechSynthesis?.cancel(); reset(); C.editing = true; setPhase('review'); }
  else if (a === 'edit') { C.tok++; C.busy = false; C.editing = true; render(); }
  else if (a === 'done') { const v = ($('#ed')?.value || '').trim(); if (!v) { reset(); setPhase('idle'); } else goReview(v, false); }
  else if (a === 'redo') { reset(); startListen(); }
  else if (a === 'confirm') confirmMsg();
  else if (a === 'again') say(m.trans, m.tgt);
  else if (a === 'slow') say(m.trans, m.tgt, 0.7);
  else if (a === 'zoom') { bigCur = { text: m.trans, lang: m.tgt }; $('#big-pt').textContent = m.text; $('#big-tr').textContent = m.trans; $('#big-tr').lang = m.tgt; $('#big').classList.add('on'); }
  else if (a === 'reply') { speechSynthesis?.cancel(); C.turn = otherSide(m.who); reset(); startListen(); }
}
function swapTurn() {
  speechSynthesis?.cancel();
  const was = live.on; live.on = false; clearTimeout(live.again); clearInterval(live.tick);
  if (was) { reset(); const m = live.mode; live.mode = ''; if (m === 'rec') stopRec(); else { try { live.r.abort(); } catch {} } }
  C.turn = otherSide(viewer()); reset(); setPhase('idle');
}

// Teste da voz ao vivo (para conferir em modo avião antes de embarcar)
function testLive() {
  if (!SR) { toast('Este navegador não tem voz ao vivo. O app vai usar o motor offline.'); return; }
  const r = new SR(); r.lang = L[S.me].tts; r.interimResults = false;
  let ok = false;
  toast('Fale uma frase curta agora…');
  r.onresult = (e) => { ok = true; toast('Funcionou: "' + e.results[0][0].transcript + '"'); };
  r.onerror = (e) => { ok = true; toast(e.error === 'no-speech' ? 'Não ouvi nada, tente de novo.' : 'Não funcionou (' + e.error + '). Baixe o idioma offline no Gboard; sem isso o app usa o motor offline.'); };
  r.onend = () => { if (!ok) toast('Não ouvi nada, tente de novo.'); };
  try { r.start(); srFail = false; } catch (e) { toast('Não funcionou: ' + e.message); }
}

// ---------- Voz (texto -> fala) ----------
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
function say(text, lang, rate) {
  if (!window.speechSynthesis || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = L[lang].tts; u.rate = rate || parseFloat(S.rate);
  const v = voices.find((x) => x.lang.replace('_', '-').toLowerCase() === u.lang.toLowerCase() && x.localService)
    || voices.find((x) => x.lang.toLowerCase().startsWith(lang));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

// ---------- Histórico ----------
function saveHist(m) {
  S.hist.unshift({ t: m.time, who: m.who, src: m.src, tgt: m.tgt, o: m.text, x: m.trans });
  S.hist = S.hist.slice(0, 500); store.set('hist', S.hist); renderHist();
}
const fmt = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
function renderHist() {
  $('#h-list').innerHTML = S.hist.length ? S.hist.map((h) => `<div class="hi"><div class="t">${fmt(h.t)} · ${h.who === 'me' ? 'Você' : 'Outra pessoa'} · ${esc(L[h.src]?.pt || '')} → ${esc(L[h.tgt]?.pt || '')}</div><div class="o">${esc(h.o)}</div><div class="x" lang="${esc(h.tgt)}">${esc(h.x)}</div></div>`).join('') : '<p class="sub">Nenhuma conversa ainda.</p>';
}
function histText() {
  return 'TRADUTOR DE BORDO — histórico\n\n' + [...S.hist].reverse().map((h) => `[${fmt(h.t)}] ${h.who === 'me' ? 'Você' : 'Outra pessoa'} (${L[h.src]?.pt}):\n${h.o}\n→ (${L[h.tgt]?.pt}) ${h.x}`).join('\n\n');
}

let bigCur = null;
// ---------- Frases prontas ----------
const IDX = { pt: 0, en: 1, zh: 2, ru: 3, uk: 4, el: 5 };
function renderPhr() {
  const lang = $('#phr-lang').value;
  $('#phr-cats').innerHTML = PHRASES.map((c, i) => `<button class="chip ${i === S.phrCat ? 'on' : ''}" data-cat="${i}">${esc(c.c)}</button>`).join('');
  $('#phr-list').innerHTML = PHRASES[S.phrCat].p.map((p, i) => `<button class="ph" data-ph="${i}"><span class="pt">${esc(p[0])}</span><span class="tr" lang="${lang}">${esc(p[IDX[lang]])}</span></button>`).join('');
}
function openBig(i) {
  const lang = $('#phr-lang').value; const p = PHRASES[S.phrCat].p[i];
  bigCur = { text: p[IDX[lang]], lang };
  $('#big-pt').textContent = p[0]; $('#big-tr').textContent = p[IDX[lang]]; $('#big-tr').lang = lang;
  $('#big').classList.add('on');
  if (S.speak) say(bigCur.text, lang);
}

// ---------- Eventos ----------
function bind() {
  $$('nav button').forEach((b) => b.addEventListener('click', () => {
    $$('nav button').forEach((x) => x.classList.toggle('on', x === b));
    $$('.view').forEach((v) => v.classList.toggle('on', v.id === b.dataset.v));
  }));
  $('#acts').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) onAct(b.dataset.a); });
  $('#swap').addEventListener('click', swapTurn);
  $('#lang-me').addEventListener('change', (e) => { S.me = e.target.value; store.set('me', S.me); reset(); setPhase('idle'); });
  $('#lang-other').addEventListener('change', (e) => { S.other = e.target.value; store.set('other', S.other); fillSelects(); reset(); setPhase('idle'); });
  // Frases
  $('#phr-lang').addEventListener('change', renderPhr);
  $('#phr-cats').addEventListener('click', (e) => { const c = e.target.closest('[data-cat]'); if (c) { S.phrCat = +c.dataset.cat; renderPhr(); } });
  $('#phr-list').addEventListener('click', (e) => { const p = e.target.closest('[data-ph]'); if (p) openBig(+p.dataset.ph); });
  $('#big-say').addEventListener('click', () => bigCur && say(bigCur.text, bigCur.lang));
  $('#big-close').addEventListener('click', () => { $('#big').classList.remove('on'); speechSynthesis?.cancel(); });
  // Histórico
  $('#h-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(histText()); toast('Histórico copiado'); } catch { toast('Não foi possível copiar'); } });
  $('#h-share').addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Histórico de tradução', text: histText() }); } catch {} }
    else $('#h-copy').click();
  });
  let armed = false;
  $('#h-clear').addEventListener('click', (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toque de novo para apagar'; setTimeout(() => { armed = false; e.target.textContent = 'Apagar'; }, 3000); return; }
    S.hist = []; store.set('hist', []); renderHist(); armed = false; e.target.textContent = 'Apagar'; toast('Histórico apagado');
  });
  // Ajustes
  $('#s-speak').checked = S.speak; $('#s-live').checked = S.live; $('#s-back').checked = S.back; $('#s-rate').value = S.rate; $('#s-asr').value = S.asr;
  $('#s-speak').addEventListener('change', (e) => { S.speak = e.target.checked; store.set('speak', S.speak); });
  $('#s-live').addEventListener('change', (e) => { S.live = e.target.checked; store.set('live', S.live); srFail = false; });
  $('#s-back').addEventListener('change', (e) => { S.back = e.target.checked; store.set('back', S.back); });
  $('#t-live').addEventListener('click', testLive);
  $('#g-text').value = S.gloss;
  $('#g-save').addEventListener('click', () => { S.gloss = $('#g-text').value; store.set('gloss', S.gloss); parseGloss(); toast('Glossário salvo: ' + GL.fix.length + ' correções e ' + GL.terms.length + ' termos'); });
  $('#g-reset').addEventListener('click', () => { $('#g-text').value = GLOSS_PADRAO; toast('Padrão restaurado. Toque em Salvar para usar.'); });
  const paintDiag = () => { $('#d-list').textContent = diag.length ? diag.join('\n') : 'Nenhum aviso registrado.'; };
  $('#d-clear').addEventListener('click', () => { diag.length = 0; store.set('diag', diag); paintDiag(); });
  $$('nav button').forEach((b) => b.addEventListener('click', () => b.dataset.v === 'v-set' && paintDiag()));
  $('#s-rate').addEventListener('change', (e) => { S.rate = e.target.value; store.set('rate', S.rate); say('Velocidade da fala ajustada', 'pt'); });
  $('#s-asr').addEventListener('change', (e) => {
    S.asr = e.target.value; store.set('asr', S.asr);
    if (navigator.onLine) { toast('Baixando o novo motor de voz…'); startWorker().postMessage({ type: 'load', asrModel: S.asr }); }
    else toast('Conecte no Wi-Fi para baixar este motor de voz');
  });
  $('#e-voices').addEventListener('click', () => {
    loadVoices();
    const have = LANGS.map((l) => `${L[l].pt}: ${voices.some((v) => v.lang.toLowerCase().startsWith(l)) ? 'ok' : 'falta'}`).join(' · ');
    toast(have);
  });
  let delArmed = false;
  $('#e-del').addEventListener('click', async (e) => {
    if (!delArmed) { delArmed = true; e.target.textContent = 'Toque de novo para confirmar'; setTimeout(() => { delArmed = false; e.target.textContent = 'Apagar motor'; }, 3000); return; }
    try { await caches.delete('transformers-cache'); } catch {}
    S.ready = false; store.set('ready', false); worker?.terminate(); worker = null;
    setStatus('Motor não baixado', 'warn'); render(); engineInfo(); toast('Motor apagado');
    delArmed = false; e.target.textContent = 'Apagar motor';
  });
  // Setup
  $('#dl').addEventListener('click', loadEngine);
  $('#skip').addEventListener('click', () => { $('#setup').classList.remove('on'); $$('nav button')[1].click(); });
  // Instalar app
  let deferred;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('#install').hidden = false; });
  $('#install').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#install').hidden = true; });
  window.addEventListener('online', () => !S.ready && setStatus('Motor não baixado', 'warn'));
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
}

// ---------- Service worker (offline + modo rápido multi-thread) ----------
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then(() => {
    if (!window.crossOriginIsolated && navigator.serviceWorker.controller && !sessionStorage.getItem('tb.reloaded')) {
      sessionStorage.setItem('tb.reloaded', '1'); location.reload();
    }
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!window.crossOriginIsolated && !sessionStorage.getItem('tb.reloaded')) { sessionStorage.setItem('tb.reloaded', '1'); location.reload(); }
  });
}

// ---------- Início ----------
S.gloss = store.get('gloss', null) ?? GLOSS_PADRAO; parseGloss();
fillSelects(); bind(); render(); renderPhr(); renderHist(); engineInfo(); registerSW();
if (S.ready) { setStatus('Ligando motor…'); startWorker().postMessage({ type: 'load', asrModel: S.asr }); }
else { setStatus('Motor não baixado', 'warn'); $('#setup').classList.add('on'); }
window.__tb = { detectLang };
})();
