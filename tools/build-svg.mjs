#!/usr/bin/env node
// Genera los SVG animados del perfil a partir de data/perfil.json, con el diseño de albertolara.dev.
// Sin dependencias: node tools/build-svg.mjs [--comprobar]
// Cada pieza sale dos veces: assets/ (1000 de ancho) y assets/movil/ (440), que el README elige con <picture>.
// La base de cada dibujo es su estado final: quien no anime, o pida menos movimiento, lo ve completo.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const leer = (r) => readFileSync(join(raiz, r), 'utf8')
const D = JSON.parse(leer('data/perfil.json'))
const M = { ...JSON.parse(leer('tools/fuentes/metricas.json')), serif: JSON.parse(leer('tools/fuentes/georgia.json')) }
const ICO = JSON.parse(leer('tools/iconos.json'))
const RETRATO = JSON.parse(leer('tools/retrato.json'))
const COMPROBAR = process.argv.includes('--comprobar')
const captura = (n) => `data:image/webp;base64,${readFileSync(join(raiz, `tools/capturas/${n}.webp`)).toString('base64')}`

// Los colores de la web (app/(home)/v2.css)
const C = {
  sala: '#08090a', e1: '#0e1012', e2: '#16181b', e3: '#202327', papel: '#edeff2', ceniza: '#969ba3', ceniza2: '#7b8189',
  hoja: '#efebe3', tinta: '#0e1012', linea: 'rgba(255,255,255,.1)', amarillo: '#ffe14d', verde: '#3ddc97', azul: '#5b8cff'
}
const FUENTES = {
  inter: { css: "'Inter',system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif", cara: 'Inter', rango: '400 700' },
  mono: { css: "'Geist Mono',ui-monospace,Menlo,Consolas,monospace", cara: 'Geist Mono', rango: '400' },
  mano: { css: "'Caveat',cursive", cara: 'Caveat', rango: '600' },
  serif: { css: "Georgia,'Times New Roman',serif" }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n = (v) => +v.toFixed(1)

// Ancho real de un texto con las medidas de cada letra
function ancho (txt, size, { peso = 400, f = 'inter', ls = 0 } = {}) {
  const tabla = M[f][peso] ?? Object.values(M[f])[0]
  let u = 0
  for (const ch of txt) u += (tabla[ch] ?? 0.6) * size + ls
  return u
}
function envolver (txt, max, size, o = {}) {
  const lineas = []
  let linea = ''
  for (const p of txt.split(' ')) {
    const prueba = linea ? `${linea} ${p}` : p
    if (linea && ancho(prueba, size, o) > max) { lineas.push(linea); linea = p } else linea = prueba
  }
  return [...lineas, linea]
}
function texto (x, y, txt, size, { peso = 400, f = 'inter', color = C.papel, ls = 0, ancla, extra = '' } = {}) {
  return `<text x="${n(x)}" y="${n(y)}" font-size="${size}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${f !== 'inter' ? ` class="${f}"` : ''} fill="${color}"${ls ? ` letter-spacing="${n(ls)}"` : ''}${ancla ? ` text-anchor="${ancla}"` : ''}${extra}>${esc(txt)}</text>`
}
const parrafo = (x, y, lineas, size, alto, o) => lineas.map((l, i) => texto(x, y + i * alto, l, size, o)).join('')
const entra = (svg, s) => `<g class="ent" style="animation-delay:${s}s">${svg}</g>`
const marca = (id, x, y, lado) => {
  const m = ICO.marca[id]
  return `<path transform="translate(${n(x)} ${n(y)}) scale(${n(lado) / 24})" fill="${m.c === '#000000' ? C.papel : m.c}" d="${m.p}"/>`
}

function doc ({ w, h, titulo, desc, defs = '', css = '', cuerpo, fuentes = ['inter'], radio = 20 }) {
  const caras = fuentes.filter(k => FUENTES[k].cara).map(k =>
    `@font-face{font-family:'${FUENTES[k].cara}';font-weight:${FUENTES[k].rango};src:url("data:font/woff2;base64,${leer(`tools/fuentes/${k}.b64`).trim()}") format('woff2')}`).join('\n')
  const clases = fuentes.filter(k => k !== 'inter').map(k => `.${k}{font-family:${FUENTES[k].css}}`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(titulo)}</title>
<desc id="d">${esc(desc)}</desc>
<style>
${caras}
text{font-family:${FUENTES.inter.css};white-space:pre}${clases}
.ent{animation:ent .8s cubic-bezier(.23,1,.32,1) both}
@keyframes ent{from{opacity:0;transform:translateY(14px)}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><clipPath id="marco"><rect width="${w}" height="${h}" rx="${radio}"/></clipPath>
<pattern id="rejilla" width="88" height="88" patternUnits="userSpaceOnUse"><path d="M88 0H0V88" fill="none" stroke="#fff" stroke-opacity=".045"/></pattern>${defs}</defs>
<g clip-path="url(#marco)"><rect width="${w}" height="${h}" fill="${C.sala}"/>
${cuerpo}
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${radio}" fill="none" stroke="#fff" stroke-opacity=".12"/>
</svg>
`
}
const luz = (color, cx, cy, r) => ({
  defs: `<radialGradient id="luz"><stop stop-color="${color}" stop-opacity=".2"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
  svg: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#luz)"/>`
})

/* ---------------------------------------------------------------- portada */
// El retrato de puntos de la web: cada fila respira, y los colores se cruzan despacio
function retrato (x0, y0, alto) {
  const { paso, filas } = RETRATO
  const e = alto / (filas.length * paso)
  const p = paso * e
  const cuerpo = filas.map((fila, j) => {
    const niveles = {}
    for (const [i, nivel] of fila) (niveles[nivel] ??= []).push(i)
    const trazos = Object.entries(niveles).map(([nivel, xs]) =>
      `<path stroke-width="${n(p * 1.04 * nivel / 9)}" d="${xs.map(i => `M${n(x0 + (i + .5) * p)} ${n(y0 + (j + .5) * p)}h0`).join('')}"/>`).join('')
    return trazos && `<g class="fila" style="animation-delay:-${n(j * .16)}s">${trazos}</g>`
  }).join('')
  const grad = (id, a, b, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x0)}" y1="${n(y0)}" x2="${n(x0 + alto * .25)}" y2="${n(y0 + alto)}"><stop offset=".2" stop-color="${a}"/><stop offset=".56" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
  return {
    defs: `<g id="cara" fill="none" stroke-linecap="round">${cuerpo}</g>` + grad('g1', C.amarillo, C.verde, C.azul) + grad('g2', C.verde, C.azul, C.azul),
    svg: `<g class="aparece"><use href="#cara" stroke="url(#g1)"/><use href="#cara" stroke="url(#g2)" class="cruza" opacity="0"/></g>`,
    css: `.fila{animation:fila 5.5s ease-in-out infinite}@keyframes fila{0%,100%{transform:translateX(-1.6px)}50%{transform:translateX(1.6px)}}
.aparece{animation:aparece 1.6s ease-out .2s both}@keyframes aparece{from{opacity:0}}
.cruza{animation:cruza 12s ease-in-out infinite}@keyframes cruza{0%,100%{opacity:0}50%{opacity:.55}}`
  }
}

