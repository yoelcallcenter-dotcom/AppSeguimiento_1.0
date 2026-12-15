import {
  normalizarSpeech,
  normalizarLayout,
  LAYOUT_VERSION,
} from "../interactiveSpeechModel";

/**
 * grafoSpeech.js (Release 1.11.1 — Constructor visual de flujos)
 *
 * Traduce el MISMO speech del asistente (etapas → preguntas → opciones) a un
 * grafo de nodos y conexiones para dibujarlo. No hay un segundo modelo: este
 * archivo es una VISTA derivada y pura; toda edición vuelve al modelo real
 * con los mutadores de `interactiveSpeechModel`.
 *
 * Mapeo decidido con el usuario (evita ~90 nodos en el guion ART):
 * - Inicio      → nodo sintético (startStepId).
 * - Etapa       → nodo con el speech/contenido de la etapa.
 * - Pregunta    → nodo; si tiene 2+ opciones se muestra como DECISIÓN.
 * - Opción      → PUERTO de salida del nodo pregunta (una arista por opción).
 * - Respuesta sugerida / Acción → propiedades de la opción, visibles como
 *   badges del puerto y editables en el panel (no son nodos aparte).
 * - Finalización→ un nodo por estadoFinal (+ uno genérico para
 *   finalizaLlamada sin estado). Fin del guion → nodo sintético de fin
 *   natural (no se puede conectar a mano: es la ausencia de destino).
 *
 * Reglas de conexión (idénticas a `resolverDestino` del runner):
 * 1) finalizaLlamada gana sobre targetStepId (el runner abre el cierre antes
 *    de resolver el destino).
 * 2) targetStepId válido → se entra a esa etapa (su contenido y su pregunta 0).
 * 3) sin destino → siguiente pregunta de la etapa; si era la última, siguiente
 *    etapa; si no hay más, Fin.
 *
 * El layout (`speech.layout`) es opcional y cosmético: se sanea con
 * `normalizarLayout` y nunca participa de la ejecución.
 */

export const TIPO_NODO = {
  INICIO: "inicio",
  ETAPA: "etapa",
  PREGUNTA: "pregunta",
  DECISION: "decision",
  FINAL: "final",
  FIN: "fin",
};

/** Dimensiones compartidas por el lienzo, el nodo y el cálculo de aristas. */
export const ANCHO_NODO = 300;
export const ALTO_CABECERA_NODO = 104;
export const ALTO_PUERTO = 30;
export const ALTO_NODO = ALTO_CABECERA_NODO + 8;
export const SEPARACION_FILAS = 56;
export const SEPARACION_PUERTOS = 24;

/**
 * Posiciones por defecto (Release 1.11.6, §5/§6). Antes había una X fija por
 * tipo de nodo (etapa/pregunta/final), lo que cruzaba las flechas de los
 * saltos entre etapas: ahora la X sale de la COLUMNA del nodo, que es su
 * profundidad en el flujo. Ver `layoutAutomatico`.
 */
export const X_INICIO = 40;
export const Y_INICIAL = 40;
/** Hueco horizontal entre columnas: por ahí pasan las flechas (§5). */
export const SEPARACION_COLUMNAS = 40;

/** Borde izquierdo de la columna `columna` (la columna 0 es Inicio). */
export const xDeColumna = (columna) =>
  X_INICIO + Math.max(0, columna) * (ANCHO_NODO + SEPARACION_COLUMNAS);

const preguntasDePaso = (paso) =>
  Array.isArray(paso?.preguntas) ? paso.preguntas : [];

const opcionesDePregunta = (pregunta) =>
  Array.isArray(pregunta?.opciones) ? pregunta.opciones : [];

export const claveEtapa = (stepId) => `etapa:${stepId}`;
export const clavePregunta = (preguntaId) => `pregunta:${preguntaId}`;
export const claveFinal = (estadoId) => `fin:${estadoId}`;

export const CLAVE_INICIO = "inicio";
export const CLAVE_FIN = "fin";

