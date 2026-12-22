(() => {
'use strict';
const $ = id => document.getElementById(id);
const RUTA = 'assets/divertoons/';
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const espera = ms => new Promise(r => setTimeout(r, ms));
const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Avance: solo en este aparato ---------- */
const LLAVE = 'divertoons';
const NUEVO = { rondas: 0, paginas: 1, idioma: 'ambos', mudo: false };
let av = { ...NUEVO };
try { av = { ...NUEVO, ...JSON.parse(localStorage.getItem(LLAVE) || '{}') }; } catch (e) { /* sin memoria se juega igual */ }
const guarda = () => { try { localStorage.setItem(LLAVE, JSON.stringify(av)); } catch (e) { /* nada */ } };

/* ---------- Dibujos ---------- */
const L = 'stroke="#023A5B" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"';
const DIBUJO = {
  pelota: c => `<circle cx="100" cy="100" r="82" fill="${c}"/><path d="M30 60Q100 110 170 60M30 142Q100 96 170 142" fill="none" stroke="#fff" stroke-width="13"/><circle cx="100" cy="100" r="82" fill="none" ${L}/>`,
  taza: c => `<path d="M138 78C190 66 196 142 134 142" fill="none" stroke="#023A5B" stroke-width="32"/><path d="M138 78C190 66 196 142 134 142" fill="none" stroke="${c}" stroke-width="14"/><path d="M26 50H146V136Q146 174 108 174H64Q26 174 26 136Z" fill="${c}" ${L}/><ellipse cx="86" cy="50" rx="60" ry="16" fill="#fff" ${L}/>`,
  zapato: c => `<path d="M22 58Q46 74 78 56L112 94Q176 100 180 144H20Q12 100 22 58Z" fill="${c}" ${L}/><path d="M16 142H184V152Q184 168 168 168H32Q16 168 16 152Z" fill="#fff" ${L}/><path d="M88 96L104 78M104 110L120 92" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`,
  globo: c => `<path d="M100 146Q84 164 100 174T100 196" fill="none" ${L}/><path d="M100 10C146 10 164 44 164 74C164 110 130 134 100 134C70 134 36 110 36 74C36 44 54 10 100 10Z" fill="${c}" ${L}/><path d="M88 150L100 132L112 150Z" fill="${c}" ${L}/><path d="M62 72Q62 42 86 34" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`,
  libro: c => `<path d="M30 40Q30 22 48 22H168V146H48Q30 146 30 162Z" fill="${c}" ${L}/><path d="M168 146V178H48Q30 178 30 162T48 146Z" fill="#fff" ${L}/><path d="M66 58H134M66 84H114" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`,
  pez: c => `<path d="M136 100L186 56V144Z" fill="${c}" ${L}/><path d="M14 100C36 46 110 40 148 100C110 160 36 154 14 100Z" fill="${c}" ${L}/><path d="M92 74Q108 100 92 126" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="54" cy="88" r="13" fill="#fff" stroke="#023A5B" stroke-width="5"/><circle cx="52" cy="89" r="5" fill="#023A5B"/>`
};
const parte = id => { const [c, k] = id.split('-'); return [COSAS[c], COLORES[k], c, k]; };
const dibuja = id => { const [, k, c] = parte(id); return `<svg viewBox="0 0 200 200" aria-hidden="true">${DIBUJO[c](k.pinta)}</svg>`; };
const nombre = (id, l) => { const [c, k] = parte(id); return l === 'es' ? `${c.g === 'f' ? 'la' : 'el'} ${c.es} ${k[c.g]}` : `the ${k.en} ${c.en}`; };
const ese = (id, l) => l === 'es' ? `${parte(id)[0].g === 'f' ? 'Esa' : 'Ese'} es ${nombre(id, 'es')}.` : `That’s ${nombre(id, 'en')}.`;
const tengo = (id, l) => l === 'es' ? `¡Ya ${parte(id)[0].g === 'f' ? 'la' : 'lo'} tengo!` : 'Got it!';

/* ---------- Voz ---------- */
const audio = new Audio(); audio.preload = 'auto';
const TONO = { sol: 1.15, muni: .95, xhan: 1.5 }, PASO = { sol: 1, muni: .85, xhan: .95 };
let turno = 0;               // cada frase nueva o cambio de pantalla cancela la anterior
let corta = null;            // termina la frase que está sonando
const calla = () => { turno++; if (corta) corta(); };
function vozDe(l) {          // solo voces que viven en el aparato: el texto no sale a internet
  if (!('speechSynthesis' in window)) return null;
  const v = speechSynthesis.getVoices().filter(x => x.localService && x.lang.toLowerCase().replace('_', '-').startsWith(l));
  const gusta = l === 'es' ? ['es-us', 'es-mx'] : ['en-us'];
  return v.sort((a, b) => gusta.includes(b.lang.toLowerCase().replace('_', '-')) - gusta.includes(a.lang.toLowerCase().replace('_', '-')))[0] || null;
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();
const seOye = (q, l, t) => !av.mudo && (!!VOCES[`${q}|${l}|${t}`] || !!vozDe(l));
function di(q, l, t) {
  if (corta) corta();
  return new Promise(res => {
    let fin = false, reloj = 0;
    const cierra = () => { if (fin) return; fin = true; clearTimeout(reloj); audio.onended = audio.onerror = null; audio.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); corta = null; res(); };
    corta = cierra;
    const leer = Math.min(6000, 900 + t.length * 45);
    if (av.mudo) { reloj = setTimeout(cierra, leer); return; }
    const mp3 = VOCES[`${q}|${l}|${t}`];
    if (mp3) {
      audio.src = RUTA + 'voz/' + mp3; audio.onended = cierra; audio.onerror = () => { reloj = setTimeout(cierra, leer); };
      const p = audio.play(); if (p) p.catch(() => { if (!fin) reloj = setTimeout(cierra, leer); });
      reloj = setTimeout(cierra, 15000); return;
    }
    const v = vozDe(l);
    if (!v) { reloj = setTimeout(cierra, leer); return; }
    const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.pitch = TONO[q]; u.rate = PASO[q];
    u.onend = cierra; u.onerror = cierra; speechSynthesis.speak(u);
    reloj = setTimeout(cierra, 2500 + t.length * 130);
  });
}

/* ---------- Pantallas ---------- */
const PANTALLAS = ['portada', 'juego', 'giro', 'final', 'cuento', 'pregunta', 'adultos'];
let actual = 'portada';
function ve(p) {
  calla(); clearTimeout(quietud); actual = p;
  PANTALLAS.forEach(x => { $(x).hidden = x !== p; });
  $('volver').hidden = p === 'portada' || p === 'giro';
  $('sonido').hidden = p === 'giro' || p === 'pregunta' || p === 'adultos';
  $(p).scrollTop = 0; $(p).tabIndex = -1; $(p).focus({ preventScroll: true });
  if (p === 'juego') empieza(); else if (p === 'cuento') cuento(paginaInicial()); else if (p === 'pregunta') pregunta(); else if (p === 'adultos') adultos('es');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) { pideCuento = null; ve(b.dataset.ir); } });