// Titular que sube palabra a palabra, con el punto amarillo al final
function titular (x, y, lineas, size, alto) {
  const o = { peso: 700, ls: -size * .045 }
  let i = 0
  let defs = ''
  const svg = lineas.map((linea, j) => {
    const base = y + j * alto
    defs += `<clipPath id="l${j}"><rect x="${x - 8}" y="${n(base - size * .95)}" width="1000" height="${n(size * 1.22)}"/></clipPath>`
    let cx = x
    const palabras = linea.split(' ').map((p) => {
      const s = `<g class="sube" style="animation-delay:${n(.15 + i++ * .07 + .001)}s">${texto(cx, base, p, size, o)}</g>`
      cx += ancho(`${p} `, size, o)
      return s
    }).join('')
    const punto = j === lineas.length - 1 ? `<g class="sube" style="animation-delay:.8s">${texto(cx - ancho(' ', size, o), base, '.', size, { ...o, color: C.amarillo })}</g>` : ''
    return `<g clip-path="url(#l${j})">${palabras}${punto}</g>`
  }).join('')
  return { svg, defs, css: `.sube{animation:sube 1.1s cubic-bezier(.16,1,.3,1) both}@keyframes sube{from{transform:translateY(${n(size * 1.25)}px)}}` }
}
const PUNTO = `.vivo{animation:vivo 2.4s ease-in-out infinite}@keyframes vivo{0%,100%{opacity:1}50%{opacity:.35}}`
function pastilla (x, y, txt, size, alto) {
  const w = ancho(txt, size, { peso: 500 }) + alto * 1.3
  return `<rect x="${x}" y="${y}" width="${n(w)}" height="${alto}" rx="${alto / 2}" fill="${C.e1}" stroke="#fff" stroke-opacity=".14"/><circle class="vivo" cx="${n(x + alto * .48)}" cy="${y + alto / 2}" r="4" fill="${C.verde}"/>${texto(x + alto * .8, y + alto / 2 + size * .36, txt, size, { peso: 500 })}`
}
function portada (movil) {
  const w = movil ? 440 : 1000, h = movil ? 560 : 520, x = movil ? 26 : 48
  const cara = movil ? retrato(92, 128, 330) : retrato(548, 42, 478)
  const tit = movil ? titular(x, 480, D.titular, 36, 41) : titular(x, 398, D.titular, 74, 74)
  const nombre = D.nombre + '.'
  const cab = movil
    ? texto(x, 48, nombre, 20, { peso: 600 }) + texto(x, 75, D.oficio, 18, { color: C.ceniza })
    : texto(x, 72, nombre, 23, { peso: 600, ls: -.4 }) + texto(x, 102, D.oficio, 23, { color: C.ceniza, ls: -.4 })
  const vivo = movil ? pastilla(x, 92, D.enMarcha, 14, 34) : pastilla(x, 126, D.enMarcha, 16.5, 40)
  const velo = movil ? '<rect y="330" width="440" height="230" fill="url(#velo)"/>' : ''
  return doc({
    w, h, titulo: `${D.nombre}. ${D.oficio}`, desc: `${D.titular.join(' ')}. ${D.enMarcha}.`,
    defs: cara.defs + tit.defs + `<linearGradient id="velo" x2="0" y2="1"><stop stop-color="${C.sala}" stop-opacity="0"/><stop offset=".5" stop-color="${C.sala}" stop-opacity=".92"/></linearGradient>`,
    css: cara.css + tit.css + PUNTO,
    cuerpo: `<rect width="${w}" height="${h}" fill="url(#rejilla)"/>${cara.svg}${velo}${entra(cab, .1)}${entra(vivo, .25)}${tit.svg}`
  })
}

