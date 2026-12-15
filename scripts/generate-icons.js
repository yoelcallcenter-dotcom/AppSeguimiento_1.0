/**
 * generate-icons.js — regenera el set de iconos de la app desde public/favicon.ico
 *
 * Por qué existe (Release 1.11.6): el `favicon.ico` se actualizó con el icono
 * nuevo (personas + check en azul) pero el resto de los archivos seguía con el
 * icono viejo (cuadro oscuro con check dorado): `favicon.svg` era una traza
 * errónea de otro gráfico y los PNG del manifest/apple-touch/splash quedaron
 * desactualizados. Este script toma SIEMPRE el .ico como fuente de verdad y
 * regenera:
 *
 *   - public/favicon.svg          SVG con el PNG del .ico embebido en base64
 *                                 (no hay vector original; el SVG se ve idéntico
 *                                 al .ico en cualquier navegador)
 *   - public/icons/icon-192.png / icon-512.png
 *   - public/icons/icon-192-maskable.png / icon-512-maskable.png (área segura)
 *   - public/icons/apple-touch-icon.png (180×180, sin transparencia)
 *   - public/icons/splash-*.png   fondo de la app + icono centrado
 *
 * Uso:
 *   node scripts/generate-icons.js            # regenera todo
 *   node scripts/generate-icons.js --probe    # sólo imprime diagnóstico
 *
 * Sin dependencias nuevas: sólo Node (fs/zlib) + un codec PNG mínimo propio.
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const RAIZ = path.join(__dirname, "..");
const ICO = path.join(RAIZ, "public", "favicon.ico");
const DIR_ICONS = path.join(RAIZ, "public", "icons");
const SVG = path.join(RAIZ, "public", "favicon.svg");

// ---------------------------------------------------------------------------
// Codec PNG mínimo (sólo lo necesario: 8 bits, sin entrelazado, colorType 2/6)
// ---------------------------------------------------------------------------
const TABLA_CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = TABLA_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(tipo, datos) {
  const nombre = Buffer.from(tipo, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(datos.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([nombre, datos])), 0);
  return Buffer.concat([len, nombre, datos, crc]);
}

function leerPNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("No es un PNG");
  let pos = 8;
  let ihdr = null;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const tipo = buf.slice(pos + 4, pos + 8).toString("ascii");
    const datos = buf.slice(pos + 8, pos + 8 + len);
    if (tipo === "IHDR") {
      ihdr = {
        w: datos.readUInt32BE(0),
        h: datos.readUInt32BE(4),
        bitDepth: datos[8],
        colorType: datos[9],
        interlace: datos[12],
      };
    } else if (tipo === "IDAT") idat.push(datos);
    pos += 12 + len;
    if (tipo === "IEND") break;
  }
  if (!ihdr) throw new Error("PNG sin IHDR");
  if (ihdr.bitDepth !== 8 || ihdr.interlace !== 0)
    throw new Error(`PNG no soportado: ${JSON.stringify(ihdr)}`);
  if (ihdr.colorType !== 6 && ihdr.colorType !== 2)
    throw new Error(`ColorType no soportado: ${ihdr.colorType}`);

  const canales = ihdr.colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = ihdr.w * canales;
  const out = Buffer.alloc(ihdr.h * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };

  let p = 0;
  for (let y = 0; y < ihdr.h; y++) {
    const filtro = raw[p++];
    const linea = raw.slice(p, p + stride);
    p += stride;
    const actual = out.slice(y * stride, (y + 1) * stride);
    const anterior = y > 0 ? out.slice((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= canales ? actual[x - canales] : 0;
      const b = anterior ? anterior[x] : 0;
      const c = anterior && x >= canales ? anterior[x - canales] : 0;
      let v = linea[x];
      if (filtro === 1) v = (v + a) & 255;
      else if (filtro === 2) v = (v + b) & 255;
      else if (filtro === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filtro === 4) v = (v + paeth(a, b, c)) & 255;
      else if (filtro !== 0) throw new Error(`Filtro PNG ${filtro}`);
      actual[x] = v;
    }
  }

  // Normaliza a RGBA.
  if (canales === 4) return { w: ihdr.w, h: ihdr.h, data: out };
  const rgba = Buffer.alloc(ihdr.w * ihdr.h * 4);
  for (let i = 0, j = 0; i < out.length; i += 3, j += 4) {
    rgba[j] = out[i];
    rgba[j + 1] = out[i + 1];
    rgba[j + 2] = out[i + 2];
    rgba[j + 3] = 255;
  }
  return { w: ihdr.w, h: ihdr.h, data: rgba };
}

/**
 * Escribe un PNG RGBA. Acepta el buffer directo o un objeto imagen
 * `{ w, h, data }` (así lo devuelven `lienzo`/`pegar`/`iconoCentrado`).
 */
