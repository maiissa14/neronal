// Pont entre Neronal et Folio. Adresse : index.html?doc=<fichier Neronal>&name=<titre>. Même origine, aucun réseau.
import { importFiles } from './library.js';
import * as store from './store.js';

const q = new URLSearchParams(location.search);
const doc = q.get('doc');
const name = (q.get('name') || 'cours').replace(/\.pdf$/i, '');
const say = (type, more) => parent !== window && parent.postMessage({ lecteur: type, doc, ...more }, location.origin);
const wait = async (ok) => { for (let i = 0; i < 400 && !ok(); i++) await new Promise((r) => setTimeout(r, 50)); };

// les fichiers de Neronal : le PDF, et « marks_<doc> » (surlignages, signets, page) que ses sauvegardes emportent
const files = () => new Promise((ok, ko) => { const r = indexedDB.open('espace_files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
async function rec(key, value) {
  const db = await files();
  try {
    return await new Promise((ok, ko) => { const t = db.transaction('f', value ? 'readwrite' : 'readonly'), s = t.objectStore('f'), r = value ? s.put(value, key) : s.get(key); t.oncomplete = () => ok(r.result); t.onerror = () => ko(t.error); });
  } finally { db.close(); }
}

async function keep(meta) {
  const marks = [...(await store.getMarks(meta.id))];
  const d = { v: 1, at: Date.now(), bookmarks: meta.bookmarks || [], spread: meta.spread || 0, marks };
  const text = JSON.stringify([d.bookmarks, d.spread, marks]);
  if (text === meta.neronalKept) return false;
  meta.neronalAt = d.at;
  meta.neronalKept = text;
  await rec('marks_' + doc, { blob: new Blob([JSON.stringify(d)], { type: 'application/json' }), name: '', type: 'application/json' });
  await store.putBook(meta);
  return true;
}
async function bring(meta) {
  const r = await rec('marks_' + doc);
  if (!r) return;
  let d;
  try { d = JSON.parse(await r.blob.text()); } catch { return; }
  if (!d || !(d.at > (meta.neronalAt || 0))) return; // rien de plus récent que ce qui est ici
  for (const page of (await store.getMarks(meta.id)).keys()) await store.putMarks(meta.id, page, []);
  for (const [page, strokes] of d.marks || []) await store.putMarks(meta.id, page, strokes);
  meta.bookmarks = d.bookmarks || [];
  meta.spread = Math.max(0, Math.min(d.spread || 0, Math.ceil(meta.pages / 2)));
  meta.neronalAt = d.at;
  await store.putBook(meta);
}

async function run() {
  const app = window.folio;
  await wait(() => app && app.metas && app.shelf && app.reader && app.lighting && app.renderer);
  if (!doc) return;
  const r = await rec(doc);
  if (!r) throw new Error('Fichier introuvable');
  await wait(() => app.ui && app.lastT);
  let meta = app.metas.find((m) => m.neronal === doc);
  if (!meta) {
    const res = await importFiles([new File([r.blob], name + '.pdf', { type: 'application/pdf' })], app.metas);
    meta = res.added[0] || (res.known[0] && res.known[0].meta);
    if (!meta) throw new Error('PDF illisible');
    meta.neronal = doc;
    if (res.added[0]) { meta.title = name; if (/^(anonymous|unknown|user|admin.*)$/i.test(meta.author || '')) meta.author = ''; await store.linkFile(meta.id, doc); }
    await store.putBook(meta);
  }
  await bring(meta);
  await app.loadLibrary(meta.id);
  app.openBookById(meta.id);

  const closed = app.onReaderClosed.bind(app);
  app.onReaderClosed = async (entry) => {
    const next = app.pending;
    await closed(entry);
    const mine = app.metas.find((m) => m.id === entry.meta.id) || entry.meta;
    const changed = mine.neronal === doc ? await keep(mine).catch(() => false) : false;
    if (!next) say('ferme', { changed });
  };
  const save = () => { const m = app.reader.isOpen && app.reader.meta; if (m && m.neronal === doc) keep(m).then((c) => c && say('marques')).catch(() => {}); };
  document.addEventListener('visibilitychange', () => document.hidden && save());
  setInterval(save, 20000);
  await wait(() => app.reader.isOpen);
  say('ouvert');
}
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== parent || e.data !== 'fermer') return;
  const app = window.folio;
  if (app && app.reader && app.reader.isOpen) app.reader.close(); else say('ferme', {});
});
run().catch((e) => { console.error(e); say('erreur', { message: String((e && e.message) || e) }); });
