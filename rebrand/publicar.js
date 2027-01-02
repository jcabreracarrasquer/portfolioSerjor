/* Monta la web final en ../dist a partir de rebrand/index.html: solo lo que se usa, con una página de verdad por sección y proyecto.
   Uso: node rebrand/publicar.js  ·  Vercel lo ejecuta solo en cada subida (vercel.json) */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const SITE = 'https://jcabreradesign.com', ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist');
const { traducir, sinTraducir, RUTAS } = require('./ingles.js');
const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const fail = m => { console.error('✗ ' + m); process.exit(1); };

/* el contenido se lee de la propia web */
const read = s => { const from = s.indexOf('/* ── CONTENIDO ── */'), to = s.indexOf('/* ── APERTURA CON SCROLL ── */');
  if (from < 0 || to < 0) fail('no encuentro el bloque CONTENIDO en index.html');
  return vm.runInNewContext(s.slice(from, to) + ';({ catalog, sides, works, titles, pages, jobs })'); };
const ES = read(src), { src:srcEn, faltas } = traducir(src), EN = read(srcEn), { sides, works } = ES;
faltas.push(...sinTraducir(ES, EN));
const piezas = c => JSON.stringify(Object.values(c.works).map(w => [w.base, w.thumbs, w.shots.map(x => [x[0], x[3]]), (w.all || []).map(x => x[0])]));
if (piezas(ES) !== piezas(EN)) fail('la versión en inglés ha cambiado el nombre de algún archivo (rebrand/ingles.js)');
if (faltas.length) { console.warn('⚠ versión en inglés (rebrand/ingles.js):\n  ' + faltas.join('\n  ')); if (!process.env.VERCEL) process.exitCode = 1; }      // en Vercel avisa, pero publica
const slugs = sides.flatMap(x => x.tracks), text = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const cut = (t, n = 158) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[,.;:]$/, '') + '…';

fs.rmSync(OUT, { recursive:true, force:true });
let bytes = 0;
const write = (file, data) => { const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive:true }); fs.writeFileSync(f, data); bytes += Buffer.byteLength(data); };
/* comprueba mayúsculas y tildes: en Windows da igual, en el servidor no */
const listed = {};
const copy = (file, as = file) => {
  const dir = path.dirname(file); listed[dir] ??= new Set(fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)) : []);
  if (!listed[dir].has(path.basename(file))) fail('falta el archivo ' + file);
  const data = fs.readFileSync(path.join(ROOT, file));
  if (data.length < 200 && data.toString().startsWith('version https://git-lfs')) fail(file + ' es una etiqueta de LFS, no el archivo');
  write(as, data);
};
/* los navegadores guardan las imágenes un día entero: cada carpeta lleva en su dirección una huella de lo que contiene, y así, si cambia una imagen, todo el mundo ve la nueva al momento */
const marca = files => { const h = crypto.createHash('sha1'); for (const f of [...files].sort()) h.update(path.basename(f)).update(fs.readFileSync(path.join(ROOT, f))); return h.digest('hex').slice(0, 8); };

/* archivos */
const WEB = 'rebrand/assets/web', carpeta = {};
for (const sub of ['', ...fs.readdirSync(path.join(ROOT, WEB), { withFileTypes:true }).filter(e => e.isDirectory()).map(e => e.name)]) {
  const dir = WEB + (sub && '/' + sub), files = [];
  (function ls(d) { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes:true })) e.isDirectory() ? sub && ls(d + '/' + e.name) : files.push(d + '/' + e.name); })(dir);
  carpeta[sub] = sub === 'og' ? 'og' : (sub || 'web') + '.' + marca(files);                     // las de compartir, con dirección fija: otras webs las guardan
  for (const f of files) copy(f, 'assets/web/' + carpeta[sub] + f.slice(dir.length));
}
for (const f of ['favicon-32.png', 'favicon.svg']) copy(WEB + '/' + f, 'assets/web/' + f);      // los usan las páginas de privacidad
const used = new Set();
for (const w of Object.values(works)) {
  for (const [f, , , film] of w.shots) used.add(w.base + (film && film.poster ? film.poster : f));
  for (const [f] of w.all || []) used.add(w.base + f + '.webp');
}
const bases = {};
for (const b of new Set(Object.values(works).map(w => w.base))) { const files = [...used].filter(f => f.startsWith(b)).map(f => f.slice(1)); bases[b] = b.slice(0, -1) + '.' + marca(files) + '/'; for (const f of files) copy(f, bases[b].slice(1) + f.slice(b.length - 1)); }
const direcciones = h => { for (const [b, c] of Object.entries(bases)) h = h.replaceAll(b, c); return h.replace(/\/rebrand\/assets\/web\/(?:([\w-]+)\/)?/g, (m, sub) => { if (sub && !carpeta[sub]) fail('no existe la carpeta ' + m); return '/assets/web/' + carpeta[sub || ''] + '/'; }); };