export const etiquetaTipoNodo = (tipo) =>
  ({
    [TIPO_NODO.INICIO]: "Inicio",
    [TIPO_NODO.ETAPA]: "Etapa",
    [TIPO_NODO.PREGUNTA]: "Pregunta",
    [TIPO_NODO.DECISION]: "Decisión",
    [TIPO_NODO.FINAL]: "Finalización",
    [TIPO_NODO.FIN]: "Fin",
  }[tipo] || "Nodo");

export const esNodoDestino = (nodo) =>
  Boolean(nodo) &&
  (nodo.tipo === TIPO_NODO.ETAPA ||
    nodo.tipo === TIPO_NODO.FINAL ||
    nodo.tipo === TIPO_NODO.FIN);

/** Alto real del nodo: los puertos empujan la tarjeta hacia abajo. */
export function altoNodo(nodo) {
  const puertos = Array.isArray(nodo?.salidas) ? nodo.salidas.length : 0;
  // Una pregunta sin opciones igual dibuja el puerto "Siguiente".
  const extra = puertos > 0 ? puertos : nodo?.tipo === TIPO_NODO.PREGUNTA || nodo?.tipo === TIPO_NODO.DECISION ? 1 : 0;
  return ALTO_NODO + extra * ALTO_PUERTO;
}

const truncar = (texto, max = 120) => {
  const limpio = String(texto || "").replace(/\s+/g, " ").trim();
  return limpio.length > max ? `${limpio.slice(0, max - 1)}…` : limpio;
};

const etiquetaPaso = (paso, index) => {
  const titulo = String(paso?.titulo || "").trim();
  return titulo || `Etapa ${index + 1}`;
};

/**
 * Construye el grafo visual. Es determinístico: mismas entradas → mismos
 * nodos, aristas e ids, lo que permite testearlo y usarlo como clave de memo.
 */