function escribirPNG(w, h, img) {
  // Normaliza: si llega un objeto imagen, sus medidas mandan.
  const rgba = img && img.data ? img.data : img;
  if (img && img.data) {
    w = img.w;
    h = img.h;
  }
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0; // filtro None en cada fila
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Ícono desde el .ico (entradas PNG; nos quedamos con la más grande)
// ---------------------------------------------------------------------------
function leerICO(fichero) {
  const buf = fs.readFileSync(fichero);
  const count = buf.readUInt16LE(4);
  const entradas = [];
  for (let i = 0; i < count; i++) {
    const o = 6 + i * 16;
    entradas.push({
      w: buf.readUInt8(o) || 256,
      h: buf.readUInt8(o + 1) || 256,
      size: buf.readUInt32LE(o + 8),
      off: buf.readUInt32LE(o + 12),
      png: buf.slice(buf.readUInt32LE(o + 12), buf.readUInt32LE(o + 12) + 8)
        .toString("hex")
        .startsWith("89504e470d0a1a0a"),
    });
  }
  const pngs = entradas.filter((e) => e.png).sort((a, b) => b.w - a.w);
  if (!pngs.length) throw new Error("El .ico no contiene entradas PNG");
  const mayor = pngs[0];
  return leerPNG(buf.slice(mayor.off, mayor.off + mayor.size));
}

// ---------------------------------------------------------------------------
// Escalado: promedio por caja al reducir, bilineal al ampliar (con alfa)
// ---------------------------------------------------------------------------
function escalar(img, dw, dh) {
  const { w: sw, h: sh, data: src } = img;
  const dst = Buffer.alloc(dw * dh * 4);
  const ratioX = sw / dw;
  const ratioY = sh / dh;

  const muestra = (x, y) => {
    const i = (y * sw + x) * 4;
    return [src[i], src[i + 1], src[i + 2], src[i + 3]];
  };

  if (ratioX >= 1 && ratioY >= 1) {
    for (let y = 0; y < dh; y++) {
      const y0 = Math.floor(y * ratioY);
      const y1 = Math.max(y0 + 1, Math.floor((y + 1) * ratioY));
      for (let x = 0; x < dw; x++) {
        const x0 = Math.floor(x * ratioX);
        const x1 = Math.max(x0 + 1, Math.floor((x + 1) * ratioX));
        let sr = 0, sg = 0, sb = 0, sa = 0, n = 0;
        for (let sy = y0; sy < y1; sy++) {
          for (let sx = x0; sx < x1; sx++) {
            const [r, g, b, a] = muestra(sx, sy);
            sr += r * a; sg += g * a; sb += b * a; sa += a; n++;
          }
        }
        const o = (y * dw + x) * 4;
        if (sa === 0) {
          dst[o] = dst[o + 1] = dst[o + 2] = dst[o + 3] = 0;
        } else {
          dst[o] = Math.round(sr / sa);
          dst[o + 1] = Math.round(sg / sa);
          dst[o + 2] = Math.round(sb / sa);
          dst[o + 3] = Math.round(sa / n);
        }
      }
    }
    return { w: dw, h: dh, data: dst };
  }

  // Ampliación bilineal (premultiplicada para no halos en bordes transparentes).
  for (let y = 0; y < dh; y++) {
    const fy = Math.min(sh - 1, Math.max(0, (y + 0.5) * ratioY - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(sh - 1, y0 + 1);
    const wy = fy - y0;
    for (let x = 0; x < dw; x++) {
      const fx = Math.min(sw - 1, Math.max(0, (x + 0.5) * ratioX - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(sw - 1, x0 + 1);
      const wx = fx - x0;
      const acc = [0, 0, 0, 0];
      const puntos = [
        [x0, y0, (1 - wx) * (1 - wy)],
        [x1, y0, wx * (1 - wy)],
        [x0, y1, (1 - wx) * wy],
        [x1, y1, wx * wy],
      ];
      for (const [sx, sy, wgt] of puntos) {
        const [r, g, b, a] = muestra(sx, sy);
        const an = a / 255;
        acc[0] += r * an * wgt;
        acc[1] += g * an * wgt;
        acc[2] += b * an * wgt;
        acc[3] += a * wgt;
      }
      const o = (y * dw + x) * 4;
      const aOut = acc[3];
      if (aOut <= 0) {
        dst[o] = dst[o + 1] = dst[o + 2] = dst[o + 3] = 0;
      } else {
        const an = aOut / 255;
        dst[o] = Math.min(255, Math.round(acc[0] / an));
        dst[o + 1] = Math.min(255, Math.round(acc[1] / an));
        dst[o + 2] = Math.min(255, Math.round(acc[2] / an));
        dst[o + 3] = Math.round(aOut);
      }
    }
  }
  return { w: dw, h: dh, data: dst };
}

/** Lienzo de color plano (RGBA). */
function lienzo(w, h, [r, g, b, a = 255]) {
  const data = Buffer.alloc(w * h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = a;
  }
  return { w, h, data };
}

/** Pega `fg` sobre `base` en (ox, oy) con alpha blending. */
function pegar(base, fg, ox, oy) {
  for (let y = 0; y < fg.h; y++) {
    const by = oy + y;
    if (by < 0 || by >= base.h) continue;
    for (let x = 0; x < fg.w; x++) {
      const bx = ox + x;
      if (bx < 0 || bx >= base.w) continue;
      const si = (y * fg.w + x) * 4;
      const sa = fg.data[si + 3];
      if (sa === 0) continue;
      const di = (by * base.w + bx) * 4;
      const na = sa / 255;
      const oa = base.data[di + 3] / 255;
      const ra = na + oa * (1 - na);
      if (ra <= 0) {
        base.data[di + 3] = 0;
        continue;
      }
      for (let c = 0; c < 3; c++) {
        base.data[di + c] = Math.round(
          (fg.data[si + c] * na + base.data[di + c] * oa * (1 - na)) / ra
        );
      }
      base.data[di + 3] = Math.round(ra * 255);
    }
  }
  return base;
}

/** Ícono escalado y centrado sobre un lienzo dado. */
function iconoCentrado(base, icono, lado) {
  const esc = escalar(icono, lado, lado);
  return pegar(base, esc, Math.round((base.w - lado) / 2), Math.round((base.h - lado) / 2));
}

// ---------------------------------------------------------------------------
// Programa
// ---------------------------------------------------------------------------
const icono = leerICO(ICO);
const probe = process.argv.includes("--probe");

// Color de fondo de la app: se toma del apple-touch-icon VIEJO (se sobreescribe
// recién al final), así el set nuevo conserva exactamente el mismo tono.
let BG = [14, 20, 36, 255]; // respaldo #0E1424
const viejo = path.join(DIR_ICONS, "apple-touch-icon.png");
if (fs.existsSync(viejo)) {
  try {
    const v = leerPNG(fs.readFileSync(viejo));
    const i = (2 * v.w + 2) * 4;
    BG = [v.data[i], v.data[i + 1], v.data[i + 2], 255];
  } catch (e) {
    console.warn("No se pudo leer el fondo viejo, uso #0E1424:", e.message);
  }
}

if (probe) {
  const esquinas = [
    [0, 0], [icono.w - 1, 0], [0, icono.h - 1], [icono.w - 1, icono.h - 1],
    [icono.w >> 1, icono.h >> 1],
  ].map(([x, y]) => {
    const i = (y * icono.w + x) * 4;
    return { x, y, rgba: [...icono.data.slice(i, i + 4)] };
  });
  let conAlfa = 0;
  for (let i = 3; i < icono.data.length; i += 4) if (icono.data[i] < 255) conAlfa++;
  console.log(
    JSON.stringify({ ico: `${icono.w}x${icono.h}`, BG, pixelesConAlfaParcial: conAlfa, esquinas }, null, 2)
  );
} else {
  // 1) favicon.svg con el PNG embebido (idéntico al .ico; sin vector original).
  const png256 = escribirPNG(icono.w, icono.h, icono.data);
  const svg =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<!-- Generado por scripts/generate-icons.js desde public/favicon.ico.\n` +
    `     Icono nuevo (personas + check): el SVG embebe el PNG porque no hay\n` +
    `     vector original. Sustituye a la traza errónea de la 1.11.6. -->\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icono.w} ${icono.h}" width="${icono.w}" height="${icono.h}">\n` +
    `  <image width="${icono.w}" height="${icono.h}" ` +
    `href="data:image/png;base64,${png256.toString("base64")}"/>\n` +
    `</svg>\n`;
  fs.writeFileSync(SVG, svg);

  // 2) PNG del manifest / apple-touch (fondo de la app, sin transparencia).
  fs.writeFileSync(
    path.join(DIR_ICONS, "icon-192.png"),
    escribirPNG(192, 192, iconoCentrado(lienzo(192, 192, BG), icono, 169))
  );
  fs.writeFileSync(
    path.join(DIR_ICONS, "icon-512.png"),
    escribirPNG(512, 512, iconoCentrado(lienzo(512, 512, BG), icono, 451))
  );

  // 3) Versiones maskable: área segura del 80% → el ícono vive en el 66%.
  fs.writeFileSync(
    path.join(DIR_ICONS, "icon-192-maskable.png"),
    escribirPNG(192, 192, iconoCentrado(lienzo(192, 192, BG), icono, 127))
  );
  fs.writeFileSync(
    path.join(DIR_ICONS, "icon-512-maskable.png"),
    escribirPNG(512, 512, iconoCentrado(lienzo(512, 512, BG), icono, 338))
  );
  fs.writeFileSync(
    path.join(DIR_ICONS, "apple-touch-icon.png"),
    escribirPNG(180, 180, iconoCentrado(lienzo(180, 180, BG), icono, 148))
  );

  // 4) Splash: fondo de la app + icono centrado (misma proporción que el set
  //    viejo: ~21% del ancho, centrado vertical y horizontalmente).
  const splashes = [
    [1125, 2436], [1170, 2532], [1290, 2796], [2048, 2732],
  ];
  for (const [w, h] of splashes) {
    const lado = Math.round(w * 0.214);
    fs.writeFileSync(
      path.join(DIR_ICONS, `splash-${w}x${h}.png`),
      escribirPNG(w, h, iconoCentrado(lienzo(w, h, BG), icono, lado))
    );
  }

  console.log("Iconos regenerados desde", path.relative(RAIZ, ICO));
  console.log("Fondo usado: rgb(" + BG.slice(0, 3).join(", ") + ")");
}