/* páginas: una pasada por idioma. La web en inglés vive en /en y es la misma, con los textos de ingles.js */
const all = [], LANGS = {
  es: { src, data:ES, base:'', ruta:s => s, locale:'es_ES', list:'Proyectos de diseño de Jorge Cabrera: ', exp:'Experiencia de Jorge Cabrera: ', hire:'Disponible para proyectos, colaboraciones y nuevas oportunidades.', who:'Digital designer en Zaragoza.' },
  en: { src:srcEn, data:EN, base:'/en', ruta:s => RUTAS[s], locale:'en_GB', list:'Design projects by Jorge Cabrera: ', exp:'Jorge Cabrera’s experience: ', hire:'Available for projects, collaborations and new opportunities.', who:'Digital designer based in Zaragoza, Spain.' }
};
const urlOf = (lang, section, slug) => { const L = LANGS[lang]; return (L.base + (section ? '/' + L.ruta(section) : '') + (slug ? '/' + slug : '')) || '/'; };
for (const [lang, L] of Object.entries(LANGS)) {
  const { catalog, works, titles, pages, jobs } = L.data, other = lang === 'es' ? 'en' : 'es', home = L.base || '/';
  const shell = direcciones(L.src).replace(/(["'`])#\/(?=\1)/g, '$1' + home).replace(/(["'`])#\//g, `$1${L.base}/`)
    .replace(`<html lang="${lang}"`, `<html lang="${lang}" data-real`).replace('<meta name="robots" content="noindex">\n', '');
  if (/["'`(]#\/|\/rebrand/.test(shell.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('quedan direcciones del prototipo sin convertir');
  if (/\/assets\/projects\/[^/.]+\//.test(shell)) fail('hay imágenes de proyectos sin huella en la dirección');
  if (!shell.includes(`<html lang="${lang}" data-real`) || /noindex/.test(shell)) fail('no he podido preparar la cabecera');
  const links = slugs.map(s => `<li><a href="${urlOf(lang, 'proyectos', s)}">${catalog[s][0]}</a></li>`).join('');
  const menu = Object.entries(titles).map(([s, t]) => `<li><a href="${urlOf(lang, s)}">${t}</a></li>`).join('');
  const page = ({ section, slug, title, desc, body, file, index = true }) => {
    const url = urlOf(lang, section, slug), abs = SITE + url, image = slug ? (L.base && 'en/') + slug : 'inicio', alt = l => SITE + urlOf(l, section, slug);
    if (!fs.existsSync(path.join(OUT, 'assets/web/og', image + '.jpg'))) fail('falta la imagen para compartir de ' + image + ' (node rebrand/compartir.js)');
    const head = `<title>${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">` + (index ? `
<link rel="canonical" href="${abs}">
<link rel="alternate" hreflang="es" href="${alt('es')}"><link rel="alternate" hreflang="en" href="${alt('en')}"><link rel="alternate" hreflang="x-default" href="${alt('es')}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Jorge Cabrera"><meta property="og:locale" content="${L.locale}"><meta property="og:locale:alternate" content="${LANGS[other].locale}">
<meta property="og:url" content="${abs}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/assets/web/og/${image}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script defer src="/_vercel/insights/script.js"></script>` : '\n<meta name="robots" content="noindex">');
    /* el mismo contenido en texto, para quien entre sin JavaScript y para los buscadores que no lo ejecutan */
    const plain = `<noscript><style>body>*:not(noscript){display:none!important}.nojs{max-width:640px;margin:0 auto;padding:64px 24px;color:#f7f0e6;font:16px/1.6 system-ui}.nojs a{color:inherit}.nojs h1{font-size:40px;line-height:1.1;margin-bottom:16px}.nojs p,.nojs ul{margin:0 0 16px}</style><div class="nojs">${body}<ul>${section === 'proyectos' ? links : menu}</ul></div></noscript>`;
    const flag = `href="${home}" id="lang" hidden`;
    const h = shell.replace(/<title>[\s\S]*?<meta name="description"[^>]*>/, () => head).replace(/<body[^>]*>/, m => m + '\n' + plain).replace(flag, `href="${urlOf(other, section, slug)}" id="lang"`);
    if (!h.includes(head) || !h.includes('class="nojs"') || h.includes(flag)) fail('no he podido preparar ' + url);
    if (index) all.push(url);
    write(file || (url === '/' ? 'index' : url.slice(1)) + '.html', h);
  };
  const HOME = L.src.match(/<title>([^<]+)/)[1], BIO = L.src.match(/<meta name="description" content="([^"]+)/)[1], about = pages['sobre-mi'].match(/<p>[\s\S]*?<\/p>/g);
  const add = (section, desc, body) => page({ section, title:`${titles[section]} — Jorge Cabrera`, desc, body:`<h1>${titles[section]}</h1>` + body });
  page({ title:HOME, desc:BIO, body:`<h1>Jorge Cabrera</h1><p>${BIO}</p>` });
  add('proyectos', cut(L.list + slugs.map(s => catalog[s][0]).join(', ') + '.'), '');
  add('sobre-mi', cut(text(about[0])), about.join(''));
  add('experiencia', cut(L.exp + jobs.map(j => `${j.role} (${j.where})`).join(', ') + '.'), jobs.map(j => `<p><b>${j.role}, ${j.where}</b><br>${j.when}. ${j.text}</p>`).join(''));
  add('contacto', L.hire + ' ' + L.who, `<p>${L.hire}</p><p><a href="https://www.linkedin.com/in/jorgecabreradesign">LinkedIn</a> · <a href="https://www.instagram.com/jcabreradesign/">Instagram</a></p>`);
  for (const s of slugs) {
    const w = works[s], long = w.about || w.phases.map(p => p.text).join(' ');
    page({ section:'proyectos', slug:s, title:`${catalog[s][0]} — Jorge Cabrera`, desc:cut(w.lead + ' ' + long), body:`<h1>${catalog[s][0]}</h1><p>${w.lead}</p><p>${long}</p><ul>${w.facts.map(([a, b]) => `<li>${a}: ${b}</li>`).join('')}</ul>` });
  }
  if (lang === 'es') page({ file:'404.html', title:'Página no encontrada — Jorge Cabrera', desc:'Esta página no existe.', index:false, body:'<h1>Esta página no existe</h1>' });
}
copy('rebrand/privacidad.html', 'privacidad.html'); copy('rebrand/privacidad-en.html', 'en/privacy.html');
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map(u => `<url><loc>${SITE + u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`✓ ${all.length} páginas, ${used.size} imágenes de proyectos, ${(bytes/1e6).toFixed(1)} MB en dist/`);