$('volver').addEventListener('click', () => ve('portada'));
$('sonido').addEventListener('click', () => { av.mudo = !av.mudo; guarda(); if (av.mudo && corta) corta(); sonido(); if (actual === 'juego') globo(); });
const sonido = () => { $('sonido').setAttribute('aria-pressed', av.mudo); $('sonido').setAttribute('aria-label', av.mudo ? 'Poner sonido / Sound on' : 'Silenciar / Mute'); };
$('hola-xhan').addEventListener('click', async () => {
  const s = ++turno; brinca($('hola-xhan'));
  const ls = av.idioma === 'ambos' ? ['es', 'en'] : [av.idioma];
  for (const l of ls) { await di('xhan', l, FRASES.hola[l]); if (s !== turno) return; }
});
const brinca = el => { el.classList.remove('brinca'); void el.offsetWidth; el.classList.add('brinca'); };

/* ---------- El recado ---------- */
let R, fase, orden, paso, fallas, traducido, listo, quietud = 0, primera;
const idioma = () => av.idioma === 'ambos' ? (fase === 'dia' ? 'es' : 'en') : av.idioma;
const quien = () => fase === 'dia' ? 'sol' : 'muni';
const pedido = () => orden[paso];
const frase = () => PIDE[quien()][idioma()](nombre(pedido(), idioma()));