/* --------------------------------------------------------------- tarjetas */
function etiqueta (x, y, txt, color, size = 15) {
  return `<circle cx="${x + 4}" cy="${y - size * .34}" r="4" fill="${color}"/>${texto(x + 18, y, txt, size, { f: 'mono', color: C.ceniza })}<path d="M${n(x + 30 + ancho(txt, size, { f: 'mono' }))} ${n(y - size * .34)}h64" stroke="#fff" stroke-opacity=".16"/>`
}
function cabecera (p, color, movil) {
  const x = movil ? 26 : 48
  const tam = movil ? 34 : 50, alto = tam * 1.04, cuerpo = movil ? 18 : 19.5, inter = cuerpo * 1.5
  const y0 = movil ? 92 : 122
  const yTexto = y0 + (p.titulo.length - 1) * alto + (movil ? 38 : 44)
  const lineas = envolver(p.texto, movil ? 388 : 560, cuerpo)
  let svg = entra(etiqueta(x, movil ? 46 : 58, p.numero, color, movil ? 14 : 15), .05) +
    entra(parrafo(x, y0, p.titulo, tam, alto, { peso: 700, ls: -tam * .042 }), .12) +
    entra(parrafo(x, yTexto, lineas, cuerpo, inter, { color: C.ceniza }), .2)
  let fin = yTexto + (lineas.length - 1) * inter
  if (movil) {
    const yc = fin + 74
    svg += entra(texto(x, yc, p.cifra, 58, { peso: 700, color, ls: -2.6 }) + parrafo(x, yc + 30, envolver(p.cifraTexto, 380, 16), 16, 23, { color: C.ceniza }), .3)
    fin = yc + 30 + (envolver(p.cifraTexto, 380, 16).length - 1) * 23
  } else {
    const xc = 700
    svg += entra(texto(xc, 134, p.cifra, 88, { peso: 700, color, ls: -4.2 }) + parrafo(xc + 3, 170, envolver(p.cifraTexto, 250, 18), 18, 26, { color: C.ceniza }), .3)
  }
  return { svg, fin }
}
function ventana (x, y, w, h, nombre, dentro) {
  const b = 38
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h + 40}" rx="13" fill="${C.e2}" stroke="#fff" stroke-opacity=".14"/>` +
    ['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${x + 21 + i * 18}" cy="${y + b / 2}" r="5.5" fill="${c}"/>`).join('') +
    texto(x + 82, y + b / 2 + 5, nombre, 14, { color: C.ceniza }) + dentro(x + 1, y + b, w - 2) + '</g>'
}

