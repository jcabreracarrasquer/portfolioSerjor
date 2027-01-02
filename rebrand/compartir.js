/* Genera las imágenes que salen al compartir un enlace (1200x630), una por proyecto y otra para el inicio, en assets/web/og.
   Uso: node rebrand/compartir.js  ·  Repetir al cambiar la portada, la tipografía, el logo o la primera pieza de un proyecto. Necesita Edge */
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'assets/web/og');
const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const read = s => vm.runInNewContext(s.slice(s.indexOf('/* ── CONTENIDO ── */'), s.indexOf('/* ── APERTURA CON SCROLL ── */')) + ';({ catalog, works })');
const goat = src.match(/id="home"[\s\S]*?<path d="([^"]+)"/)[1], url = f => 'file:///' + path.join(ROOT, f).replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/').replace('%3A', ':');
const cards = ({ catalog, works }, dir) => Object.entries(works).map(([id, w]) => { const [f, , , film] = w.shots[0]; return { id:dir + id, title:catalog[id][0], lead:w.lead, img:url(w.base + (film && film.poster ? film.poster : f)) }; });
const list = [{ id:'inicio' }, ...cards(read(src), ''), ...cards(read(require('./ingles.js').traducir(src).src), 'en/')];      // las inglesas, en og/en

const draw = async (list, room, goat, cover) => {
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(u); i.src = u; }), bg = await load(room), out = [];
  for (const p of list) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 630; x.imageSmoothingQuality = 'high';
    const font = (w, s) => { x.font = `${w} ${s}px system-ui`; x.letterSpacing = (w > 600 ? -.03*s : 0) + 'px'; };
    const wrap = (t, max) => { const lines = ['']; for (const w of t.split(' ')) { const n = lines.at(-1) ? lines.at(-1) + ' ' + w : w; if (x.measureText(n).width > max && lines.at(-1)) lines.push(w); else lines[lines.length-1] = n; } return lines; };
    const logo = (X, Y, w, line) => { x.save(); x.translate(X, Y); x.scale(w/1328, w/1328); x.translate(-46, -89); x.lineWidth = line; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#f7f0e6'; x.stroke(new Path2D(goat)); x.restore(); };
    const s = 1200/bg.width*1.12; x.drawImage(bg, (1200 - bg.width*s)/2, 630 - bg.height*s, bg.width*s, bg.height*s);
    x.fillStyle = p.img ? 'rgba(28,18,11,.5)' : 'rgba(28,18,11,.12)'; x.fillRect(0, 0, 1200, 630); x.fillStyle = '#f7f0e6'; x.textBaseline = 'alphabetic';
    if (!p.img) { const f = await load(cover), H = 1200*f.height/f.width; x.drawImage(f, 0, 315 - H*.497, 1200, H); }
    else {
      const i = await load(p.img), k = Math.min(500/i.width, 510/i.height), w = i.width*k, h = i.height*k, X = 1130 - w, Y = (630 - h)/2;
      x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 50; x.shadowOffsetY = 22; x.fillStyle = '#1c120b'; x.fillRect(X, Y, w, h); x.restore(); x.drawImage(i, X, Y, w, h);
      const max = X - 70 - 50; let size = 96, t; do { size -= 4; font(700, size); t = wrap(p.title, max); } while (size > 40 && (t.length > 2 || t.some(l => x.measureText(l).width > max)));
      font(400, 30); const l = wrap(p.lead, Math.min(max, 480)), H = t.length*size + 24 + l.length*42; let y = (630 - H)/2 + size*.8;
      font(700, size); for (const v of t) { x.fillText(v, 70, y); y += size; } y += 24 - size*.8 + 30; font(400, 30); for (const v of l) { x.fillText(v, 70, y); y += 42; }
      logo(70, 60, 62, 44); font(600, 24); x.fillText('Jorge Cabrera', 150, 92);
    }
    out.push(p.id + '|' + c.toDataURL('image/jpeg', .84).split(',')[1]);
  }
  return out;
};
const tmp = path.join(os.tmpdir(), 'compartir.html');
fs.writeFileSync(tmp, `<meta charset="utf-8"><body><script>(${draw})(${JSON.stringify(list)}, ${JSON.stringify(url('rebrand/assets/web/habitacion.webp'))}, ${JSON.stringify(goat)}, ${JSON.stringify(url('rebrand/assets/web/portada.webp'))}).then(a => document.body.textContent = '@@' + a.join('@@') + '@@', e => document.body.textContent = 'ERROR ' + e)</script>`);
const dom = cp.execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--user-data-dir=' + path.join(os.tmpdir(), 'compartir-perfil'), '--virtual-time-budget=20000', '--dump-dom', 'file:///' + tmp.replace(/\\/g, '/')], { maxBuffer:3e8, timeout:60000 }).toString();
const parts = dom.split('@@').slice(1, -1);
if (parts.length !== list.length) { console.error('✗ ' + dom.slice(-300)); process.exit(1); }
fs.mkdirSync(path.join(OUT, 'en'), { recursive:true });
for (const p of parts) { const [id, data] = p.split('|'); fs.writeFileSync(path.join(OUT, id + '.jpg'), Buffer.from(data, 'base64')); }
console.log(`✓ ${parts.length} imágenes para compartir`);
