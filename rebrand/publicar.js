/* Monta la web final en ../dist a partir de rebrand/index.html: solo lo que se usa, con una página de verdad por sección y proyecto.
   Uso: node rebrand/publicar.js  ·  Vercel lo ejecuta solo en cada subida (vercel.json) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SITE = 'https://jcabreradesign.com', ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist');
const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const fail = m => { console.error('✗ ' + m); process.exit(1); };

/* el contenido se lee de la propia web */
const from = src.indexOf('/* ── CONTENIDO ── */'), to = src.indexOf('/* ── APERTURA CON SCROLL ── */');
if (from < 0 || to < 0) fail('no encuentro el bloque CONTENIDO en index.html');
const { catalog, sides, works, titles, pages, jobs } = vm.runInNewContext(src.slice(from, to) + ';({ catalog, sides, works, titles, pages, jobs })');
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
const tree = (dir, as) => { for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes:true })) e.isDirectory() ? tree(dir+'/'+e.name, as+'/'+e.name) : copy(dir+'/'+e.name, as+'/'+e.name); };

/* archivos */
tree('rebrand/assets/web', 'assets/web');
const used = new Set();
for (const w of Object.values(works)) {
  for (const [f, , , film] of w.shots) used.add(w.base + (film && film.poster ? film.poster : f));
  for (const [f] of w.all || []) used.add(w.base + f + '.webp');
}
for (const f of used) copy(f.slice(1));

/* páginas */
const real = h => h.replace(/(["'`])#\//g, '$1/').replaceAll('/rebrand/assets/web/', '/assets/web/');
const shell = real(src).replace('<html lang="es">', '<html lang="es" data-real>').replace('<meta name="robots" content="noindex">\n', '');
if (/["'`(]#\/|\/rebrand/.test(shell.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('quedan direcciones del prototipo sin convertir');
if (!shell.includes('<html lang="es" data-real>') || /noindex/.test(shell)) fail('no he podido preparar la cabecera');
const links = slugs.map(s => `<li><a href="/proyectos/${s}">${catalog[s][0]}</a></li>`).join('');
const menu = Object.entries(titles).map(([s, t]) => `<li><a href="/${s}">${t}</a></li>`).join('');
const page = ({ url, title, desc, image, body, file, index = true }) => {
  const abs = SITE + url;
  if (!fs.existsSync(path.join(OUT, 'assets/web/og', image + '.jpg'))) fail('falta la imagen para compartir de ' + image + ' (node rebrand/compartir.js)');
  const head = `<title>${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">` + (index ? `
<link rel="canonical" href="${abs}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Jorge Cabrera"><meta property="og:locale" content="es_ES">
<meta property="og:url" content="${abs}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/assets/web/og/${image}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script defer src="/_vercel/insights/script.js"></script>` : '\n<meta name="robots" content="noindex">');
  /* el mismo contenido en texto, para quien entre sin JavaScript y para los buscadores que no lo ejecutan */
  const plain = `<noscript><style>body>*:not(noscript){display:none!important}.nojs{max-width:640px;margin:0 auto;padding:64px 24px;color:#f7f0e6;font:16px/1.6 system-ui}.nojs a{color:inherit}.nojs h1{font-size:40px;line-height:1.1;margin-bottom:16px}.nojs p,.nojs ul{margin:0 0 16px}</style><div class="nojs">${body}<ul>${url.startsWith('/proyectos') ? links : menu}</ul></div></noscript>`;
  const h = shell.replace(/<title>[\s\S]*?<meta name="description"[^>]*>/, () => head).replace(/<body[^>]*>/, m => m + '\n' + plain);
  if (!h.includes(head) || !h.includes('class="nojs"')) fail('no he podido preparar ' + url);
  write(file, h);
};
const HOME = src.match(/<title>([^<]+)/)[1], BIO = src.match(/<meta name="description" content="([^"]+)/)[1], all = [];
const add = p => { all.push(p.url); page(p); };
const about = pages['sobre-mi'].match(/<p>[\s\S]*?<\/p>/g);
add({ url:'/', file:'index.html', title:HOME, desc:BIO, image:'inicio', body:`<h1>Jorge Cabrera</h1><p>${BIO}</p>` });
add({ url:'/proyectos', file:'proyectos.html', title:'Proyectos — Jorge Cabrera', image:'inicio', desc:cut('Proyectos de diseño de Jorge Cabrera: ' + slugs.map(s => catalog[s][0]).join(', ') + '.'), body:'<h1>Proyectos</h1>' });
add({ url:'/sobre-mi', file:'sobre-mi.html', title:'Sobre mí — Jorge Cabrera', image:'inicio', desc:cut(text(about[0])), body:'<h1>Sobre mí</h1>' + about.join('') });
add({ url:'/experiencia', file:'experiencia.html', title:'Experiencia — Jorge Cabrera', image:'inicio', desc:cut('Experiencia de Jorge Cabrera: ' + jobs.map(j => `${j.role} (${j.where})`).join(', ') + '.'), body:'<h1>Experiencia</h1>' + jobs.map(j => `<p><b>${j.role}, ${j.where}</b><br>${j.when}. ${j.text}</p>`).join('') });
add({ url:'/contacto', file:'contacto.html', title:'Contacto — Jorge Cabrera', image:'inicio', desc:'Disponible para proyectos, colaboraciones y nuevas oportunidades. Digital designer en Zaragoza.',
  body:'<h1>Contacto</h1><p>Disponible para proyectos, colaboraciones y nuevas oportunidades.</p><p><a href="https://www.linkedin.com/in/jorgecabreradesign">LinkedIn</a> · <a href="https://www.instagram.com/jcabreradesign/">Instagram</a></p>' });
for (const s of slugs) {
  const w = works[s], long = w.about || w.phases.map(p => p.text).join(' ');
  add({ url:'/proyectos/'+s, file:`proyectos/${s}.html`, title:`${catalog[s][0]} — Jorge Cabrera`, desc:cut(w.lead + ' ' + long), image:s,
    body:`<h1>${catalog[s][0]}</h1><p>${w.lead}</p><p>${long}</p><ul>${w.facts.map(([a, b]) => `<li>${a}: ${b}</li>`).join('')}</ul>` });
}
page({ url:'/', file:'404.html', title:'Página no encontrada — Jorge Cabrera', desc:'Esta página no existe.', image:'inicio', index:false, body:'<h1>Esta página no existe</h1>' });
copy('rebrand/privacidad.html', 'privacidad.html');
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map(u => `<url><loc>${SITE + u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`✓ ${all.length} páginas, ${used.size} imágenes de proyectos, ${(bytes/1e6).toFixed(1)} MB en dist/`);