function empieza() {
  R = RONDAS[av.rondas % RONDAS.length]; fase = 'dia'; orden = R.pide.slice(); paso = 0; primera = av.rondas === 0;
  $('juego').classList.remove('noc'); $('quien-img').src = RUTA + 'img/solovino.webp';
  $('lugares').innerHTML = orden.map(() => '<div class="lugar"></div>').join(''); $('lugares').hidden = false;
  abre(FRASES.empieza[idioma()]);
}
function deNoche() {
  fase = 'noche'; orden = mezcla(R.pide); paso = 0;
  $('juego').classList.add('noc'); $('quien-img').src = RUTA + 'img/muni.svg'; $('lugares').hidden = true;
  reparte(mezcla([...R.pide, R.demas]));
  abre(FRASES.noche[idioma()]);
}
function cosasDia() {        // una por pedir y tres que confunden, sin repetir lo que ya se llevó
  const p = pedido(), cosa = p.split('-')[0], otras = R.otras.filter(x => x !== p);
  const faltan = R.pide.slice(paso + 1);
  const cerca = paso === 0 ? [] : otras.filter(x => x.split('-')[0] === cosa);
  const resto = mezcla([...faltan, ...otras.filter(x => !cerca.includes(x) && (paso > 0 || x.split('-')[0] !== cosa))]);
  return mezcla([p, ...[...cerca, ...resto].slice(0, 3)]);
}
function reparte(ids) {
  $('cosas').innerHTML = ids.map(id => `<button class="cosa" type="button" data-id="${id}" aria-label="${nombre(id, idioma())}">${dibuja(id)}</button>`).join('');
}
async function abre(antes) {
  const s = ++turno; fallas = 0; traducido = false; listo = true;
  if (fase === 'dia') reparte(cosasDia());
  globo();
  if (antes) {
    xhan(antes);
    if (fase === 'noche' || primera) { await di('xhan', idioma(), antes); if (s !== turno) return; }
  }
  await repite();
}
function globo() {
  const l = traducido ? (idioma() === 'es' ? 'en' : 'es') : idioma();
  const conDibujo = fase === 'dia' || fallas > 0 || !seOye(quien(), idioma(), frase());
  $('globo-dibujo').innerHTML = conDibujo ? dibuja(pedido()) : '<div class="falta" aria-hidden="true">?</div>';
  $('globo-texto').textContent = nombre(pedido(), l); $('globo-texto').lang = l;
  $('traduce').textContent = l === 'es' ? 'In English' : 'En español'; $('traduce').hidden = av.idioma !== 'ambos';
}
async function repite() {
  const s = ++turno; clearTimeout(quietud); brinca($('quien-img'));
  await di(quien(), idioma(), frase());
  if (s !== turno) return;
  if (primera && fase === 'dia' && paso === 0) senala();   // la primera vez se enseña con el ejemplo
  quietud = setTimeout(() => { if (actual === 'juego' && listo) { fallas = Math.max(fallas, 1); globo(); senala(); repite(); } }, 12000);
}
function senala() { const b = $('cosas').querySelector(`[data-id="${pedido()}"]`); if (b) { b.classList.remove('mira'); void b.offsetWidth; b.classList.add('mira'); } }
const xhan = t => { $('xhan-dice').textContent = t; $('xhan-dice').lang = idioma(); };