// Aparecer y quedarse hasta el final del ciclo. Sin animación, todo está a la vista.
const ciclo = (id, desde, total) => {
  const a = n(desde / total * 100), b = n(desde / total * 100 + 2.2)
  return `.${id}{animation:${id} ${total}s linear infinite}@keyframes ${id}{0%,${a}%{opacity:0;transform:translateY(8px)}${b}%,96%{opacity:1;transform:none}99%,100%{opacity:0;transform:none}}`
}

function movilChat (x, y, w, chat) {
  const size = 13.5, alto = 18, pad = 11, max = w * .72
  let cy = y + 74
  let css = ''
  const burbujas = chat.map((m, i) => {
    const mio = m.de === 'paciente'
    const ls = envolver(m.t, max - pad * 2, size)
    const bw = Math.max(...ls.map(l => ancho(l, size))) + pad * 2
    const bh = ls.length * alto + 13
    const bx = mio ? x + w - 13 - bw : x + 13
    const s = `<g class="m${i}"><rect x="${n(bx)}" y="${n(cy)}" width="${n(bw)}" height="${bh}" rx="12" fill="${mio ? '#1d6b4d' : C.e3}"/>${parrafo(bx + pad, cy + 20, ls, size, alto)}</g>`
    css += ciclo(`m${i}`, .6 + i * 1.7, 16)
    cy += bh + 9
    return s
  }).join('')
  return {
    css,
    svg: `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="700" rx="36" fill="#2c2f34"/><rect x="${x}" y="${y}" width="${w}" height="700" rx="30" fill="${C.e1}"/>` +
      `<circle cx="${x + 32}" cy="${y + 34}" r="16" fill="${C.verde}"/>${texto(x + 32, y + 39.5, 'S', 15, { peso: 700, color: C.tinta, ancla: 'middle' })}${texto(x + 58, y + 31, 'Sofía', 14.5, { peso: 600 })}${texto(x + 58, y + 47, 'en línea', 12, { color: C.verde })}` +
      `<path d="M${x} ${y + 62}h${w}" stroke="#fff" stroke-opacity=".12"/>${burbujas}`
  }
}
function crmMedico (movil) {
  const p = D.crmMedico
  const w = movil ? 440 : 1000
  const cab = cabecera(p, C.verde, movil)
  const y = movil ? n(cab.fin + 34) : 268
  const h = movil ? y + 530 : 690
  const l = luz(C.verde, movil ? 220 : 800, h, movil ? 330 : 460)
  const img = (iw) => (x, yy) => `<image href="${captura('crm-agenda')}" x="${x}" y="${yy}" width="${iw}" height="${n(iw * 938 / 1500)}" preserveAspectRatio="xMinYMin slice"/>`
  const chat = movilChat(movil ? 122 : 690, movil ? y + 84 : 250, movil ? 262 : 262, p.chat)
  const vent = movil ? ventana(26, y, 520, 530, p.ventana, img(860)) : ventana(48, y, 910, 460, p.ventana, img(908))
  return doc({
    w, h, titulo: p.titulo.join(' '), fuentes: ['inter', 'mono'],
    desc: `${p.texto} ${p.cifra} ${p.cifraTexto}. Conversación de ejemplo: ${p.chat.map(m => m.t).join(' ')}`,
    defs: l.defs, css: chat.css, cuerpo: `${l.svg}${cab.svg}${entra(vent, .35)}${entra(chat.svg, .5)}`
  })
}