export function construirGrafo(speech) {
  const guion = normalizarSpeech(speech) || {};
  const steps = Array.isArray(guion.steps) ? guion.steps : [];
  const estados = Array.isArray(guion.estadosFinales) ? guion.estadosFinales : [];
  const nodos = [];
  const aristas = [];

  const nodoPorClave = new Map();
  const agregarNodo = (nodo) => {
    nodos.push(nodo);
    nodoPorClave.set(nodo.key, nodo);
    return nodo;
  };
  const agregarArista = (arista) => {
    aristas.push({
      ...arista,
      id: `${arista.desde}->${arista.hasta}#${arista.puertoId || "auto"}`,
    });
  };

  const indiceInicio = steps.findIndex((s) => s.id === guion.startStepId);
  const pasoInicio = indiceInicio >= 0 ? steps[indiceInicio] : null;

  // --- Inicio -------------------------------------------------------------
  const inicio = agregarNodo({
    key: CLAVE_INICIO,
    tipo: TIPO_NODO.INICIO,
    titulo: "Inicio",
    subtitulo: "Punto de entrada",
    resumen: pasoInicio
      ? `Comienza en "${etiquetaPaso(pasoInicio, indiceInicio)}".`
      : "El guion todavía no tiene una etapa inicial.",
    stepId: pasoInicio ? pasoInicio.id : null,
    salidas: [],
    entradas: 0,
  });
  if (pasoInicio) {
    agregarArista({
      desde: inicio.key,
      hasta: claveEtapa(pasoInicio.id),
      puertoId: null,
      etiqueta: "Inicio",
      tipo: "inicio",
    });
  }

  // --- Etapas y preguntas -------------------------------------------------
  steps.forEach((paso, i) => {
    const preguntas = preguntasDePaso(paso);
    const siguienteEtapaKey =
      i + 1 < steps.length ? claveEtapa(steps[i + 1].id) : CLAVE_FIN;
    const nodoEtapa = agregarNodo({
      key: claveEtapa(paso.id),
      tipo: TIPO_NODO.ETAPA,
      titulo: etiquetaPaso(paso, i),
      subtitulo: `Etapa ${i + 1}`,
      resumen:
        truncar(paso.contenido) ||
        truncar(paso.objetivo) ||
        "Sin contenido de speech.",
      objetivo: paso.objetivo || "",
      contenido: paso.contenido || "",
      stepId: paso.id,
      stepIndex: i,
      totalPreguntas: preguntas.length,
      salidas: [],
      entradas: 0,
      siguienteKey: siguienteEtapaKey,
    });

    if (!preguntas.length) {
      agregarArista({
        desde: nodoEtapa.key,
        hasta: siguienteEtapaKey,
        puertoId: null,
        etiqueta: "Continúa",
        tipo: "lineal",
      });
      return;
    }

    // La entrada a una etapa muestra su contenido y luego la primera pregunta.
    agregarArista({
      desde: nodoEtapa.key,
      hasta: clavePregunta(preguntas[0].id),
      puertoId: null,
      etiqueta: "Speech",
      tipo: "entrada",
    });

    preguntas.forEach((pr, j) => {
      const opciones = opcionesDePregunta(pr);
      const siguientePreguntaKey =
        j + 1 < preguntas.length ? clavePregunta(preguntas[j + 1].id) : siguienteEtapaKey;
      const esDecision = opciones.length >= 2;
      const salidas = [];

      if (!opciones.length) {
        agregarArista({
          desde: clavePregunta(pr.id),
          hasta: siguientePreguntaKey,
          puertoId: null,
          etiqueta: "Siguiente",
          tipo: "lineal",
        });
      }

      opciones.forEach((op) => {
        let destinoKey = siguientePreguntaKey;
        let tipo = "lineal";
        let destinoLabel = "";

        if (op.finalizaLlamada) {
          tipo = "final";
          if (op.estadoFinalId && estados.some((e) => e.id === op.estadoFinalId)) {
            destinoKey = claveFinal(op.estadoFinalId);
          } else {
            destinoKey = CLAVE_FIN;
          }
        } else if (
          typeof op.targetStepId === "string" &&
          op.targetStepId &&
          steps.some((s) => s.id === op.targetStepId)
        ) {
          tipo = "opcion";
          destinoKey = claveEtapa(op.targetStepId);
        }

        const destino = nodoPorClave.get(destinoKey);
        destinoLabel = destino ? destino.titulo : "";
        salidas.push({
          opcionId: op.id,
          texto: op.texto || "Respuesta sin texto",
          tipo,
          destinoKey,
          destinoLabel,
          respuestaSugerida: op.respuestaSugerida || "",
          accion: op.accion || "",
          requiereAclaracion: Boolean(op.requiereAclaracion),
          finalizaLlamada: Boolean(op.finalizaLlamada),
          estadoFinalId: op.estadoFinalId || null,
          moduloId: op.moduloId || null,
          targetStepId: op.targetStepId || null,
        });

        agregarArista({
          desde: clavePregunta(pr.id),
          hasta: destinoKey,
          puertoId: op.id,
          etiqueta: op.texto || "(sin texto)",
          tipo,
        });
      });

      agregarNodo({
        key: clavePregunta(pr.id),
        tipo: esDecision ? TIPO_NODO.DECISION : TIPO_NODO.PREGUNTA,
        titulo: pr.texto || "Pregunta sin texto",
        subtitulo: `Pregunta ${j + 1} · Etapa ${i + 1}`,
        resumen: opciones.length
          ? `${opciones.length} respuesta${opciones.length !== 1 ? "s" : ""}`
          : "Sin respuestas",
        stepId: paso.id,
        stepIndex: i,
        preguntaId: pr.id,
        preguntaIndex: j,
        obligatoria: Boolean(pr.obligatoria),
        salidas,
        entradas: 0,
        siguienteKey: siguientePreguntaKey,
        totalRespuestas: opciones.length,
        respuestasSugeridas: opciones.filter((op) => op.respuestaSugerida).length,
        acciones: opciones.filter((op) => op.accion).length,
        finalizaciones: opciones.filter((op) => op.finalizaLlamada).length,
      });
    });
  });

  // --- Finalizaciones y fin natural --------------------------------------
  estados.forEach((estado) => {
    agregarNodo({
      key: claveFinal(estado.id),
      tipo: TIPO_NODO.FINAL,
      titulo: estado.nombre || "Estado final sin nombre",
      subtitulo: "Finalización",
      resumen: "Cierra la llamada con este resultado.",
      estadoFinalId: estado.id,
      salidas: [],
      entradas: 0,
    });
  });
  agregarNodo({
    key: CLAVE_FIN,
    tipo: TIPO_NODO.FIN,
    titulo: "Fin del guion",
    subtitulo: "Fin sin estado",
    resumen:
      "El recorrido termina sin registrar un estado final. Conectá una respuesta a una Finalización si querés un cierre explícito.",
    salidas: [],
    entradas: 0,
  });

  // --- Etiquetas de destino (segunda pasada) -----------------------------
  // Los nodos se crean en orden y una opción puede apuntar a una etapa que
  // todavía no existía cuando se armó el puerto. Se resuelven al final para
  // que TODAS las aristas muestren el nombre real del destino.
  nodos.forEach((n) => {
    (n.salidas || []).forEach((salida) => {
      const destino = nodoPorClave.get(salida.destinoKey);
      salida.destinoLabel = destino ? destino.titulo : "";
    });
  });

  // --- Entradas por nodo (para el panel y el resumen) --------------------
  const entradas = new Map();
  aristas.forEach((a) => {
    entradas.set(a.hasta, (entradas.get(a.hasta) || 0) + 1);
  });
  nodos.forEach((n) => {
    n.entradas = entradas.get(n.key) || 0;
  });

  return { nodos, aristas };
}