$('quien').addEventListener('click', () => { if (listo) repite(); });
$('traduce').addEventListener('click', async () => {
  if (!listo) return;
  traducido = !traducido; globo(); clearTimeout(quietud);
  const s = ++turno, l = $('globo-texto').lang;
  await di('xhan', l, nombre(pedido(), l)); if (s === turno) quietud = setTimeout(() => listo && actual === 'juego' && repite(), 12000);
});
$('cosas').addEventListener('click', async e => {
  const b = e.target.closest('.cosa'); if (!b || !listo) return;
  const id = b.dataset.id; clearTimeout(quietud);
  if (id !== pedido()) {
    const s = ++turno; fallas++;
    b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
    xhan(ese(id, idioma())); globo(); if (fallas > 1) senala();
    await di('xhan', idioma(), ese(id, idioma()));
    if (s === turno) repite();
    return;
  }
  listo = false; const s = ++turno;
  b.classList.remove('mira');
  const t = fase === 'dia' ? tengo(id, idioma()) : FRASES.gracias[idioma()];
  const meta = fase === 'dia' ? $('lugares').children[paso] : $('quien');
  if (fase === 'dia') xhan(t);
  const voz = di(fase === 'dia' ? 'xhan' : 'muni', idioma(), t);
  await vuela(b, meta);
  if (s !== turno) return;
  if (fase === 'dia') { meta.innerHTML = dibuja(id); meta.classList.add('lleno'); brinca($('xhan-juego')); } else brinca($('quien-img'));
  await Promise.all([voz, espera(350)]);
  if (s !== turno) return;
  paso++;
  if (paso < orden.length) { if (fase === 'noche') xhan(''); abre(''); return; }
  if (fase === 'dia') giro(); else termina();
});
async function vuela(b, meta) {
  const de = b.querySelector('svg').getBoundingClientRect(), a = meta.getBoundingClientRect();
  b.classList.add('ya');
  if (quieto.matches) return;
  const f = document.createElement('div'); f.className = 'vuela'; f.innerHTML = b.innerHTML;
  Object.assign(f.style, { left: de.left + 'px', top: de.top + 'px', width: de.width + 'px', height: de.height + 'px' });
  document.body.append(f);
  const k = Math.min(1, Math.max(44, Math.min(a.width, a.height) * .8) / de.width);
  const x = a.left + a.width / 2 - de.left - de.width / 2, y = a.top + a.height / 2 - de.top - de.height / 2;
  try { await f.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px) scale(${k})` }], { duration: 520, easing: 'ease-in-out' }).finished; } catch (e) { /* nada */ }
  f.remove();
}
async function giro() {
  ve('giro'); const s = turno; await espera(quieto.matches ? 1500 : 3000);
  if (s !== turno || actual !== 'giro') return;
  PANTALLAS.forEach(x => { $(x).hidden = x !== 'juego'; }); actual = 'juego'; $('volver').hidden = $('sonido').hidden = false; deNoche();
}

/* ---------- Final ---------- */
async function termina() {
  const antes = av.paginas; av.rondas++; av.paginas = Math.min(CUENTO.length, av.paginas + 1); guarda();
  const nueva = av.paginas > antes;
  pideCuento = nueva ? av.paginas - 1 : 0;
  const ids = R.pide; ve('final');
  $('vc-es').textContent = nueva ? 'Lo que pasó después' : 'Oír el cuento'; $('vc-en').textContent = nueva ? 'What happened next' : 'Hear the story';
  $('aprendidas').innerHTML = ids.map(id => `<button class="palabra" type="button" data-id="${id}">${dibuja(id)}${av.idioma !== 'en' ? `<span lang="es">${nombre(id, 'es')}</span>` : ''}${av.idioma !== 'es' ? `<span lang="en">${nombre(id, 'en')}</span>` : ''}</button>`).join('');
  const k = parte(ids[0])[1]; $('casa').textContent = av.idioma === 'en' ? `At home: what can you see that’s ${k.en}?` : `En casa: ¿qué ves de color ${k.m}?`;
  const s = turno;
  for (const [q, l] of av.idioma === 'ambos' ? [['sol', 'es'], ['muni', 'en']] : [['sol', av.idioma]]) { await di(q, l, FRASES.llego[l]); if (s !== turno) return; }
}
$('aprendidas').addEventListener('click', async e => {
  const b = e.target.closest('.palabra'); if (!b) return; const s = ++turno; brinca(b);
  for (const l of av.idioma === 'ambos' ? ['es', 'en'] : [av.idioma]) { await di('xhan', l, nombre(b.dataset.id, l)); if (s !== turno) return; }
});
$('ver-cuento').addEventListener('click', () => ve('cuento'));

/* ---------- Cuento ---------- */
let pagina = 0, pideCuento = null;
const paginaInicial = () => pideCuento == null ? 0 : pideCuento;
const I = (n, c, st = '') => `<img class="${c}" style="${st}" src="${RUTA}img/${n}" alt="">`;
const EST = (x, y, w) => I('estrella.svg', 'e-est', `left:${x}%;top:${y}%;width:${w}px`);
const ESCENAS = [
  ['#FFCD0A', () => I('solovino.webp', 'e-gran')],
  ['#FF9400', () => I('xhan.svg', 'e-gran') + I('sobre.svg', 'e-sobre')],
  ['#023A5B', () => EST(9, 30, 26) + EST(84, 48, 30) + EST(14, 74, 18) + EST(78, 28, 18) + I('muni.svg', 'e-gran') + I('sobre.svg', 'e-sobre')],
  ['#FF9400', () => I('solovino.webp', 'e-gran') + EST(74, 58, 84)]
];
async function cuento(n) {
  pagina = n; const p = CUENTO[n], tope = av.paginas - 1;
  $('escena').style.background = ESCENAS[n][0]; $('escena').innerHTML = ESCENAS[n][1]();
  $('c-es').textContent = p.es; $('c-en').textContent = p.en; $('c-es').hidden = av.idioma === 'en'; $('c-en').hidden = av.idioma === 'es';
  $('c-num').textContent = av.idioma === 'en' ? `${n + 1} of ${CUENTO.length}` : `${n + 1} de ${CUENTO.length}`;
  $('c-antes').disabled = n === 0; $('c-sigue').hidden = n >= tope; $('c-juega').hidden = n < tope || n === CUENTO.length - 1;
  await lee();
}
async function lee() {
  const s = ++turno, p = CUENTO[pagina];
  for (const [q, l] of [['xhan', 'es'], ['muni', 'en']]) {
    if (av.idioma !== 'ambos' && av.idioma !== l) continue;
    $('c-' + l).classList.add('toca'); await di(q, l, p[l]); $('c-' + l).classList.remove('toca');
    if (s !== turno) return;
  }
}
$('c-antes').addEventListener('click', () => { calla(); cuento(pagina - 1); });
$('c-sigue').addEventListener('click', () => { calla(); cuento(pagina + 1); });
$('c-oir').addEventListener('click', () => { calla(); lee(); });

/* ---------- Para adultos ---------- */
let suma = 0;
function pregunta() {
  const a = 12 + Math.floor(Math.random() * 7), b = 6 + Math.floor(Math.random() * 3); suma = a * b;
  $('p-texto').textContent = `¿Cuánto es ${a} × ${b}? / What is ${a} × ${b}?`; $('p-resp').value = ''; $('p-aviso').textContent = '';
}
$('p-resp').addEventListener('input', () => { $('p-aviso').textContent = ''; });
$('p-forma').addEventListener('submit', e => {
  e.preventDefault(); if (Number($('p-resp').value.trim()) === suma) { $('p-resp').blur(); ve('adultos'); return; }
  pregunta(); $('p-aviso').textContent = 'Esa no es. Prueba con esta. / Not quite. Try this one.';
});
function adultos(l) {
  const t = ADULTOS[l], v = ['ambos', 'es', 'en'];
  $('papel').lang = l;
  $('papel').innerHTML = `<div><h1>${t.t}</h1></div><button class="chico" type="button" id="a-otro">${t.otro}</button><p>${t.intro}</p>
  <section><h2>${t.ap}</h2><p>${t.apT}</p></section>
  <fieldset><legend><h2>${t.id}</h2></legend>${v.map((x, i) => `<label for="i-${x}"><input type="radio" name="idioma" id="i-${x}" value="${x}" ${av.idioma === x ? 'checked' : ''}>${t.ops[i]}</label>`).join('')}</fieldset>
  <section id="privacidad"><h2>${t.pr}</h2>${t.prT}</section><button class="chico" type="button" id="a-borra">${t.borra}</button>
  <section><h2>${t.fu}</h2><p>${t.fuT}</p><div class="fuera">${[['YouTube', 'https://www.youtube.com/@Divertoonsmx'], ['Facebook', 'https://www.facebook.com/divertoonsmx'], ['TikTok', 'https://www.tiktok.com/@divertoonsmx']].map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div></section>`;
  $('a-otro').onclick = () => adultos(l === 'es' ? 'en' : 'es');
  $('a-borra').onclick = e => {
    const b = e.currentTarget;
    if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = t.seguro; return; }
    delete b.dataset.seguro; av = { ...NUEVO, idioma: av.idioma, mudo: av.mudo }; guarda(); b.textContent = t.borrado;
  };
}
$('papel').addEventListener('change', e => { if (e.target.name === 'idioma') { av.idioma = e.target.value; guarda(); } });

addEventListener('pagehide', calla);
document.addEventListener('visibilitychange', () => { if (document.hidden) { calla(); clearTimeout(quietud); } });
sonido();
})();