function crmIa (movil) {
  const p = D.crmIa
  const w = movil ? 440 : 1000
  const cab = cabecera(p, C.azul, movil)
  const yp = movil ? n(cab.fin + 30) : n(cab.fin + 36)
  const alto = movil ? 34 : 38, size = movil ? 14.5 : 16
  const h = movil ? yp + 420 : yp + 470
  const l = luz(C.azul, w / 2, h, movil ? 330 : 520)
  const T = 15, N = p.pantallas.length
  // Tres pantallas que se turnan. La primera es la que se ve sin animación.
  const css = p.pantallas.map((_, i) => {
    const a = n(i / N * 100), b = n((i + 1) / N * 100)
    const k = i === 0 ? `0%,${n(b - 3)}%{opacity:1}${b}%,97%{opacity:0}100%{opacity:1}` : `0%,${n(a - 3)}%{opacity:0}${a}%,${n(b - 3)}%{opacity:1}${b === 100 ? '100%' : `${b}%,100%`}{opacity:0}`
    return `.p${i}{animation:p${i} ${T}s linear infinite}@keyframes p${i}{${k}}`
  }).join('')
  let x = movil ? 26 : 48
  const tabs = p.pantallas.map((q, i) => {
    const tw = ancho(q.t, size, { peso: 500 }) + alto * .95
    const caja = (relleno, trazo, color) => `<rect x="${n(x)}" y="${yp}" width="${n(tw)}" height="${alto}" rx="${alto / 2}" fill="${relleno}" stroke="${trazo}"/>${texto(x + tw / 2, yp + alto / 2 + size * .36, q.t, size, { peso: 500, color, ancla: 'middle' })}`
    const s = caja(C.e1, 'rgba(255,255,255,.14)', C.ceniza) + `<g class="p${i}"${i ? ' opacity="0"' : ''}>${caja(C.azul, C.azul, C.tinta)}</g>`
    x += tw + 9
    return s
  }).join('')
  const iw = movil ? 760 : 902
  const pant = (xx, yy) => p.pantallas.map((q, i) => `<g class="p${i}"${i ? ' opacity="0"' : ''}><image href="${captura(q.captura)}" x="${xx}" y="${yy}" width="${iw}" height="${n(iw * 938 / 1500)}"/></g>`).join('')
  const vent = ventana(movil ? 26 : 48, yp + alto + 20, movil ? 760 : 904, 600, p.ventana, pant)
  return doc({
    w, h, titulo: p.titulo.join(' '), fuentes: ['inter', 'mono'],
    desc: `${p.texto} ${p.cifra} ${p.cifraTexto}. Pantallas: ${p.pantallas.map(q => q.t).join(', ')}, con datos inventados.`,
    defs: l.defs, css, cuerpo: `${l.svg}${cab.svg}${entra(tabs, .3)}${entra(vent, .4)}`
  })
}