export function nodoPorClave(grafo, clave) {
  return (grafo?.nodos || []).find((n) => n.key === clave) || null;
}

export function clavesDeGrafo(grafo) {
  return new Set((grafo?.nodos || []).map((n) => n.key));
}

/** Finalización o Fin del guion: siempre van en la última columna. */
const esNodoFinal = (nodo) =>
  nodo.tipo === TIPO_NODO.FINAL || nodo.tipo === TIPO_NODO.FIN;

/**
 * Columna de cada nodo (Release 1.11.6, §5/§6).
 *
 * Reglas:
 * - Inicio arranca en la columna 0 y cada etapa queda a la derecha de todo lo
 *   que la alimenta: el flujo se lee de izquierda a derecha y dos ramas que
 *   llegan al mismo nivel comparten columna → van en paralelo (§5).
 * - Las preguntas van en la MISMA columna que su etapa (arista de coste 0):
 *   cada columna se lee como "la etapa y lo que pregunta", que es como se
 *   explica el guion, y el diagrama ocupa unos el doble de ancho que una
 *   columna por nodo.
 * - Las finalizaciones se fuerzan a la última columna: los finales cierran a
 *   la derecha (§5).
 * - Un guion puede tener ciclos (una opción que vuelve a una etapa anterior):
 *   como en todo DFS, las aristas que cierran el ciclo se descartan acá para
 *   que ningún nodo se quede sin columna. Sólo cambia la posición de las
 *   tarjetas: las conexiones funcionales no se tocan (§6/§10).
 *
 * Es determinístico y no usa librerías de diagramación.
 */
