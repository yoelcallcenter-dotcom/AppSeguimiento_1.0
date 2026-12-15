import React, { useEffect, useMemo, useRef, useState } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { NodoFlujo } from "./NodoFlujo";
import {
  ALTO_CABECERA_NODO,
  ALTO_NODO,
  ALTO_PUERTO,
  ANCHO_NODO,
  altoNodo,
  esNodoDestino,
} from "./grafoSpeech";

/**
 * LienzoFlujo.jsx (Release 1.11.1 — rediseño 1.11.6)
 *
 * Lienzo propio con SVG + divs, sin librerías de diagramas. Por qué:
 * - El proyecto no tiene dependencias de grafos y sumar una (react-flow/dagre)
 *   sería desproporcionado para ~30 nodos estáticos.
 * - Las aristas se calculan a partir de las MISMAS posiciones que los nodos,
 *   así que mover una tarjeta reacomoda las líneas sin medición del DOM
 *   (importante para jsdom y para el zoom).
 *
 * Interacciones (§7): arrastrar el fondo = pan; arrastrar la cabecera de un
 * nodo = mover; rueda = zoom (con Ctrl/⌘ en modo sección, libre en el
 * constructor a pantalla completa, donde no compite con el scroll del
 * editor); botones con el % visible + "Ajustar todo". El puerto de cada
 * respuesta inicia una conexión; el panel de propiedades permite el mismo
 * cambio con un select accesible.
 *
 * Geometría de las líneas (§5/§6): ver `rutaDeArista`.
 */

// Release 1.11.6 (§7): el piso del zoom baja a 0.12 para que "Ajustar todo"
// alcance a encuadrar un guion largo (una columna por etapa + sus preguntas).
const clampZoom = (z) => Math.min(2, Math.max(0.12, Math.round(z * 100) / 100));
const truncarEtiqueta = (texto, max = 22) => {
  const limpio = String(texto || "").trim();
  return limpio.length > max ? `${limpio.slice(0, max - 1)}…` : limpio;
};

/**
 * Punto de salida/entrada de una arista. Exportado para poder testear la
 * geometría sin montar el SVG (jsdom no mide).
 *
 * Release 1.11.6 (§5/§6): el destino puede estar en la MISMA columna que el
 * origen (una pregunta vive junto a su etapa). En ese caso se apunta al borde
 * SUPERIOR del destino, para que la línea baje por el hueco y entre por
 * arriba en vez de atravesar la tarjeta de abajo.
 */
export function puntosDeArista(arista, nodosPorClave, posiciones) {
  const desde = nodosPorClave.get(arista.desde);
  const hasta = nodosPorClave.get(arista.hasta);
  const pd = posiciones[arista.desde];
  const ph = posiciones[arista.hasta];
  if (!desde || !hasta || !pd || !ph) return null;

  const indicePuerto = arista.puertoId
    ? (desde.salidas || []).findIndex((s) => s.opcionId === arista.puertoId)
    : -1;
  const yPuerto =
    indicePuerto >= 0
      ? pd.y + ALTO_NODO + indicePuerto * ALTO_PUERTO + ALTO_PUERTO / 2
      : pd.y + ALTO_CABECERA_NODO / 2;

  if (ph.x === pd.x) {
    // Misma columna: entra por arriba del destino (ver `rutaDeArista`).
    return {
      x1: pd.x + ANCHO_NODO,
      y1: yPuerto,
      x2: ph.x + ANCHO_NODO / 2,
      y2: ph.y,
      conPuerto: indicePuerto >= 0,
      mismaColumna: true,
    };
  }

  return {
    x1: pd.x + ANCHO_NODO,
    y1: yPuerto,
    x2: ph.x,
    y2: ph.y + ALTO_CABECERA_NODO / 2,
    conPuerto: indicePuerto >= 0,
  };
}

/** Centro del hueco entre columnas (40px): por ahí bajan las líneas. */
const HUECO_LATERAL = 20;
/** Separación de los canales respecto del borde del grafo. */
const MARGEN_CANAL = 40;
/** Si el destino está más lejos que una columna entera, se rodea (§6). */
const UMBRAL_SALTO = ANCHO_NODO;
const RADIO_ESQUINA = 10;