// Un párrafo del escrito. Devuelve el texto y, encima, la banda amarilla de cada dato, línea a línea.
function escrito (x, y, max, partes, size, alto, reloj) {
  const o = { f: 'serif' }
  let cx = x, cy = y, texto_ = '', bandas = '', css = ''
  for (const parte of partes) {
    const dato = typeof parte === 'object'
    const trozos = dato ? [parte.t] : parte.match(/\s*\S+|\s+$/g) ?? [parte]
    for (let tr of trozos) {
      let tw = ancho(tr, size, o)
      if (cx + ancho(tr.trimEnd(), size, o) > x + max && cx > x) { cx = x; cy += alto; tr = tr.trimStart(); tw = ancho(tr, size, o) }
      if (tr) texto_ += texto(cx, cy, tr, size, { ...o, color: '#23262a', extra: ` textLength="${n(tw)}"` })
      if (dato) {
        const id = `d${reloj.i++}`
        const ini = n(8 + reloj.i * 5.5)
        bandas += `<g class="${id}"><rect x="${n(cx - 1)}" y="${n(cy - size * .95)}" width="${n(tw + 1.5)}" height="${n(size * 1.32)}" rx="3" fill="${C.amarillo}"/>${texto(cx + tw / 2, cy - size * .02, parte.k, size * .74, { f: 'mono', color: C.tinta, ancla: 'middle' })}</g>`
        css += `.${id}{transform-box:fill-box;transform-origin:left;animation:${id} 11s cubic-bezier(.23,1,.32,1) infinite}@keyframes ${id}{0%,${ini}%{transform:scaleX(0)}${n(ini + 5)}%,95%{transform:none;opacity:1}98%{transform:none;opacity:0}100%{transform:scaleX(0);opacity:0}}`
      }
      cx += tw
    }
  }
  return { svg: texto_ + bandas, css, fin: cy }
}
function hojaAnon (x, y, w, h, size) {
  const d = D.anonimizador.documento
  const pad = size * 1.9, alto = size * 1.62, max = w - pad * 2
  const jz = d.juzgado
  let cy = y + pad + size
  let svg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.hoja}"/>` + jz.map((l, i) => texto(x + w / 2, cy + i * alto, l, size, { f: 'serif', peso: 700, color: '#23262a', ancla: 'middle' })).join('')
  cy += jz.length * alto
  svg += texto(x + w / 2, cy, d.procedimiento, size * .92, { f: 'serif', color: '#4a4e54', ancla: 'middle' })
  cy += alto * 1.6
  let css = ''
  const reloj = { i: 0 }
  for (const p of d.parrafos) {
    const e = escrito(x + pad, cy, max, p, size, alto, reloj)
    svg += e.svg; css += e.css; cy = e.fin + alto * 1.55
  }
  return { svg, css, fin: cy }
}
function anonimizador (movil) {
  const p = D.anonimizador
  const w = movil ? 440 : 1000
  const nota = (x, y, e) => `<g transform="translate(${x} ${y}) rotate(4) scale(${e})"><rect width="176" height="112" fill="${C.amarillo}"/><rect x="60" y="-11" width="58" height="22" fill="#fff" fill-opacity=".3"/>${parrafo(18, 36, p.nota, 25, 28, { f: 'mano', peso: 600, color: C.tinta })}</g>`
  let h, cuerpo, hoja, l
  if (movil) {
    const cab = cabecera(p, C.amarillo, true)
    const y = n(cab.fin + 58)
    h = y + 480
    hoja = hojaAnon(42, y + 54, 356, 600, 14)
    l = luz(C.amarillo, 220, h, 300)
    cuerpo = cab.svg + entra(ventana(26, y, 388, 560, p.ventana, () => hoja.svg), .35) + entra(nota(272, y - 44, .78), .6)
  } else {
    h = 560
    const x = 618
    hoja = hojaAnon(66, 122, 470, 500, 15.5)
    l = luz(C.amarillo, 300, h, 420)
    const lineas = envolver(p.texto, 340, 18.5)
    const yc = 266 + lineas.length * 28 + 74
    cuerpo = entra(ventana(48, 66, 506, 560, p.ventana, () => hoja.svg), .35) + entra(nota(438, 32, .92), .6) +
      entra(etiqueta(x, 80, p.numero, C.amarillo), .05) + entra(parrafo(x, 132, p.titulo, 46, 47, { peso: 700, ls: -2 }), .12) +
      entra(parrafo(x, 268, lineas, 18.5, 28, { color: C.ceniza }), .2) +
      entra(texto(x - 3, yc, p.cifra, 80, { peso: 700, color: C.amarillo, ls: -3.8 }) + parrafo(x, yc + 34, envolver(p.cifraTexto, 300, 18), 18, 26, { color: C.ceniza }), .3)
  }
  return doc({
    w, h, titulo: p.titulo.join(' '), fuentes: ['inter', 'mono', 'mano', 'serif'],
    desc: `${p.texto} ${p.cifra} ${p.cifraTexto}. Un escrito inventado en el que se tapan los nombres, los DNI, la dirección y la cuenta.`,
    defs: l.defs, css: hoja.css, cuerpo: l.svg + cuerpo
  })
}