function columnasDeNodos(grafo, nodos) {
  const porClave = new Map(nodos.map((n) => [n.key, n]));
  const hijos = new Map(nodos.map((n) => [n.key, []]));
  (Array.isArray(grafo?.aristas) ? grafo.aristas : []).forEach((a) => {
    if (hijos.has(a.desde) && hijos.has(a.hasta)) hijos.get(a.desde).push(a.hasta);
  });

  // --- 1) Ciclos: DFS y descarte de las aristas que cierran vuelta --------
  const estado = new Map(); // 1 = en curso, 2 = listo
  const orden = []; // post-orden; invertido = orden topológico
  const descartadas = new Set();
  const clasificar = (key) => {
    if (estado.get(key)) return;
    estado.set(key, 1);
    hijos.get(key).forEach((hijo) => {
      // Arista de vuelta (el destino está en la pila): no suma nivel.
      if (estado.get(hijo) === 1) descartadas.add(`${key}->${hijo}`);
      else clasificar(hijo);
    });
    estado.set(key, 2);
    orden.push(key);
  };
  const raiz = nodos.find((n) => n.tipo === TIPO_NODO.INICIO);
  if (raiz) clasificar(raiz.key);
  nodos.forEach((n) => clasificar(n.key)); // lo que Inicio no alcanza
  const topologico = orden.slice().reverse();

  // --- 2) Quién tiene aristas de entrada (los demás son "huérfanos") ------
  const conEntrada = new Set();
  topologico.forEach((key) =>
    hijos.get(key).forEach((hijo) => {
      if (!descartadas.has(`${key}->${hijo}`)) conEntrada.add(hijo);
    })
  );

  const etapas = nodos.filter((n) => n.tipo === TIPO_NODO.ETAPA);
  const etapaPorStep = new Map(etapas.map((e) => [e.stepId, e]));
  const esPregunta = (nodo) =>
    nodo.tipo === TIPO_NODO.PREGUNTA || nodo.tipo === TIPO_NODO.DECISION;

  // --- 3) Pistas de huérfanos + relajación, hasta que deje de moverse -----
  // Se itera porque una etapa huérfana sólo sabe su columna cuando lo es su
  // antecesora, y eso recién entonces mueve a sus preguntas. Al ser un grafo
  // sin ciclos converge en pocas vueltas (tope = nodos).
  const columna = new Map(nodos.map((n) => [n.key, 0]));
  const claveDe = (map) => [...map].map(([k, v]) => `${k}:${v}`).join(",");
  for (let vuelta = 0; vuelta <= nodos.length; vuelta++) {
    const antes = claveDe(columna);

    // Sin ninguna arista de entrada: a la derecha de SU contexto en el orden
    // del modelo (etapa anterior / su propia etapa), no en la columna 0.
    nodos.forEach((nodo) => {
      if (
        conEntrada.has(nodo.key) ||
        esNodoFinal(nodo) ||
        nodo.tipo === TIPO_NODO.INICIO
      ) {
        return;
      }
      let piso = 0;
      if (nodo.tipo === TIPO_NODO.ETAPA) {
        const i = etapas.indexOf(nodo);
        const anterior = i > 0 ? etapas[i - 1] : null;
        piso = anterior ? (columna.get(anterior.key) || 0) + 1 : 1;
      } else if (nodo.stepId && etapaPorStep.has(nodo.stepId)) {
        piso = columna.get(etapaPorStep.get(nodo.stepId).key) || 0;
      }
      if (piso > columna.get(nodo.key)) columna.set(nodo.key, piso);
    });

    // Relajación en orden topológico: la columna del destino es la mayor de
    // sus orígenes más el coste (0 dentro de la etapa, 1 entre etapas).
    topologico.forEach((key) => {
      const origen = columna.get(key);
      hijos.get(key).forEach((hijo) => {
        if (descartadas.has(`${key}->${hijo}`)) return;
        const destino = porClave.get(hijo);
        const siguiente = origen + (esPregunta(destino) ? 0 : 1);
        if (siguiente > columna.get(hijo)) columna.set(hijo, siguiente);
      });
    });

    if (claveDe(columna) === antes) break;
  }

  return columna;
}

/**
 * Layout automático por profundidad (Release 1.11.6, §5/§6).
 *
 * Cómo se lee ahora el diagrama:
 * - Inicio arranca en la columna 0 y cada nivel queda a la derecha del
 *   anterior: el flujo se lee de izquierda a derecha (§5).
 * - Dos ramas que llegan al mismo nivel comparten columna → quedan en
 *   paralelo, una debajo de la otra, sin pisarse.
 * - Las finalizaciones y el Fin se fuerzan a la ÚLTIMA columna: los finales
 *   cierran a la derecha (§5).
 * - Dentro de una columna las tarjetas se apilan con su alto real más la
 *   separación y la columna se centra sobre el alto total: no hay solapes y
 *   un Inicio de un solo nodo no queda colgado arriba (§6).
 *
 * Antes cada etapa caía en una fila fija (X_ETAPA/X_PREGUNTA/X_FINAL) y las
 * posiciones guardadas pisaban las automáticas, así que las tarjetas se
 * superponían y las opciones que volvían a una etapa anterior dibujaban la
 * flecha al revés por el medio del grafo.
 *
 * Es determinístico (mismos nodos → mismas posiciones), no usa librerías de
 * diagramación y jamás toca `aristas`: el layout es cosmético (§6/§10).
 */
