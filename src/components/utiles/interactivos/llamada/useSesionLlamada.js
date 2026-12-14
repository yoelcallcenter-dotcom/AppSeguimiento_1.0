/**
 * useSesionLlamada.js (Release 1.11.2 — Modo llamada)
 *
 * Hook que conecta el motor puro `sesionLlamada.js` con React. Es la ÚNICA
 * fuente de estado de una llamada: lo usan `SpeechRunner` (Vista rápida y
 * vista previa del constructor) y `ModoLlamada` (pantalla nueva), así el
 * comportamiento de navegación/gates/finalización es idéntico en ambos.
 *
 * Por qué un hook y no duplicar lógica en cada pantalla: el runner de 1.11.0
 * mezclaba estado y JSX; extraerlo permite que las dos presentaciones
 * compartan reglas sin cambiar el DOM del runner existente (sus tests y la
 * vista previa 1.11.1 siguen pasando).
 *
 * Persistencia: `onCambio` solo se invoca cuando la sesión tuvo una
 * interacción real (`sesionTocada`). Abrir el Modo llamada y salir sin tocar
 * nada NO crea una llamada pendiente.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  normalizarSpeech,
  validarSpeech,
  camposObligatoriosPendientes,
  camposRegistroDeSpeech,
} from "../interactiveSpeechModel";
import { visibilidadCampos, validarRegistro } from "../plantillaRegistro";
import {
  actualizarFichaSesion,
  aplicarCambio as aplicarCambioPuro,
  analizarCambio as analizarCambioPuro,
  atras as atrasPuro,
  avanzar as avanzarPuro,
  claveAclaracion,
  confirmarSesion as confirmarSesionPuro,
  crearSesion,
  datosCasoDesdeRegistro,
  elegirOpcion as elegirOpcionPuro,
  finalizarSesion,
  irAPaso as irAPasoPuro,
  limpiarFichaSesion,
  limpiarBorrador as limpiarBorradorPuro,
  puedeAtras,
  registrarConsultada as registrarConsultadaPuro,
  reiniciarSesion,
  registroParaHistorial,
  resumenSesion,
  sesionTocada,
  setAclaracionSesion,
  setCampoRegistro,
  setCreacionSesion,
  setFichaSesion,
  setNotasSesion,
  toggleCompletada as toggleCompletadaPuro,
} from "./sesionLlamada";
// Release 1.11.5: la ficha de caso se arma con el mapeo explícito del speech.
// `normalizarFicha` se aplica al leer (no al guardar) para que un borrador
// restaurado de otra versión se adapte sin migraciones destructivas.
import { fichaDesdeSesion, normalizarFicha } from "./fichaCaso";

const pasosDe = (guion) => (Array.isArray(guion?.steps) ? guion.steps : []);

export function useSesionLlamada({
  speech,
  sesionInicial = null,
  onCambio,
  // Release 1.11.5: `config` aporta el operador para armar la HORA y se usa
  // sólo en la ficha; no altera el resto del motor.
  config = {},
} = {}) {
  // Normalización defensiva: un guion v1 guardado se ejecuta igual; es
  // idempotente y no reescribe storage (mismo criterio que el runner 1.11.0).
  const guion = useMemo(() => normalizarSpeech(speech) || {}, [speech]);
  const steps = useMemo(() => pasosDe(guion), [guion]);
  const errores = useMemo(() => validarSpeech(guion), [guion]);

  const [sesion, setSesion] = useState(() => sesionInicial || crearSesion(guion));

  // Ref espejo: las acciones son síncronas y necesitan la sesión MÁS RECIENTE
  // sin depender del cierre de render (mismo patrón que useStorage).
  const sesionRef = useRef(sesion);
  sesionRef.current = sesion;

  const onCambioRef = useRef(onCambio);
  onCambioRef.current = onCambio;
  useEffect(() => {
    if (sesionTocada(sesion)) onCambioRef.current?.(sesion);
  }, [sesion]);

  // --- Derivados de la posición actual ------------------------------------
  const pasoIdx = steps.findIndex((s) => s && s.id === sesion.pasoId);
  const paso = pasoIdx >= 0 ? steps[pasoIdx] : null;
  const preguntas = useMemo(
    () => (paso && Array.isArray(paso.preguntas) ? paso.preguntas : []),
    [paso]
  );
  const pregunta = preguntas[sesion.preguntaIdx] || null;
  const opciones = useMemo(
    () => (pregunta && Array.isArray(pregunta.opciones) ? pregunta.opciones : []),
    [pregunta]
  );
  const campos = useMemo(
    () => (paso && Array.isArray(paso.camposRegistro) ? paso.camposRegistro : []),
    [paso]
  );
  const estadosFinales = useMemo(
    () => (Array.isArray(guion.estadosFinales) ? guion.estadosFinales : []),
    [guion]
  );

  // 1.11.3: campos efectivos (plantilla + etapas), visibilidad y completitud.
  // El runner sigue usando `campos` (etapa actual) para no cambiar su DOM.
  const camposRegistro = useMemo(() => camposRegistroDeSpeech(guion), [guion]);
  const visibilidad = useMemo(
    () => visibilidadCampos(camposRegistro, sesion.registro),
    [camposRegistro, sesion.registro]
  );
  const validacionRegistro = useMemo(
    () => validarRegistro(camposRegistro, sesion.registro, { soloVisibles: true }),
    [camposRegistro, sesion.registro]
  );
  const resumen = useMemo(
    () => resumenSesion(guion, sesion),
    [guion, sesion]
  );

  // Release 1.11.5: ficha de caso y resultado de creación. Se normalizan en
  // lectura para que una ficha restaurada de storage siempre tenga la forma
  // vigente (cita/horario recalculados, sin datos inventados).
  const ficha = useMemo(
    () => (sesion.ficha ? normalizarFicha(sesion.ficha, { config }) : null),
    [sesion.ficha, config]
  );
  const creacion = sesion.creacion || null;

  const pendiente = useMemo(
    () => opciones.find((o) => o && o.id === sesion.borradorOpcionId) || null,
    [opciones, sesion.borradorOpcionId]
  );

  // Aclaración de la opción en borrador (la clave es estable al navegar).
  const clavePend = pendiente
    ? claveAclaracion(sesion.pasoId, sesion.preguntaIdx, pendiente.id)
    : "";
  const textoAclaracion = clavePend ? sesion.aclaraciones[clavePend] || "" : "";
  const bloqueoAclaracion =
    Boolean(pendiente?.requiereAclaracion) && !textoAclaracion.trim();

  // `historial` conserva el contrato del runner (solo necesita longitud):
  // posiciones anteriores a la actual; en la pantalla de fin incluye la última
  // posición real para que "Atrás" siga habilitado.
  const historial = useMemo(() => {
    const hasta = sesion.indice + (sesion.enFin ? 1 : 0);
    return (sesion.camino || []).slice(0, Math.max(0, hasta));
  }, [sesion.camino, sesion.indice, sesion.enFin]);

  const completadas = useMemo(
    () => new Set(Array.isArray(sesion.completadas) ? sesion.completadas : []),
    [sesion.completadas]
  );

  const estadoFinalNombre = useMemo(() => {
    const estado = estadosFinales.find((e) => e && e.id === sesion.estadoFinalId);
    return estado?.nombre || "";
  }, [estadosFinales, sesion.estadoFinalId]);

  const pendientes = useMemo(
    () =>
      paso
        ? camposObligatoriosPendientes(guion, paso.id, sesion.registro)
        : [],
    [guion, paso, sesion.registro]
  );

  // --- Acciones -----------------------------------------------------------
  const reemplazar = useCallback((resultado) => {
    const nueva = resultado?.sesion || resultado;
    if (nueva) setSesion(nueva);
    return resultado?.evento || null;
  }, []);

  const avanzar = useCallback(
    () => reemplazar(avanzarPuro(sesionRef.current, guion)),
    [guion, reemplazar]
  );

  const atras = useCallback(() => {
    setSesion((prev) => atrasPuro(prev));
  }, []);

  const irA = useCallback(
    (stepId) => {
      setSesion((prev) => irAPasoPuro(prev, guion, stepId));
    },
    [guion]
  );

  const reiniciar = useCallback(() => {
    setSesion((prev) => reiniciarSesion(prev, guion));
  }, [guion]);

  const elegir = useCallback((opcionId) => {
    setSesion((prev) => elegirOpcionPuro(prev, opcionId));
  }, []);

  const cambiar = useCallback(() => {
    setSesion((prev) => limpiarBorradorPuro(prev));
  }, []);

  const toggleCompletada = useCallback(() => {
    setSesion((prev) =>
      toggleCompletadaPuro(prev, prev.enFin ? null : prev.pasoId)
    );
  }, []);

  const setCampo = useCallback(
    (campoId, valor) => {
      // `guion` permite recalcular condiciones al editar a mano (1.11.3).
      setSesion((prev) => setCampoRegistro(prev, campoId, valor, guion));
    },
    [guion]
  );

  const setAclaracion = useCallback((clave, texto) => {
    setSesion((prev) => setAclaracionSesion(prev, clave, texto));
  }, []);

  const setNotas = useCallback((notas) => {
    setSesion((prev) => setNotasSesion(prev, notas));
  }, []);

  const registrarConsultada = useCallback((id) => {
    setSesion((prev) => registrarConsultadaPuro(prev, id));
  }, []);

  // --- Ficha de caso y creación (Release 1.11.5) --------------------------
  const setFicha = useCallback((nueva) => {
    setSesion((prev) => setFichaSesion(prev, nueva));
  }, []);

  const actualizarFicha = useCallback((cambios) => {
    setSesion((prev) => actualizarFichaSesion(prev, cambios));
  }, []);

  const limpiarFicha = useCallback(() => {
    setSesion((prev) => limpiarFichaSesion(prev));
  }, []);

  const setCreacion = useCallback((resultado) => {
    setSesion((prev) => setCreacionSesion(prev, resultado));
  }, []);

  /**
   * Ficha sugerida a partir del registro actual del speech. No persiste: la
   * UI decide cuándo abrir la vista previa y guardar el borrador.
   */
  const fichaSugerida = useCallback(
    () => fichaDesdeSesion(guion, sesionRef.current, { config }),
    [guion, config]
  );

  const finalizar = useCallback(
    (estadoFinalId) => {
      // Actualiza la ref de forma sincrónica: `confirmar` se llama en el mismo
      // evento y necesita ver la sesión ya finalizada (1.11.3).
      const nueva = finalizarSesion(sesionRef.current, guion, estadoFinalId);
      sesionRef.current = nueva;
      setSesion(nueva);
      return nueva;
    },
    [guion]
  );

  /**
   * Confirma el registro (paso explícito de 1.11.3). Devuelve el evento:
   * `registro-incompleto` si faltan obligatorios, o `registro-confirmado` con
   * el resumen y el mapeo al caso. `permitirParcial` deja guardar con faltantes
   * (el operador lo decide en la pantalla de cierre).
   */
  const confirmar = useCallback(
    (opciones = {}) => {
      const resultado = confirmarSesionPuro(
        sesionRef.current,
        guion,
        opciones
      );
      if (resultado.sesion) {
        sesionRef.current = resultado.sesion;
        setSesion(resultado.sesion);
      }
      return resultado.evento;
    },
    [guion]
  );

  const datosCaso = useCallback(
    () => datosCasoDesdeRegistro(guion, sesionRef.current),
    [guion]
  );

  const snapshotHistorial = useCallback(
    (estadoFinal) =>
      registroParaHistorial(guion, sesionRef.current, { estadoFinal }),
    [guion]
  );

  const analizarCambio = useCallback(
    (clave, opcionId) => analizarCambioPuro(sesionRef.current, guion, clave, opcionId),
    [guion]
  );

  const aplicarCambio = useCallback(
    (clave, opcionId) =>
      reemplazar(aplicarCambioPuro(sesionRef.current, guion, clave, opcionId)),
    [guion, reemplazar]
  );

  return {
    // Datos del guion
    guion,
    steps,
    errores,
    // Posición y contenido
    paso,
    pasoIdx,
    preguntas,
    pregunta,
    opciones,
    campos,
    estadosFinales,
    pendiente,
    pendientes,
    clavePend,
    textoAclaracion,
    bloqueoAclaracion,
    // Sesión
    sesion,
    pos: { stepId: sesion.enFin ? null : sesion.pasoId, preguntaIdx: sesion.preguntaIdx },
    historial,
    // Camino completo (posiciones visitadas) e índice actual. El Modo llamada
    // los usa para el breadcrumb del recorrido real; la Vista rápida no los
    // necesita, pero compartirlos no cambia su comportamiento.
    camino: sesion.camino,
    indice: sesion.indice,
    puedeAtras: puedeAtras(sesion),
    // ¿Hubo interacción real? El diálogo de salida lo usa para no hablar de
    // "datos cargados" cuando solo se abrió la pantalla y no se tocó nada.
    tocada: sesionTocada(sesion),
    enFin: sesion.enFin,
    respuestas: sesion.respuestas,
    registro: sesion.registro,
    // 1.11.3: plantilla de registro y estado de completitud.
    camposRegistro,
    visibilidad,
    origen: sesion.origen || {},
    incompatibles: sesion.incompatibles || [],
    validacionRegistro,
    resumen,
    confirmada: sesion.confirmada,
    aclaraciones: sesion.aclaraciones,
    completadas,
    consultadas: sesion.consultadas,
    notas: sesion.notas,
    finalizada: sesion.finalizada,
    estadoFinalId: sesion.estadoFinalId,
    estadoFinalNombre,
    // Release 1.11.5: ficha de caso (borrador persistido) y creación.
    ficha,
    creacion,
    // Acciones
    avanzar,
    atras,
    irA,
    reiniciar,
    elegir,
    cambiar,
    toggleCompletada,
    setCampo,
    setAclaracion,
    setNotas,
    registrarConsultada,
    finalizar,
    confirmar,
    datosCaso,
    snapshotHistorial,
    analizarCambio,
    aplicarCambio,
    // 1.11.5
    setFicha,
    actualizarFicha,
    limpiarFicha,
    setCreacion,
    fichaSugerida,
  };
}

export default useSesionLlamada;