/* -------------------------------------------------------------- por dentro */
function porDentro (movil) {
  const p = D.porDentro
  const w = movil ? 440 : 1000, x = movil ? 26 : 48
  const T = 15, N = p.pasos.length, K = p.nodos.length
  let css = p.pasos.map((_, i) => {
    const a = n(i / N * 100), b = n((i + 1) / N * 100)
    const k = i === 0 ? `0%,${n(b - 2)}%{opacity:1}${b}%,98%{opacity:0}100%{opacity:1}` : `0%,${n(a - 2)}%{opacity:0}${a}%,${n(b - 2)}%{opacity:1}${b === 100 ? '100%' : `${b}%,100%`}{opacity:0}`
    return `.s${i}{animation:s${i} ${T}s linear infinite}@keyframes s${i}{${k}}`
  }).join('')
  css += `.enc{animation:enc ${T / N}s ease-out infinite}@keyframes enc{0%{opacity:0}6%,45%{opacity:1}70%,100%{opacity:0}}`
  const y0 = movil ? 76 : 88
  const nw = movil ? 388 : 205, nh = movil ? 62 : 78, sep = movil ? 74 : (904 - nw * K) / (K - 1) + nw
  const nodos = p.nodos.map((q, i) => {
    const nx = movil ? x : n(x + i * sep), ny = movil ? y0 + i * sep : y0
    const lado = nh - 28
    return `<rect x="${nx}" y="${ny}" width="${nw}" height="${nh}" rx="14" fill="${C.e1}" stroke="#fff" stroke-opacity=".12"/>` +
      `<rect class="enc" style="animation-delay:${n(i * .55)}s" x="${nx}" y="${ny}" width="${nw}" height="${nh}" rx="14" fill="${C.verde}" fill-opacity=".07" stroke="${C.verde}" stroke-width="1.5"/>` +
      `<rect x="${nx + 13}" y="${ny + 14}" width="${lado}" height="${lado}" rx="10" fill="${C.e2}" stroke="#fff" stroke-opacity=".1"/>${marca(q.icono, nx + 13 + lado / 2 - 11, ny + nh / 2 - 11, 22)}` +
      texto(nx + lado + 24, ny + nh / 2 - 4, q.t, 17, { peso: 600 }) + texto(nx + lado + 24, ny + nh / 2 + 16, q.d, movil ? 13 : 11.5, { f: 'mono', color: C.ceniza })
  }).join('')
  const linea = movil ? `<path d="M${x + 36} ${y0}V${y0 + 3 * sep}" stroke="${C.verde}" stroke-opacity=".4" stroke-width="2"/>` : `<path d="M${x} ${y0 + nh / 2}H${x + 904}" stroke="${C.verde}" stroke-opacity=".4" stroke-width="2"/>`
  const yl = movil ? y0 + 4 * sep + 22 : y0 + nh + 46
  const size = movil ? 14 : 15.5, alto = movil ? 21 : 30
  let fin = 0
  const pasos = p.pasos.map((s, i) => {
    let cy = yl
    const filas = [['Paciente', s.paciente, C.papel], ['IA', s.ia, C.ceniza], ['Código', s.codigo, C.verde]].map(([k, v, c]) => {
      const vx = movil ? x : x + 110
      const ls = envolver(v, movil ? 388 : 780, size, { f: 'mono' })
      const r = texto(x, cy, k, size, { f: 'mono', color: c }) + parrafo(vx, movil ? cy + 21 : cy, ls, size, alto, { f: 'mono' })
      cy += movil ? 21 + ls.length * alto + 11 : ls.length * alto
      return r
    }).join('')
    fin = Math.max(fin, cy)
    return `<g class="s${i}"${i ? ' opacity="0"' : ''}>${filas}</g>`
  }).join('')
  return doc({
    w, h: n(fin + (movil ? 6 : 14)), titulo: p.titulo, fuentes: ['inter', 'mono'], css,
    desc: `${p.nodos.map(q => `${q.t}: ${q.d}`).join('. ')}. ${p.pasos.map(s => `Paciente: ${s.paciente}. IA: ${s.ia} Código: ${s.codigo}`).join(' ')}`,
    cuerpo: texto(x, movil ? 46 : 54, p.titulo, movil ? 19 : 21, { peso: 600, ls: -.4 }) + linea + nodos + pasos
  })
}