export function layoutAutomatico(grafo) {
  const nodos = Array.isArray(grafo?.nodos) ? grafo.nodos : [];
  const posiciones = {};
  if (!nodos.length) return posiciones;

  const columnaDe = columnasDeNodos(grafo, nodos);
  const porClave = new Map(nodos.map((n) => [n.key, n]));
  const esPregunta = (nodo) =>
    nodo.tipo === TIPO_NODO.PREGUNTA || nodo.tipo === TIPO_NODO.DECISION;

  // Última columna: a la derecha de todo nivel existente (finales a la derecha).
  let columnaMaxima = 0;
  nodos.forEach((nodo) => {
    if (!esNodoFinal(nodo)) {
      columnaMaxima = Math.max(columnaMaxima, columnaDe.get(nodo.key) || 0);
    }
  });
  const columnaFinal = columnaMaxima + 1;

  // Agrupa por columna conservando el orden del modelo (etapa → sus preguntas
  // → siguiente etapa), que es el orden natural del guion.
  const columnas = new Map();
  nodos.forEach((nodo, indice) => {
    const columna = esNodoFinal(nodo) ? columnaFinal : columnaDe.get(nodo.key) || 0;
    if (!columnas.has(columna)) columnas.set(columna, []);
    columnas.get(columna).push({ key: nodo.key, indice });
  });

  // Orden de fila: primero por la columna del nodo que alimenta (una
  // finalización queda a la altura de la etapa que la alcanza y no cruza el
  // resto) y, a igual columna, por el orden del modelo.
  const alimentadores = new Map();
  const subir = (clave, columna) => {
    const previo = alimentadores.get(clave);
    if (previo === undefined || columna > previo) alimentadores.set(clave, columna);
  };
  (Array.isArray(grafo?.aristas) ? grafo.aristas : []).forEach((a) => {
    if (columnaDe.has(a.desde) && columnaDe.has(a.hasta)) {
      subir(a.hasta, columnaDe.get(a.desde));
    }
  });
  // Toda pregunta cuelga de SU etapa, aunque no tenga arista de entrada (caso
  // de una pregunta huérfana): así nunca queda por encima de su etapa.
  nodos.forEach((nodo) => {
    if (!esPregunta(nodo) || !nodo.stepId) return;
    const etapa = nodos.find(
      (n) => n.tipo === TIPO_NODO.ETAPA && n.stepId === nodo.stepId
    );
    if (etapa) subir(nodo.key, columnaDe.get(etapa.key) || 0);
  });
  // Columna efectiva de un nodo (los finales van todos a la última, no a la suya).
  const columnaEfectiva = (clave) => {
    const nodo = porClave.get(clave);
    return esNodoFinal(nodo) ? columnaFinal : columnaDe.get(clave) || 0;
  };
  columnas.forEach((fila) => {
    fila.sort((a, b) => {
      // Nunca más abajo que "su columna - 1": una opción que vuelve desde una
      // etapa más profunda no debería reordenar la columna destino.
      const baseA = Math.min(
        alimentadores.has(a.key) ? alimentadores.get(a.key) : -1,
        columnaEfectiva(a.key) - 1
      );
      const baseB = Math.min(
        alimentadores.has(b.key) ? alimentadores.get(b.key) : -1,
        columnaEfectiva(b.key) - 1
      );
      if (baseA !== baseB) return baseA - baseB;
      return a.indice - b.indice;
    });
  });

  const indices = [...columnas.keys()].sort((a, b) => a - b);
  const altoDeColumna = (columna) =>
    columnas
      .get(columna)
      .reduce(
        (suma, item) => suma + altoNodo(porClave.get(item.key)) + SEPARACION_FILAS,
        -SEPARACION_FILAS
      );
  const altoMaximo = Math.max(...indices.map(altoDeColumna));

  indices.forEach((columna) => {
    // Centrado vertical de la columna (sólo desplaza la columna entera, así
    // que no puede generar solapes).
    let y = Y_INICIAL + (altoMaximo - altoDeColumna(columna)) / 2;
    columnas.get(columna).forEach((item) => {
      posiciones[item.key] = { x: xDeColumna(columna), y: Math.round(y) };
      y += altoNodo(porClave.get(item.key)) + SEPARACION_FILAS;
    });
  });

  return posiciones;
}

