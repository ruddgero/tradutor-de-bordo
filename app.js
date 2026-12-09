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
  other: store.get('other', 'auto'),
  lastOther: store.get('lastOther', 'en'),
  speak: store.get('speak', true),
  face: store.get('face', false),
  rate: store.get('rate', '1'),
  asr: store.get('asr', 'Xenova/whisper-base'),
  ready: store.get('ready', false),
  conv: [],
  hist: store.get('hist', []),
  phrCat: 0,
};
const targetOther = () => (S.other === 'auto' ? S.lastOther : S.other);

// ---------- Utilidades de UI ----------
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function setStatus(txt, cls) { const p = $('#status'); p.textContent = txt; p.className = 'pill ' + (cls || ''); }
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const sideLang = (side) => (side === 'me' ? S.me : targetOther());

function fillSelects() {
  const opts = (auto) => (auto ? '<option value="auto">Detectar automático</option>' : '') + LANGS.map((l) => `<option value="${l}">${esc(L[l].name)}${l === 'pt' ? '' : ' · ' + L[l].pt}</option>`).join('');
  $('#lang-me').innerHTML = opts(false); $('#lang-me').value = S.me;
  $('#lang-other').innerHTML = opts(true); $('#lang-other').value = S.other;
  $('#phr-lang').innerHTML = LANGS.filter((l) => l !== 'pt').map((l) => `<option value="${l}">${esc(L[l].name)} · ${L[l].pt}</option>`).join('');
  $('#phr-lang').value = targetOther() === 'pt' ? 'en' : targetOther();
}

function paintSides() {
  for (const side of ['me', 'other']) {
    const lang = sideLang(side);
    const b = $('#mic-' + side);
    const recording = rec.side === side;
    b.classList.toggle('rec', recording);
    b.innerHTML = MIC + '<span>' + esc(recording ? L[lang].stop : (side === 'me' ? 'Falar' : L[lang].talk)) + '</span>';
    b.disabled = !S.ready || (rec.side && !recording);
    $('#i-' + side).placeholder = side === 'me' ? 'Digite em ' + L[S.me].pt : L[lang].type;
  }
  $('#det-other').textContent = S.other === 'auto' ? 'Detectado: ' + L[S.lastOther].pt : '';
  $('#v-conv').classList.toggle('face', S.face);
}