/* ------------------------------------------------- proyectos propios, stack */
const trazo = (id, x, y, lado) => `<g transform="translate(${n(x)} ${n(y)}) scale(${lado / 24})" fill="none" stroke="${C.papel}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO.trazo[id]}</g>`
function propios (movil) {
  const w = movil ? 440 : 1000, gap = 14, cols = movil ? 1 : 2
  const cw = (w - gap * (cols - 1)) / cols, pad = movil ? 24 : 26
  const st = movil ? 20 : 21, sd = movil ? 17 : 17, al = movil ? 25 : 25.5
  let y = 0
  let cuerpo = ''
  for (let i = 0; i < D.propios.length; i += cols) {
    const fila = D.propios.slice(i, i + cols)
    const cwf = fila.length < cols ? w : cw
    const cajas = fila.map(q => ({ q, ls: envolver(q.d, cwf - pad * 2, sd), ts: envolver(q.t, cwf - pad * 2, st, { peso: 600 }) }))
    const alto = Math.max(...cajas.map(c => 88 + c.ts.length * 27 + c.ls.length * al)) + 4
    cuerpo += entra(cajas.map((c, j) => {
      const x = j * (cw + gap), yt = y + 84
      return `<rect x="${x + .5}" y="${y + .5}" width="${cwf - 1}" height="${n(alto - 1)}" rx="20" fill="${C.e1}" stroke="#fff" stroke-opacity=".12"/>${trazo(c.q.icono, x + pad, y + 28, 26)}` +
        parrafo(x + pad, yt + 4, c.ts, st, 27, { peso: 600, ls: -.4 }) + parrafo(x + pad, yt + 8 + c.ts.length * 27, c.ls, sd, al, { color: C.ceniza })
    }).join(''), n(.1 + i * .06))
    y += alto + gap
  }
  const h = Math.round(y - gap)
  return sinMarco(doc({ w, h, titulo: 'Proyectos propios', desc: D.propios.map(q => `${q.t}. ${q.d}`).join(' '), cuerpo }))
}
// Las tarjetas sueltas y los iconos van sobre el fondo de GitHub, claro u oscuro
const sinMarco = (svg) => svg.replace(/<g clip-path="url\(#marco\)"><rect [^>]*\/>/, '<g>').replace(/<rect x="\.5" y="\.5" width="\d+" height="\d+" rx="20" fill="none"[^>]*\/>\n<\/svg>/, '</svg>')
function stack (movil) {
  const w = movil ? 440 : 1000, size = movil ? 15 : 16.5, alto = movil ? 42 : 48, gap = movil ? 8 : 10, x0 = 1
  const filas = [[]]
  let x = x0
  for (const id of D.stack) {
    const t = ICO.marca[id].t.replace('Google ', '').replace('Model Context Protocol', 'MCP')
    const cw = ancho(t, size, { peso: 500 }) + alto * 1.28
    if (x + cw > w - 1) { filas.push([]); x = x0 }
    filas.at(-1).push({ id, t, cw })
    x += cw + gap
  }
  const cuerpo = filas.map((f, j) => {
    // Cada fila se estira hasta el borde, salvo la última
    const libre = w - 2 - f.reduce((a, c) => a + c.cw, 0) - gap * (f.length - 1)
    const mas = j < filas.length - 1 || libre < 160 ? libre / f.length : 0
    let cx = x0
    return entra(f.map(c => {
      const cw = c.cw + mas, y = 1 + j * (alto + gap), lado = alto * .42, tw = ancho(c.t, size, { peso: 500 })
      const ini = cx + (cw - lado - 10 - tw) / 2
      const s = `<rect x="${n(cx)}" y="${y}" width="${n(cw)}" height="${alto}" rx="${alto / 2}" fill="${C.e1}" stroke="#fff" stroke-opacity=".14"/>${marca(c.id, ini, y + (alto - lado) / 2, lado)}${texto(ini + lado + 10, y + alto / 2 + size * .36, c.t, size, { peso: 500 })}`
      cx += cw + gap
      return s
    }).join(''), n(.08 + j * .08))
  }).join('')
  return sinMarco(doc({ w, h: filas.length * (alto + gap) - gap + 2, titulo: 'Lo que uso cada día', desc: D.stack.map(id => ICO.marca[id].t).join(', '), cuerpo }))
}

/* ----------------------------------------------------------------- salida */
const PIEZAS = { portada, 'crm-medico': crmMedico, 'por-dentro': porDentro, 'crm-ia': crmIa, anonimizador, propios, stack }
mkdirSync(join(raiz, 'assets/movil'), { recursive: true })
let difiere = false
for (const [id, pieza] of Object.entries(PIEZAS)) {
  for (const movil of [false, true]) {
    const ruta = `assets/${movil ? 'movil/' : ''}${id}.svg`
    const svg = pieza(movil)
    if (!COMPROBAR) { writeFileSync(join(raiz, ruta), svg); console.log(`${ruta}  ${(svg.length / 1024).toFixed(0)} KB`); continue }
    let actual = ''
    try { actual = leer(ruta) } catch {}
    if (actual !== svg) { difiere = true; console.error(`desactualizado: ${ruta}`) }
  }
}
if (difiere) { console.error('\nLos SVG no coinciden con data/perfil.json. Ejecuta: node tools/build-svg.mjs'); process.exit(1) }
if (COMPROBAR) console.log('los SVG están al día')
