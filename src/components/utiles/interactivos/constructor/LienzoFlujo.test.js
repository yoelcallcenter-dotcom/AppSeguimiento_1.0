import { describe, it, expect } from "vitest";
import { puntosDeArista, rutaDeArista } from "./LienzoFlujo";
import { construirGrafo, layoutAutomatico, ANCHO_NODO } from "./grafoSpeech";
import { crearEjemploART } from "../ejemploGuionART";

/**
 * LienzoFlujo.test.js (Release 1.11.6, §6)
 *
 * La geometría de las líneas es pura (salen de las MISMAS posiciones que las
 * tarjetas), así que se testea sin montar el SVG: jsdom no mide.
 *
 * Se fija que ninguna línea atraviese una tarjeta:
 * - misma columna (la pregunta vive con su etapa) → entra por ARRIBA;
 * - salto largo → canal POR ENCIMA de todo el grafo;
 * - vuelta a una etapa anterior → canal POR DEBAJO;
 * - avance corto → la curva suave de siempre.
 */

/** Todos los números del `d`, en pares (x, y): M/L/Q/C son todos pares. */
const coordenadas = (d) => {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  return {
    xs: nums.filter((_, i) => i % 2 === 0),
    ys: nums.filter((_, i) => i % 2 === 1),
  };
};

describe("geometría de las aristas", () => {
  it("misma columna: sale por la derecha y entra por el borde SUPERIOR", () => {
    const grafo = construirGrafo(crearEjemploART());
    const pos = layoutAutomatico(grafo);
    const porClave = new Map(grafo.nodos.map((n) => [n.key, n]));

    // La etapa entra a su primera pregunta: ambas en la columna 1.
    const arista = grafo.aristas.find((a) => a.desde === "etapa:art-e1");
    const puntos = puntosDeArista(arista, porClave, pos);
    expect(puntos.mismaColumna).toBe(true);
    expect(puntos.x1).toBe(pos[arista.desde].x + ANCHO_NODO);
    expect(puntos.x2).toBe(pos[arista.hasta].x + ANCHO_NODO / 2);
    expect(puntos.y2).toBe(pos[arista.hasta].y);

    const { xs, ys } = coordenadas(rutaDeArista(puntos, { min: 0, max: 4000 }).d);
    // Termina exactamente arriba del destino: el tramo final es vertical.
    expect(xs[xs.length - 1]).toBe(puntos.x2);
    expect(Math.max(...ys)).toBe(puntos.y2);
  });

  it("un salto largo (una columna o más) se rodea por ENCIMA del grafo", () => {
    const ruta = rutaDeArista(
      { x1: 40, y1: 120, x2: 740, y2: 300 },
      { min: 60, max: 400 }
    );
    const { ys } = coordenadas(ruta.d);
    // Techo = alto mínimo del grafo - 40: por encima de TODAS las tarjetas.
    expect(Math.min(...ys)).toBe(20);
    expect(ruta.etiqueta.y).toBe(20);
    // Y entra por la izquierda del destino.
    expect(ruta.d.endsWith("L 740 300")).toBe(true);
  });

  it("una vuelta a una etapa anterior se rodea por DEBAJO del grafo", () => {
    const ruta = rutaDeArista(
      { x1: 700, y1: 120, x2: 40, y2: 300 },
      { min: 60, max: 400 }
    );
    const { ys } = coordenadas(ruta.d);
    // Canal = bajo máximo del grafo + 40: por debajo de TODAS las tarjetas.
    expect(Math.max(...ys)).toBe(440);
    // La etiqueta cae sobre el tramo horizontal del canal, libre de tarjetas.
    expect(ruta.etiqueta.y).toBe(440);
    expect(ruta.d.endsWith("L 40 300")).toBe(true);
  });

  it("un avance corto sigue siendo una curva suave (una sola C)", () => {
    const ruta = rutaDeArista(
      { x1: 40, y1: 100, x2: 80, y2: 200 },
      { min: 0, max: 400 }
    );
    expect(ruta.d).toBe("M 40 100 C 76 100, 44 200, 80 200");
    // Etiqueta al medio de los dos extremos (como en la release anterior).
    expect(ruta.etiqueta).toEqual({ x: 60, y: 150 });
  });

  it("sin puntos no dibuja nada y no tira excepción", () => {
    expect(rutaDeArista(null)).toEqual({ d: "", etiqueta: null });
    expect(rutaDeArista(undefined, { min: 1, max: 2 })).toEqual({
      d: "",
      etiqueta: null,
    });
  });

  it("sin límites del grafo usa la propia arista (no divide por cero)", () => {
    const ruta = rutaDeArista({ x1: 700, y1: 120, x2: 40, y2: 300 });
    expect(ruta.d.startsWith("M 700 120")).toBe(true);
    expect(Number.isFinite(ruta.etiqueta.x)).toBe(true);
    expect(Number.isFinite(ruta.etiqueta.y)).toBe(true);
  });
});