/** Polyline con esquinas redondeadas (los desvíos del grafo, §6). */
function rutaPolilinea(pts) {
  const partes = [`M ${pts[0].x} ${pts[0].y}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const largoEntrada = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const largoSalida = Math.hypot(c.x - b.x, c.y - b.y) || 1;
    const r = Math.min(RADIO_ESQUINA, largoEntrada / 2, largoSalida / 2);
    const entrada = {
      x: b.x + ((a.x - b.x) / largoEntrada) * r,
      y: b.y + ((a.y - b.y) / largoEntrada) * r,
    };
    const salida = {
      x: b.x + ((c.x - b.x) / largoSalida) * r,
      y: b.y + ((c.y - b.y) / largoSalida) * r,
    };
    partes.push(`L ${entrada.x} ${entrada.y}`);
    partes.push(`Q ${b.x} ${b.y} ${salida.x} ${salida.y}`);
  }
  const fin = pts[pts.length - 1];
  partes.push(`L ${fin.x} ${fin.y}`);
  return partes.join(" ");
}

/**
 * Punto para la etiqueta de la respuesta: en los desvíos se prefiere el tramo
 * HORIZONTAL más largo (el canal está libre de tarjetas) para que el texto no
 * quede encima de una tarjeta ni colgado en un hueco vertical.
 */
function puntoDeEtiqueta(pts) {
  let mejor = null;
  let mejorPuntaje = -1;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const largo = Math.hypot(b.x - a.x, b.y - a.y);
    const horizontal = Math.abs(b.y - a.y) < 1;
    const puntaje = largo * (horizontal ? 2 : 1);
    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
  }
  return mejor;
}

/**
 * Geometría completa de una arista (Release 1.11.6, §6):
 * - misma columna → derecha, sube/baja por el hueco y entra por ARRIBA;
 * - salto largo (salta una columna o más) → canal por ENCIMA de todo;
 * - vuelta a una etapa anterior → canal por DEBAJO de todo;
 * - avance corto → curva suave como siempre.
 * Los canales corren fuera de las tarjetas y sólo usan los huecos entre
 * columnas, así ninguna línea atraviesa un nodo.
 *
 * `limites` = { min, max } alto/bajo del grafo; sin medida se usa la propia
 * arista (sólo afecta a pruebas que llaman esta función aislada).
 */
export function rutaDeArista(puntos, limites) {
  if (!puntos) return { d: "", etiqueta: null };
  const { x1, y1, x2, y2 } = puntos;
  const dx = x2 - x1;
  const min = limites && Number.isFinite(limites.min) ? limites.min : Math.min(y1, y2);
  const max = limites && Number.isFinite(limites.max) ? limites.max : Math.max(y1, y2);

  if (puntos.mismaColumna) {
    const alto = y2 - HUECO_LATERAL * 2;
    const pts = [
      { x: x1, y: y1 },
      { x: x1 + HUECO_LATERAL, y: y1 },
      { x: x1 + HUECO_LATERAL, y: alto },
      { x: x2, y: alto },
      { x: x2, y: y2 },
    ];
    return { d: rutaPolilinea(pts), etiqueta: puntoDeEtiqueta(pts) };
  }

  if (dx < 0) {
    // Salta hacia atrás: canal por debajo de todo el grafo.
    const canal = max + MARGEN_CANAL;
    const pts = [
      { x: x1, y: y1 },
      { x: x1 + HUECO_LATERAL, y: y1 },
      { x: x1 + HUECO_LATERAL, y: canal },
      { x: x2 - HUECO_LATERAL, y: canal },
      { x: x2 - HUECO_LATERAL, y: y2 },
      { x: x2, y: y2 },
    ];
    return { d: rutaPolilinea(pts), etiqueta: puntoDeEtiqueta(pts) };
  }

  if (dx > UMBRAL_SALTO) {
    // Salto largo: canal por encima del grafo (no cruza columnas intermedias).
    const techo = min - MARGEN_CANAL;
    const pts = [
      { x: x1, y: y1 },
      { x: x1 + HUECO_LATERAL, y: y1 },
      { x: x1 + HUECO_LATERAL, y: techo },
      { x: x2 - HUECO_LATERAL, y: techo },
      { x: x2 - HUECO_LATERAL, y: y2 },
      { x: x2, y: y2 },
    ];
    return { d: rutaPolilinea(pts), etiqueta: puntoDeEtiqueta(pts) };
  }

  // Avance normal: curva de la derecha del origen a la izquierda del destino.
  const curvatura = Math.max(36, dx / 2);
  return {
    d: `M ${x1} ${y1} C ${x1 + curvatura} ${y1}, ${x2 - curvatura} ${y2}, ${x2} ${y2}`,
    etiqueta: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 },
  };
}

export function LienzoFlujo({
  grafo,
  posiciones,
  vista,
  seleccion = null,
  conectando = null,
  diagnosticosPorNodo = {},
  onSeleccionarNodo,
  onFondo,
  onMoverNodo,
  onVista,
  onPuerto,
  onDesconectar,
  onCancelarConexion,
  // Release 1.11.6 (§4): en pantalla completa el lienzo debe ocupar TODO el
  // alto restante en vez de la altura fija por defecto (clamp de vh).
  alto,
  // §7: define si la rueda hace zoom sin modificador (sólo en el espacio
  // dedicado, donde no compite con el scroll del editor).
  pantallaCompleta = false,
}) {
  const nodos = Array.isArray(grafo?.nodos) ? grafo.nodos : [];
  const aristas = Array.isArray(grafo?.aristas) ? grafo.aristas : [];
  const [arrastre, setArrastre] = useState(null);
  const [pan, setPan] = useState(null);

  const nodosPorClave = useMemo(
    () => new Map(nodos.map((n) => [n.key, n])),
    [nodos]
  );

  // Release 1.11.6 (§7): zoom con rueda mediante listener NATIVO no-pasivo.
  // En React el onWheel es pasivo y preventDefault no surte efecto (tira un
  // warning en consola), por eso se registra a mano con { passive: false }.
  const contenedorRef = useRef(null);
  useEffect(() => {
    const el = contenedorRef.current;
    if (!el || !onVista) return;
    const alRueda = (e) => {
      const conModifier = e.ctrlKey || e.metaKey;
      // Sin modificador sólo se intercepta en pantalla completa: en modo
      // sección la rueda debe seguir haciendo scroll del editor.
      if (!conModifier && !pantallaCompleta) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      const zoomAnterior = vista?.zoom || 1;
      const zoom = clampZoom(zoomAnterior + delta);
      if (zoom === zoomAnterior) return;
      // Zoom alrededor del puntero: el punto bajo el cursor queda fijo.
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      onVista({
        x: px - ((px - (vista?.x || 0)) / zoomAnterior) * zoom,
        y: py - ((py - (vista?.y || 0)) / zoomAnterior) * zoom,
        zoom,
      });
    };
    el.addEventListener("wheel", alRueda, { passive: false });
    return () => el.removeEventListener("wheel", alRueda);
  }, [onVista, vista, pantallaCompleta]);

  const posicionesEfectivas = useMemo(
    () =>
      arrastre
        ? { ...posiciones, [arrastre.clave]: arrastre.pos }
        : posiciones || {},
    [posiciones, arrastre]
  );

  const tamanoMundo = useMemo(() => {
    let ancho = 1600;
    let alto = 1000;
    Object.values(posicionesEfectivas).forEach((p) => {
      ancho = Math.max(ancho, (p?.x || 0) + ANCHO_NODO + 320);
      alto = Math.max(alto, (p?.y || 0) + ALTO_NODO + 240);
    });
    return { ancho, alto };
  }, [posicionesEfectivas]);

  // Release 1.11.6 (§6): alto y bajo reales del grafo. Los desvíos (saltos
  // largos y vueltas a etapas anteriores) se encajan en canales POR FUERA de
  // estas medidas, así nunca cruzan una tarjeta.
  const limitesMundo = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    nodos.forEach((n) => {
      const p = posicionesEfectivas[n.key];
      if (!p) return;
      min = Math.min(min, p.y);
      max = Math.max(max, p.y + altoNodo(n));
    });
    return Number.isFinite(min) ? { min, max } : null;
  }, [nodos, posicionesEfectivas]);

  const iniciarPan = (e) => {
    if (e.button === 1 || e.button === 2) return;
    setPan({ x0: e.clientX, y0: e.clientY, vista0: vista });
    e.currentTarget?.setPointerCapture?.(e.pointerId);
  };

  const iniciarMover = (nodo, e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const pos = posicionesEfectivas[nodo.key];
    if (!pos) return;
    e.preventDefault?.();
    e.currentTarget?.setPointerCapture?.(e.pointerId);
    setArrastre({
      clave: nodo.key,
      x0: e.clientX,
      y0: e.clientY,
      pos0: { ...pos },
      pos: { ...pos },
      movido: false,
    });
  };

  const alMover = (e) => {
    if (arrastre) {
      const zoom = vista?.zoom || 1;
      const dx = (e.clientX - arrastre.x0) / zoom;
      const dy = (e.clientY - arrastre.y0) / zoom;
      const pos = {
        x: Math.round(arrastre.pos0.x + dx),
        y: Math.round(arrastre.pos0.y + dy),
      };
      setArrastre({
        ...arrastre,
        pos,
        movido:
          arrastre.movido || Math.abs(pos.x - arrastre.pos0.x) > 2 || Math.abs(pos.y - arrastre.pos0.y) > 2,
      });
      return;
    }
    if (pan) {
      onVista &&
        onVista({
          ...pan.vista0,
          x: pan.vista0.x + (e.clientX - pan.x0),
          y: pan.vista0.y + (e.clientY - pan.y0),
        });
    }
  };

  const alSoltar = () => {
    // Un clic sin movimiento no ensucia el layout con un paso de historial.
    if (arrastre?.movido && onMoverNodo) onMoverNodo(arrastre.clave, arrastre.pos);
    setArrastre(null);
    setPan(null);
  };

  const cambiarZoom = (delta) => {
    if (!onVista) return;
    const zoom = clampZoom((vista?.zoom || 1) + delta);
    onVista({ ...(vista || { x: 0, y: 0 }), zoom });
  };

  const seleccionKey = seleccion?.key || null;
  const opcionConectando = conectando?.opcionId || null;

  return (
    <div
      className="relative rounded-lg overflow-hidden"
      style={{
        height: alto || "clamp(420px, 62vh, 720px)",
        backgroundColor: "var(--color-bg)",
        border: "1px solid var(--color-border)",
        touchAction: "none",
      }}
      onPointerMove={alMover}
      onPointerUp={alSoltar}
      onPointerLeave={arrastre || pan ? alSoltar : undefined}
      ref={contenedorRef}
      aria-label="Lienzo del constructor visual"
      role="application"
    >
      {/* Fondo: pan y deselección. Va debajo del mundo (pointer-events none). */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, color-mix(in srgb, var(--color-border) 70%, transparent) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          cursor: pan ? "grabbing" : "grab",
        }}
        onPointerDown={iniciarPan}
        onClick={() => onFondo && onFondo()}
      />

      <div
        className="absolute top-0 left-0"
        style={{
          width: tamanoMundo.ancho,
          height: tamanoMundo.alto,
          transform: `translate(${vista?.x || 0}px, ${vista?.y || 0}px) scale(${
            vista?.zoom || 1
          })`,
          transformOrigin: "0 0",
          pointerEvents: "none",
        }}
      >
        <svg
          width={tamanoMundo.ancho}
          height={tamanoMundo.alto}
          style={{ position: "absolute", top: 0, left: 0, overflow: "visible" }}
          aria-hidden="true"
        >
          <defs>
            <marker
              id="flecha-flujo"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 8 4 L 0 8 z" fill="var(--color-text-muted)" />
            </marker>
            <marker
              id="flecha-flujo-activa"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 8 4 L 0 8 z" fill="var(--color-accent)" />
            </marker>
          </defs>
          {aristas.map((arista) => {
            const puntos = puntosDeArista(arista, nodosPorClave, posicionesEfectivas);
            if (!puntos) return null;
            const ruta = rutaDeArista(puntos, limitesMundo);
            const activa =
              seleccionKey &&
              (arista.desde === seleccionKey || arista.hasta === seleccionKey);
            const color = activa
              ? "var(--color-accent)"
              : arista.tipo === "final"
              ? "var(--color-success)"
              : "var(--color-text-muted)";
            return (
              <g key={arista.id} data-arista={arista.id}>
                <path
                  d={ruta.d}
                  fill="none"
                  stroke={color}
                  strokeWidth={activa ? 2.4 : 1.4}
                  strokeDasharray={arista.tipo === "lineal" ? "4 3" : undefined}
                  markerEnd={`url(#${
                    activa ? "flecha-flujo-activa" : "flecha-flujo"
                  })`}
                  opacity={activa ? 1 : 0.72}
                >
                  <title>{`${arista.etiqueta || "Conexión"} → ${
                    nodosPorClave.get(arista.hasta)?.titulo || arista.hasta
                  }`}</title>
                </path>
                {puntos.conPuerto && ruta.etiqueta ? (
                  <text
                    x={ruta.etiqueta.x}
                    y={ruta.etiqueta.y - 5}
                    textAnchor="middle"
                    fontSize="9"
                    fill={color}
                    style={{ pointerEvents: "none" }}
                  >
                    {truncarEtiqueta(arista.etiqueta)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>

        {nodos.map((nodo) => (
          <div
            key={nodo.key}
            style={{ position: "absolute", pointerEvents: "auto", left: 0, top: 0 }}
          >
            <NodoFlujo
              nodo={nodo}
              posicion={posicionesEfectivas[nodo.key]}
              seleccionado={seleccionKey === nodo.key}
              esOrigenConexion={
                Boolean(conectando) && conectando.desdeKey === nodo.key
              }
              esDestinoConexion={
                Boolean(conectando) &&
                conectando.desdeKey !== nodo.key &&
                esNodoDestino(nodo)
              }
              opcionConectando={opcionConectando}
              diagnostico={diagnosticosPorNodo[nodo.key] || null}
              onSeleccionar={onSeleccionarNodo}
              onPuerto={onPuerto}
              onDesconectar={onDesconectar}
              onMoverInicio={iniciarMover}
            />
          </div>
        ))}
      </div>

      {nodos.length === 0 ? (
        <div
          className="absolute inset-0 flex items-center justify-center text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          El guion todavía no tiene nodos.
        </div>
      ) : null}

      {conectando ? (
        <div
          role="status"
          className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px]"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-accent)",
            color: "var(--color-text)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            maxWidth: "90%",
          }}
        >
          <span>
            Elegí una etapa, finalización o el Fin del guion como destino…
          </span>
          <button
            type="button"
            className="btn-base btn-sm"
            onClick={onCancelarConexion}
            style={{ color: "var(--color-text-muted)" }}
          >
            Cancelar
          </button>
        </div>
      ) : null}

      {/* Controles de zoom: no dependen de la rueda ni de medidas del DOM. */}
      <div className="absolute bottom-2 right-2 flex items-center gap-1">
        <button
          type="button"
          aria-label="Alejar"
          title="Alejar"
          className="btn-base btn-sm"
          onClick={() => cambiarZoom(-0.15)}
        >
          <Minus size={12} />
        </button>
        <span
          className="text-[10px] tabular-nums px-1"
          style={{ color: "var(--color-text-muted)", minWidth: 38, textAlign: "center" }}
        >
          {Math.round((vista?.zoom || 1) * 100)}%
        </span>
        <button
          type="button"
          aria-label="Acercar"
          title="Acercar"
          className="btn-base btn-sm"
          onClick={() => cambiarZoom(0.15)}
        >
          <Plus size={12} />
        </button>
        <button
          type="button"
          aria-label="Ajustar vista"
          title="Ajustar todo el diagrama"
          className="btn-base btn-sm"
          onClick={() => onVista && onVista({ ajustar: true })}
        >
          <Maximize size={12} />
        </button>
      </div>
    </div>
  );
}