/**
 * Combina layout automático + posiciones guardadas. Las guardadas mandan; así
 * mover un nodo no reorganiza el resto. `normalizarLayout` descarta basura.
 */
export function posicionesConLayout(grafo, layout) {
  const guardadas = normalizarLayout(layout)?.nodos || {};
  return { ...layoutAutomatico(grafo), ...guardadas };
}

/** Layout saneado y podado a los nodos que existen HOY en el grafo. */
export function podarLayout(grafo, layout) {
  const validas = clavesDeGrafo(grafo);
  const nodos = {};
  Object.entries(normalizarLayout(layout)?.nodos || {}).forEach(([clave, pos]) => {
    if (validas.has(clave)) nodos[clave] = pos;
  });
  return { version: LAYOUT_VERSION, nodos };
}

/** Devuelve un speech nuevo con una posición, sin bumpear versión/fecha. */
export function conPosicionNodo(speech, clave, posicion) {
  if (!speech || !posicion) return speech;
  const nodos = {
    ...(speech.layout && speech.layout.nodos ? speech.layout.nodos : {}),
    [clave]: { x: Math.round(posicion.x), y: Math.round(posicion.y) },
  };
  return { ...speech, layout: { version: LAYOUT_VERSION, ...(speech.layout || {}), nodos } };
}

/**
 * Devuelve un speech nuevo con un layout completo (auto-organizar). Conserva
 * `vista` si existía: auto-organizar no debe cambiar el zoom/pan del usuario.
 */
export function conLayoutCompleto(speech, nodos) {
  return {
    ...speech,
    layout: { version: LAYOUT_VERSION, ...(speech?.layout || {}), nodos },
  };
}

/**
 * Vista (pan/zoom) que entra todo el diagrama en el lienzo. En jsdom las
 * medidas son 0: se devuelve una vista usable en vez de dividir por cero.
 */
export function calcularVistaAjustada(posiciones, grafo, ancho, alto, margen = 48) {
  const nodos = Array.isArray(grafo?.nodos) ? grafo.nodos : [];
  if (!nodos.length) return { x: margen, y: margen, zoom: 1 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  nodos.forEach((n) => {
    const pos = posiciones[n.key];
    if (!pos) return;
    minX = Math.min(minX, pos.x);
    minY = Math.min(minY, pos.y);
    maxX = Math.max(maxX, pos.x + ANCHO_NODO);
    maxY = Math.max(maxY, pos.y + altoNodo(n));
  });
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return { x: margen, y: margen, zoom: 1 };
  }
  const anchoContenido = Math.max(1, maxX - minX);
  const altoContenido = Math.max(1, maxY - minY);
  if (!(ancho > 0) || !(alto > 0)) {
    return { x: margen, y: margen, zoom: 1 };
  }
  const zoom = Math.min(
    1.1,
    // Release 1.11.6 (§7): piso 0.12 (antes 0.25) para que "Ajustar todo"
    // encuadre guiones largos en vez de dejarlos cortados.
    Math.max(0.12, Math.min((ancho - margen * 2) / anchoContenido, (alto - margen * 2) / altoContenido))
  );
  return {
    x: (ancho - anchoContenido * zoom) / 2 - minX * zoom,
    y: (alto - altoContenido * zoom) / 2 - minY * zoom,
    zoom,
  };
}

/** Centra un nodo en el lienzo conservando el zoom actual. */
export function centrarVistaEnNodo(posiciones, nodo, vista, ancho, alto) {
  const pos = posiciones[nodo.key];
  if (!pos || !(ancho > 0) || !(alto > 0)) return vista;
  return {
    ...vista,
    x: ancho / 2 - (pos.x + ANCHO_NODO / 2) * vista.zoom,
    y: alto / 2 - (pos.y + altoNodo(nodo) / 2) * vista.zoom,
  };
}