function renderConv() {
  for (const side of ['me', 'other']) {
    const box = $('#m-' + side);
    if (!S.conv.length) {
      box.innerHTML = `<div class="empty">${esc(L[sideLang(side)].empty)}</div>`;
      continue;
    }
    box.innerHTML = S.conv.map((m) => {
      if (m.who === side) {
        return `<div class="b sent">${esc(m.text || '')}${m.pending && !m.text ? '<span class="dots">Ouvindo</span>' : ''}
          ${side === 'me' && m.trans ? `<div class="meta"><button data-check="${m.id}">Conferir</button></div>` : ''}
          ${side === 'me' && m.back ? `<div class="back">Volta: ${esc(m.back)}</div>` : ''}</div>`;
      }
      if (m.pending || !m.trans) return `<div class="b recv pending"><span class="dots">${m.err ? '' : '···'}</span>${m.err ? esc(m.err) : ''}</div>`;
      return `<div class="b recv" lang="${m.tgt}">${esc(m.trans)}<div class="meta"><button data-say="${m.id}">Ouvir</button><span>${esc(L[m.src].name)} → ${esc(L[m.tgt].name)}</span></div></div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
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
      setStatus('Offline pronto', 'ok'); paintSides(); engineInfo();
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
function busy() { $('#busy').textContent = pend.size ? 'Processando…' : ''; }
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

// ---------- Gravação de áudio ----------
const rec = { side: null, mr: null, chunks: [], stream: null, timer: null, t0: 0 };
async function toggleRec(side) {
  if (!S.ready) { $('#setup').classList.add('on'); return; }
  if (rec.side === side) return stopRec();
  if (rec.side) return;
  try {
    speechSynthesis?.cancel();
    rec.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) { toast('Libere o microfone para o app nas permissões do Chrome'); return; }
  const chunks = []; rec.side = side; rec.t0 = Date.now();
  const mr = rec.mr = new MediaRecorder(rec.stream);
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  mr.onstop = () => onAudio(side, new Blob(chunks, { type: mr.mimeType }));
  rec.mr.start();
  rec.timer = setTimeout(stopRec, 30000);
  navigator.vibrate?.(30);
  paintSides();
}
function stopRec() {
  clearTimeout(rec.timer);
  if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop();
  rec.stream?.getTracks().forEach((t) => t.stop());
  rec.side = null; navigator.vibrate?.(20); paintSides();
}
async function decode16k(blob) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    return buf.getChannelData(0).slice();
  } finally { ctx.close(); }
}
const HALLU = /^(\s*(obrigad[oa]|thank you|thanks for watching|продолжение следует|субтитры|字幕|謝謝觀看|you)[.!…\s]*)$/i;

async function onAudio(side, blob) {
  const m = newMsg(side);
  try {
    const audio = await decode16k(blob);
    let rms = 0; for (let i = 0; i < audio.length; i += 4) rms += audio[i] * audio[i];
    rms = Math.sqrt(rms / (audio.length / 4));
    if (audio.length < 16000 * 0.4 || rms < 0.004) throw new Error('quiet');
    const hint = side === 'me' ? S.me : (S.other === 'auto' ? null : S.other);
    const text = await call({ type: 'asr', audio, lang: hint, asrModel: S.asr }, [audio.buffer]);
    if (!text || HALLU.test(text)) throw new Error('quiet');
    m.text = text; renderConv();
    await translateMsg(m);
  } catch (e) {
    m.pending = false;
    if (e.message === 'quiet') { S.conv = S.conv.filter((x) => x !== m); toast(side === 'me' ? 'Não ouvi nada. Fale mais perto do celular.' : L[sideLang(side)].heard); }
    else { m.err = 'Erro: ' + e.message; }
    renderConv();
  }
}
function newMsg(who) {
  const m = { id: Date.now() + '' + Math.random().toString(36).slice(2, 6), who, text: '', trans: '', pending: true, time: Date.now() };
  S.conv.push(m); if (S.conv.length > 40) S.conv.shift();
  renderConv(); return m;
}
async function translateMsg(m) {
  if (m.who === 'me') {
    m.src = S.me === 'auto' ? detectLang(m.text) || 'pt' : S.me;
    m.tgt = targetOther();
  } else {
    m.src = S.other === 'auto' ? detectLang(m.text) || S.lastOther : S.other;
    if (S.other === 'auto' && m.src !== S.me) { S.lastOther = m.src; store.set('lastOther', m.src); paintSides(); }
    m.tgt = S.me;
  }
  if (m.src === m.tgt) { m.trans = m.text; }
  else { m.trans = await call({ type: 'translate', text: m.text, src: m.src, tgt: m.tgt }); }
  m.pending = false; renderConv();
  saveHist(m);
  if (S.speak) say(m.trans, m.tgt);
}
async function sendText(side) {
  const inp = $('#i-' + side); const text = inp.value.trim();
  if (!text) return;
  if (!S.ready) { $('#setup').classList.add('on'); return; }
  inp.value = '';
  const m = newMsg(side); m.text = text; renderConv();
  try { await translateMsg(m); } catch (e) { m.pending = false; m.err = 'Erro: ' + e.message; renderConv(); }
}

// ---------- Voz (texto -> fala) ----------
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
function say(text, lang) {
  if (!window.speechSynthesis || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = L[lang].tts; u.rate = parseFloat(S.rate);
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

// ---------- Frases prontas ----------
const IDX = { pt: 0, en: 1, zh: 2, ru: 3, uk: 4, el: 5 };
function renderPhr() {
  const lang = $('#phr-lang').value;
  $('#phr-cats').innerHTML = PHRASES.map((c, i) => `<button class="chip ${i === S.phrCat ? 'on' : ''}" data-cat="${i}">${esc(c.c)}</button>`).join('');
  $('#phr-list').innerHTML = PHRASES[S.phrCat].p.map((p, i) => `<button class="ph" data-ph="${i}"><span class="pt">${esc(p[0])}</span><span class="tr" lang="${lang}">${esc(p[IDX[lang]])}</span></button>`).join('');
}
let bigCur = null;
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
  $('#mic-me').addEventListener('click', () => toggleRec('me'));
  $('#mic-other').addEventListener('click', () => toggleRec('other'));
  $$('[data-kbd]').forEach((b) => b.addEventListener('click', () => {
    const f = $('#f-' + b.dataset.kbd); f.classList.toggle('on'); if (f.classList.contains('on')) f.querySelector('input').focus();
  }));
  ['me', 'other'].forEach((s) => $('#f-' + s).addEventListener('submit', (e) => { e.preventDefault(); sendText(s); }));
  $('#lang-me').addEventListener('change', (e) => { S.me = e.target.value; store.set('me', S.me); paintSides(); renderConv(); });
  $('#lang-other').addEventListener('change', (e) => {
    S.other = e.target.value; store.set('other', S.other);
    if (S.other !== 'auto') { S.lastOther = S.other; store.set('lastOther', S.other); }
    paintSides(); renderConv(); fillSelects();
  });
  $('#face').addEventListener('click', () => { S.face = !S.face; store.set('face', S.face); $('#s-face').checked = S.face; paintSides(); });
  $('#clear').addEventListener('click', () => { S.conv = []; renderConv(); });
  $('#v-conv').addEventListener('click', async (e) => {
    const sayId = e.target.closest('[data-say]')?.dataset.say;
    const chk = e.target.closest('[data-check]')?.dataset.check;
    if (sayId) { const m = S.conv.find((x) => x.id === sayId); m && say(m.trans, m.tgt); }
    if (chk) {
      const m = S.conv.find((x) => x.id === chk); if (!m) return;
      e.target.disabled = true; e.target.textContent = 'Conferindo…';
      try { m.back = await call({ type: 'translate', text: m.trans, src: m.tgt, tgt: m.src }); } catch (er) { m.back = 'não foi possível conferir'; }
      renderConv();
    }
  });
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
  $('#s-speak').checked = S.speak; $('#s-face').checked = S.face; $('#s-rate').value = S.rate; $('#s-asr').value = S.asr;
  $('#s-speak').addEventListener('change', (e) => { S.speak = e.target.checked; store.set('speak', S.speak); });
  $('#s-face').addEventListener('change', (e) => { S.face = e.target.checked; store.set('face', S.face); paintSides(); });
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
    setStatus('Motor não baixado', 'warn'); paintSides(); engineInfo(); toast('Motor apagado');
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
fillSelects(); bind(); paintSides(); renderConv(); renderPhr(); renderHist(); engineInfo(); registerSW();
if (S.ready) { setStatus('Ligando motor…'); startWorker().postMessage({ type: 'load', asrModel: S.asr }); }
else { setStatus('Motor não baixado', 'warn'); $('#setup').classList.add('on'); }
window.__tb = { detectLang };
})();
