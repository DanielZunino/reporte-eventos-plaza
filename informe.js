/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#af293a', az2: '#c05866', na: '#f28c28', na2: '#d57b23', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#f9eeef';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'PLAZA PROPIEDADES';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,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SqnBaknyYvLkyfPnz1+0aNFVL+j7fmdn557de86eO2uMSafTAFAqlYIgyGQys2bNmjNnztSpU4eeOBYgEJYwDJ988skhPxOGYTqdzufz6XR69erVEyZMGPKhAGDr1q1Hjhx57LHHbr311gTftb9VCksbN26MoqhcLg/N/q211o4bN+7b3/52rUpTS08//bS11hjDzGpQz4lbbrllwYIFs2bNuiZw/+hHPzp//vyECRMee+yx5ubmqy+i5UuXLj333HNufmrnwff9IAh8358xY8aCBQva29tLpZJblCGps7Nz//797tmHE5jlcnnDhg0LFyysBWjtjjpx4sR777137Ngxd50EA0qpXC63YMGCRYsWNTU1DSnZBja+EKoN9vbn+MPVu9s7ZkNE1trZs2dPnz49iiIn5pLPlMvlixcvfvjhh6+++qoxZsGCBUMucxRFjs+99tprBw8eBIDbb7990qRJbn/39fUVi8UPP/xw9+7d+/fvv/fee5cuXTpY1jt558RxFEWtra133HFHHQth5nK5/NFHH50+fXrjxo1r1qyZNm1a/cYmcv+6F4NvWESQ0BhjjEHE5cuXB0FARHW/5eS4A8dgfYOI3KaNomjp0qXjxo2La9qQFgqFrq6uw4cPHz58ePXq1StWrLiqrhWGYRAEu3fvvnLlSnNz8+XLlz/44IOlS5eWy+UR4AgADmQiMmHChHnz5tUxgu7u7o+Of7Rz586TJ0/edddds2fPruNfCbycCCoWi3Pnzp0yZcpw4Gbm6dOnD34Wd7XLly8///zzzLx06dKJEyfm8/kEAydOnPjoo4/efffdgwcPPvjgg9OnTxcW0jQateS6gjazZ8+eNWuWMYaQanekMcbzvP3797/66qt79uyZO3fukJsEEaMoeu211/bt2zd//vyVK1e2trYmJSfdhl64cOH777+/devWt956y/f9BQsWjKyiaK3nz5uPAzMLnRZx++23v/nmmwcOHDh06FBHR8dVu4yObJzdeeedo1S6hpMS8+fPr2Ox7u+nTp167bXX3nzzzXQ6vWTJkpGfNwiCYrF4oPMAIq5cufLtt9/ev3//9OnTM5nM6O9n8eLFg8X9XXfdtWvXri1btrz22mv5fH7SpEkjSCql1K233lp7neGeeshJ7uzsLBQK999//5133pkwUKfJdHR0LF68ePv27efOnnMShhTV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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#f9eeef', 'ANTES', p.a], [C.na, '#fef4ea', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#fef4ea'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#f9eeef'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#f9eeef']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
