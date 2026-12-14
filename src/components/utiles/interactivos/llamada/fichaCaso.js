/**
 * fichaCaso.js (Release 1.11.5)
 *
 * Motor PURO de la ficha que el Asistente de llamadas arma durante el speech y
 * que termina en:
 *   1. una vista previa editable con validación;
 *   2. un caso del módulo EXISTENTE de casos (nunca una base paralela);
 *   3. una ficha de gestor copiable con el número de lista de la ART.
 *
 * Decisiones y riesgos:
 * - El módulo NO conoce React, storage ni IndexedDB: sólo recibe datos y
 *   devuelve datos. Eso permite testear las reglas sin montar la UI.
 * - El mapeo speech → caso sigue siendo EXPLÍCITO (`campoDestino`). Acá sólo
 *   se normaliza y valida lo que el registro ya mapeó; nunca se infieren
 *   campos por parecido de nombres.
 * - `HORA` se construye con fecha + inicio + duración + `config.operador`.
 *   Si no hay operador configurado la ficha queda PENDIENTE: no se inventa un
 *   nombre ni se escribe un operador vacío en el caso.
 * - La localidad se normaliza a `CIUDAD, PROVINCIA`. Si no se puede separar,
 *   la validación lo informa y la creación queda bloqueada.
 * - La lesión exige el formato operativo `lesión, zona, tratamiento;`. Es una
 *   regla de la ficha 1.11.5, no del modelo de casos histórico: los casos ya
 *   guardados no se revalidan ni se migran.
 * - Los estudios se buscan contra el directorio REAL (`mapeo`). Se devuelven
 *   TODAS las coincidencias y sus datos, pero la asignación es manual: este
 *   módulo nunca elige uno por su cuenta.
 * - El número de lista de la ART se lee de `observaciones` del directorio y
 *   SÓLO se usa en la ficha del gestor. `caso.aseguradora` guarda el nombre
 *   limpio, sin `(88)` ni códigos internos.
 */

import {
  casoVacio,
  normalizarTexto,
  sugerirTipoIngreso,
} from "../../../../utils/helpers";
import { uid } from "../../../../utils/dateUtils";
import { parseCita, buildISODate } from "../../../../utils/citaParser";
import { sanitizeString } from "../../../../utils/sanitize";
import { datosFichaDesdeRegistro } from "./sesionLlamada";

/** Release 1.11.5: origen que distingue la creación desde el asistente. */
export const ORIGEN_ASISTENTE = "asistente-llamadas";

/** Mensaje EXACTO pedido cuando no hay cobertura para la localidad. */
export const MENSAJE_SIN_COBERTURA =
  "No se encontró un estudio jurídico asociado a esta localidad. Verificar posible falta de cobertura.";

/** Duraciones rápidas de la ficha; cualquier otro valor positivo es "custom". */
export const DURACIONES_ESTANDAR = [15, 30];

const RE_TELEFONO = /^\d{6,}$/;
const RE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const RE_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const RE_FECHA_DDMMAA = /^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/;
const RE_INGRESO = /^\d{2}\/\d{2}\/\d{2}\s*-\s*\S.*$/;

const texto = (v) => sanitizeString(String(v ?? "")).trim();
const colapsar = (v) => texto(v).replace(/\s+/g, " ");

/** dd/mm/aaaa → dd/mm/aa (la ficha de ingreso usa año de 2 dígitos). */
function acortarAnio(fecha) {
  return String(fecha || "").replace(/\/(\d{4})$/, (_, y) => `/${y.slice(2)}`);
}

/** Fecha local ISO (evita el corrimiento de `toISOString` en UTC-3). */
export function isoLocal(fecha = new Date()) {
  const d = fecha instanceof Date ? fecha : new Date(fecha);
  if (isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Nombre en MAYÚSCULAS, sin espacios repetidos (requisito de la ficha). */
export function normalizarNombre(valor) {
  return colapsar(valor).toUpperCase();
}

/** Teléfono SOLO dígitos (requisito de la ficha). */
export function normalizarTelefono(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

/** Separa `CIUDAD, PROVINCIA`. Devuelve también si el formato es válido. */
export function parseLocalidad(valor) {
  const bruto = colapsar(valor).toUpperCase();
  const coma = bruto.indexOf(",");
  if (coma === -1) {
    return { ciudad: bruto, provincia: "", valida: false, texto: bruto };
  }
  const ciudad = bruto.slice(0, coma).trim();
  // Se toleran comas extra en la provincia ("CÓRDOBA, CAPITAL, ARGENTINA"):
  // se unifican a un espacio para no perder información.
  const provincia = bruto
    .slice(coma + 1)
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    ciudad,
    provincia,
    valida: Boolean(ciudad && provincia),
    texto: `${ciudad}, ${provincia}`.trim(),
  };
}

/** Localidad normalizada `CIUDAD, PROVINCIA` (a MAYÚSCULAS). */
export function normalizarLocalidad(valor) {
  return parseLocalidad(valor).texto;
}

/**
 * ART limpia: MAYÚSCULAS y sin códigos internos entre paréntesis. El número de
 * lista NO se guarda en el caso; se recupera del directorio para la ficha del
 * gestor (ver `numeroListaArt`).
 */
export function normalizarAseguradora(valor) {
  return colapsar(valor)
    .replace(/\s*\([^)]*\)/g, "")
    .trim()
    .toUpperCase();
}

/**
 * Norma la lesión al formato `lesión, zona, tratamiento;`:
 * - colapsa espacios;
 * - garantiza el `;` final (no altera comas internas).
 * La validación de cantidad de partes vive en `validarFicha` para poder
 * explicar exactamente qué falta.
 */
export function normalizarLesion(valor) {
  const t = colapsar(valor);
  if (!t) return "";
  return t.endsWith(";") ? t : `${t};`;
}

/**
 * Fecha de ingreso en `DD/MM/AA`. Acepta ISO (`2026-11-13`), `DD/MM/AAAA` y
 * `DD/MM/AA` para no perder lo que venga de un campo `fecha` del speech.
 */
export function normalizarIngresoFecha(valor) {
  const t = colapsar(valor);
  if (!t) return "";
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    return `${iso[3]}/${iso[2]}/${iso[1].slice(2)}`;
  }
  const ddmmaa = t.match(RE_FECHA_DDMMAA);
  if (ddmmaa) {
    return acortarAnio(`${ddmmaa[1]}/${ddmmaa[2]}/${ddmmaa[3]}`);
  }
  return "";
}

/** Descripción del accidente: oración en una línea, sin punto y coma final. */
export function normalizarIngresoDescripcion(valor) {
  return colapsar(valor);
}

/**
 * Separa un `ingreso` combinado (`DD/MM/AA - descripción`) en sus dos partes.
 * Si no hay guion se conserva todo como descripción y la fecha queda vacía:
 * la validación pedirá completarla, sin inventar una fecha.
 */
export function parseIngreso(valor) {
  const t = colapsar(valor);
  if (!t) return { fecha: "", descripcion: "" };
  const m = t.match(/^(\d{1,2}\/\d{1,2}\/\d{2,4})\s*[-–—]\s*(.+)$/);
  if (m) {
    return {
      fecha: normalizarIngresoFecha(m[1]) || m[1],
      descripcion: colapsar(m[2]),
    };
  }
  const soloFecha = normalizarIngresoFecha(t);
  if (soloFecha) return { fecha: soloFecha, descripcion: "" };
  return { fecha: "", descripcion: t };
}

/** Compone `DD/MM/AA - descripción`; sin alguna de las partes devuelve "". */
export function componerIngreso(fecha, descripcion) {
  const f = normalizarIngresoFecha(fecha);
  const d = normalizarIngresoDescripcion(descripcion);
  if (!f || !d) return "";
  return `${f} - ${d}`;
}

/**
 * Compone `lesión, zona, tratamiento;` a partir de las tres partes del speech.
 * Si falta alguna parte devuelve "" para que la validación lo marque; nunca
 * completa datos médicos que el trabajador no informó.
 */
export function componerLesion(tipo, zona, tratamiento) {
  const partes = [colapsar(tipo), colapsar(zona), colapsar(tratamiento)].filter(
    Boolean
  );
  if (partes.length < 3) return "";
  return `${partes.join(", ")};`;
}

/** Hora HH:MM válida o "". */
export function normalizarHora(valor) {
  const t = texto(valor);
  return RE_HORA.test(t) ? t : "";
}

/** Fecha ISO real (existe en el calendario) o "". */
export function normalizarFechaISO(valor) {
  const t = texto(valor);
  if (RE_FECHA_ISO.test(t)) {
    const [y, m, d] = t.split("-").map(Number);
    return buildISODate(y, m, d) || "";
  }
  // Acepta DD/MM/AAAA y DD/MM/AA para edición manual.
  const m = t.match(RE_FECHA_DDMMAA);
  if (m) {
    const anio = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    return buildISODate(anio, Number(m[2]), Number(m[1])) || "";
  }
  return "";
}

/** Redondea una hora al próximo cuarto (00, 15, 30, 45). */
export function proximoCuarto(fecha = new Date()) {
  const d = fecha instanceof Date ? new Date(fecha) : new Date(fecha);
  if (isNaN(d.getTime())) return "";
  const minutos = d.getMinutes();
  const resto = minutos % 15;
  if (resto !== 0 || d.getSeconds() > 0 || d.getMilliseconds() > 0) {
    d.setMinutes(minutos + (15 - resto), 0, 0);
  } else {
    d.setSeconds(0, 0);
  }
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

/** Suma minutos a HH:MM. Devuelve "" si la hora no es válida. */
export function calcularHoraFin(horaInicio, duracionMin) {
  if (!RE_HORA.test(String(horaInicio || ""))) return "";
  const minutos = Number(duracionMin);
  if (!Number.isFinite(minutos) || minutos <= 0) return "";
  const [h, m] = String(horaInicio).split(":").map(Number);
  const total = h * 60 + m + Math.round(minutos);
  if (total >= 24 * 60) return "";
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(
    total % 60
  ).padStart(2, "0")}`;
}

/** `DD/MM` de una fecha ISO. */
export function diaMes(fechaISO) {
  const m = String(fechaISO || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}` : "";
}

/**
 * HORA final: `DD/MM (HH:MM a HH:MM) - NOMBRE DEL OPERADOR`.
 * Sin operador, sin fecha, sin inicio o con duración inválida devuelve "" para
 * que la validación lo marque como pendiente. Nunca inventa datos.
 */
export function construirCita(ficha = {}) {
  const fecha = normalizarFechaISO(ficha.fecha);
  const inicio = normalizarHora(ficha.horaInicio);
  const fin = calcularHoraFin(inicio, ficha.duracionMin);
  const operador = colapsar(ficha.operador);
  if (!fecha || !inicio || !fin || !operador) return "";
  return `${diaMes(fecha)} (${inicio} a ${fin}) - ${operador}`;
}

/** Rango horario simple para `caso.horario`: `HH:MM a HH:MM`. */
export function construirHorario(ficha = {}) {
  const inicio = normalizarHora(ficha.horaInicio);
  const fin = calcularHoraFin(inicio, ficha.duracionMin);
  if (!inicio || !fin) return "";
  return `${inicio} a ${fin}`;
}

/** Ficha inicial con valores seguros y determinísticos. */
export function fichaVacia({ ahora = new Date(), config = {} } = {}) {
  return {
    // Identidad del borrador y del caso: se generan UNA vez y se reutilizan
    // en los reintentos para que un doble clic no cree dos casos.
    token: "",
    casoId: "",
    nombre: "",
    telefono: "",
    localidad: "",
    aseguradora: "",
    profesion: "",
    // Release 1.11.5: INGRESO se mantiene separado internamente (fecha del
    // accidente + descripción) y `ingreso` se compone al normalizar.
    ingreso: "",
    ingresoFecha: "",
    ingresoDescripcion: "",
    // LESIÓN: partes del speech + texto final `lesión, zona, tratamiento;`.
    lesion: "",
    lesionTipo: "",
    lesionZona: "",
    lesionTratamiento: "",
    observaciones: "",
    tags: [],
    comentarios: [],
    enfermedadProfesional: false,
    tipoIngreso: "",
    fecha: isoLocal(ahora),
    horaInicio: proximoCuarto(ahora),
    duracionMin: 15,
    duracionPersonalizada: false,
    operador: colapsar(config.operador),
    estudioJuridico: "",
    // Estado final del speech, sólo informativo para la ficha del gestor.
    estadoFinal: "",
  };
}

/**
 * Normaliza cualquier borrador (incluido uno restaurado de storage) a la forma
 * canónica. `config.operador` sólo completa el operador si la ficha no trae
 * uno; si tampoco hay config, queda vacío y la validación lo informa.
 */
export function normalizarFicha(ficha = {}, { ahora = new Date(), config = {} } = {}) {
  const base = fichaVacia({ ahora, config });
  const raw = ficha && typeof ficha === "object" ? ficha : {};
  const duracion = Number(raw.duracionMin);
  const duracionMin = Number.isFinite(duracion) && duracion > 0 ? Math.round(duracion) : base.duracionMin;

  // INGRESO: se aceptan las dos partes nuevas o un `ingreso` combinado de una
  // ficha/sesión anterior. Nunca se inventa la fecha ni la descripción.
  //
  // 1.11.5-fix: sólo se usa el valor combinado si la parte NUEVA no vino en el
  // objeto (`undefined`). Antes un "" (el operador borró el campo en la vista
  // previa) caía al valor viejo y no se podía corregir/limpiar.
  const ingresoPrevio = parseIngreso(raw.ingreso);
  const tieneIngresoFecha = raw.ingresoFecha !== undefined && raw.ingresoFecha !== null;
  const tieneIngresoDesc =
    raw.ingresoDescripcion !== undefined && raw.ingresoDescripcion !== null;
  const ingresoFecha = tieneIngresoFecha
    ? normalizarIngresoFecha(raw.ingresoFecha)
    : ingresoPrevio.fecha;
  const ingresoDescripcion = tieneIngresoDesc
    ? normalizarIngresoDescripcion(raw.ingresoDescripcion)
    : ingresoPrevio.descripcion;

  // LESIÓN: se conservan las tres partes cuando existen; si la ficha vieja
  // traía sólo un texto libre se mantiene tal cual para no perder información.
  // Igual que INGRESO: una parte presente pero vacía significa "borrada por el
  // operador" y NO se rellena con la lesión combinada anterior.
  const partesPrevias = partesLesion(raw.lesion);
  const tienePartes =
    raw.lesionTipo !== undefined ||
    raw.lesionZona !== undefined ||
    raw.lesionTratamiento !== undefined;
  const lesionTipo =
    raw.lesionTipo !== undefined
      ? colapsar(raw.lesionTipo)
      : partesPrevias[0] || "";
  const lesionZona =
    raw.lesionZona !== undefined
      ? colapsar(raw.lesionZona)
      : partesPrevias[1] || "";
  const lesionTratamiento =
    raw.lesionTratamiento !== undefined
      ? colapsar(raw.lesionTratamiento)
      : partesPrevias[2] || "";
  const lesionCompuesta = componerLesion(
    lesionTipo,
    lesionZona,
    lesionTratamiento
  );
  const lesion = tienePartes
    ? lesionCompuesta
    : normalizarLesion(raw.lesion);

  const normalizada = {
    ...base,
    token: texto(raw.token),
    casoId: texto(raw.casoId),
    nombre: normalizarNombre(raw.nombre),
    telefono: normalizarTelefono(raw.telefono),
    localidad: normalizarLocalidad(raw.localidad),
    aseguradora: normalizarAseguradora(raw.aseguradora),
    profesion: colapsar(raw.profesion),
    ingreso: componerIngreso(ingresoFecha, ingresoDescripcion),
    ingresoFecha,
    ingresoDescripcion,
    lesion,
    lesionTipo,
    lesionZona,
    lesionTratamiento,
    observaciones: texto(raw.observaciones),
    // 1.11.5: los tags se muestran en minúsculas, reutilizando el mecanismo
    // de tags existente del caso (no hay sistema paralelo).
    tags: (Array.isArray(raw.tags)
      ? raw.tags
      : String(raw.tags ?? "").split(/[,;]+/)
    )
      .map((t) => colapsar(t).toLowerCase())
      .filter(Boolean),
    comentarios: Array.isArray(raw.comentarios)
      ? raw.comentarios
          .map((c) => {
            if (c && typeof c === "object") {
              return {
                fecha: texto(c.fecha),
                texto: texto(c.texto),
                usuario: texto(c.usuario),
              };
            }
            return { fecha: "", texto: texto(c), usuario: "Asistente" };
          })
          .filter((c) => c.texto)
      : String(raw.comentarios ?? "")
          .split(/\n+/)
          .map((t) => t.trim())
          .filter(Boolean)
          .map((t) => ({ fecha: "", texto: t, usuario: "Asistente" })),
    enfermedadProfesional: Boolean(raw.enfermedadProfesional),
    tipoIngreso: colapsar(raw.tipoIngreso),
    fecha: normalizarFechaISO(raw.fecha) || base.fecha,
    horaInicio: normalizarHora(raw.horaInicio) || base.horaInicio,
    duracionMin,
    duracionPersonalizada: Boolean(raw.duracionPersonalizada),
    operador: colapsar(raw.operador) || base.operador,
    // La asignación de estudio es SIEMPRE manual: se conserva sólo si el
    // operador la eligió en la vista previa. No se autoasigna nunca.
    estudioJuridico: colapsar(raw.estudioJuridico),
    estadoFinal: colapsar(raw.estadoFinal),
  };
  // Si es enfermedad profesional, el tipo de ingreso canónico lo refleja.
  if (normalizada.enfermedadProfesional) {
    normalizada.tipoIngreso = "Enfermedad Profesional";
  } else if (!normalizada.tipoIngreso) {
    normalizada.tipoIngreso = sugerirTipoIngreso(normalizada.lesion);
  }
  // Los campos calculados NO se confían de storage: se reconstruyen siempre.
  normalizada.cita = construirCita(normalizada);
  normalizada.horario = construirHorario(normalizada);
  return normalizada;
}

/**
 * Construye la ficha inicial a partir del registro del speech. Usa el mapeo
 * EXPLÍCITO ya existente (`datosCasoDesdeRegistro`) y completa sólo la
 * metadata que la ficha necesita (fecha, inicio, duración, operador).
 */
export function fichaDesdeSesion(speech, sesion, { config = {}, ahora = new Date() } = {}) {
  const datos = datosFichaDesdeRegistro(speech, sesion);
  const base = fichaVacia({ ahora, config });

  // Si el speech ya capturó una CITA completa o un HORARIO, se usan como
  // PISTAS determinísticas (nunca se inventa una hora distinta).
  let fecha = base.fecha;
  let horaInicio = base.horaInicio;
  let duracionMin = base.duracionMin;
  const citaParseada = parseCita(datos.cita);
  if (citaParseada) {
    const anioBase = new Date(fecha).getFullYear();
    fecha =
      buildISODate(anioBase, citaParseada.month, citaParseada.day) || fecha;
    horaInicio = citaParseada.startTime;
    const [hi, mi] = citaParseada.startTime.split(":").map(Number);
    const [hf, mf] = citaParseada.endTime.split(":").map(Number);
    const minutos = hf * 60 + mf - (hi * 60 + mi);
    if (minutos > 0) duracionMin = minutos;
  } else if (datos.horario) {
    const rango = String(datos.horario).match(
      /^([01]\d|2[0-3]):([0-5]\d)(?:\s*(?:a|-|–)\s*([01]\d|2[0-3]):([0-5]\d))?$/
    );
    if (rango) {
      horaInicio = `${rango[1]}:${rango[2]}`;
      if (rango[3] && rango[4]) {
        const minutos =
          Number(rango[3]) * 60 +
          Number(rango[4]) -
          (Number(rango[1]) * 60 + Number(rango[2]));
        if (minutos > 0) duracionMin = minutos;
      }
    }
  }

  // LOCALIDAD: el speech puede capturar ciudad y provincia por separado. Se
  // componen en `CIUDAD, PROVINCIA` sin asumir la provincia si no vino.
  const localidadCruda = colapsar(datos.localidad);
  const provinciaCruda = colapsar(datos.provincia);
  const localidad =
    localidadCruda && provinciaCruda && !localidadCruda.includes(",")
      ? `${localidadCruda}, ${provinciaCruda}`
      : localidadCruda;

  // INGRESO: se priorizan las dos entradas explícitas del speech; si el guion
  // sólo trae el campo combinado, se parsea sin inventar datos. Si hay al
  // menos una parte, se conserva para que la vista previa muestre qué falta.
  const ingresoPrevio = parseIngreso(datos.ingreso);
  const ingresoFecha =
    normalizarIngresoFecha(datos.ingresoFecha) || ingresoPrevio.fecha;
  const ingresoDescripcion =
    normalizarIngresoDescripcion(datos.ingresoDescripcion) ||
    ingresoPrevio.descripcion;
  const tienePartesIngreso = Boolean(ingresoFecha || ingresoDescripcion);

  const hayPartesLesion = Boolean(
    colapsar(datos.lesionTipo) ||
      colapsar(datos.lesionZona) ||
      colapsar(datos.lesionTratamiento)
  );

  // 1.11.5: si el guion mapea la lesión completa (`lesion`) y además captura
  // zona/tratamiento por separado, el texto de `lesion` es el tipo. Se usa
  // como fallback SÓLO cuando no hay un destino explícito `lesionTipo`: no se
  // infiere nada por el nombre del campo, se reutiliza el mapeo ya declarado.
  const lesionTipo = colapsar(datos.lesionTipo) || colapsar(datos.lesion);

  const estadoFinal =
    (Array.isArray(speech?.estadosFinales)
      ? speech.estadosFinales.find((e) => e?.id === sesion?.estadoFinalId)
      : null)?.nombre || "";

  const ficha = normalizarFicha(
    {
      ...base,
      nombre: datos.nombre || "",
      telefono: datos.telefono || "",
      localidad,
      aseguradora: datos.aseguradora || "",
      profesion: datos.profesion || "",
      // 1.11.5: las partes se pasan por separado sólo cuando existen; si no,
      // se conserva el campo combinado para que `normalizarFicha` lo parsee.
      ...(tienePartesIngreso
        ? { ingresoFecha, ingresoDescripcion }
        : { ingreso: datos.ingreso || "" }),
      ...(hayPartesLesion
        ? {
            lesionTipo: lesionTipo || "",
            lesionZona: datos.lesionZona || "",
            lesionTratamiento: datos.lesionTratamiento || "",
          }
        : { lesion: datos.lesion || "" }),
      observaciones: datos.observaciones || "",
      tags: datos.tags || "",
      comentarios: datos.comentarios || "",
      tipoIngreso: datos.tipoIngreso || "",
      enfermedadProfesional:
        normalizarTexto(datos.tipoIngreso) === "enfermedad profesional",
      fecha,
      horaInicio,
      duracionMin,
      operador: config.operador || "",
      estadoFinal,
      // Importante: el estudio mapeado por el speech NO se autoasigna. La
      // vista previa muestra las coincidencias reales y el operador confirma.
      estudioJuridico: "",
    },
    { ahora, config }
  );

  // Identidad estable del borrador/caso (idempotencia ante reintentos).
  if (!ficha.token) ficha.token = `asist-${uid()}`;
  if (!ficha.casoId) ficha.casoId = uid();
  return ficha;
}

/** Partes no vacías de una lesión `a, b, c;`. */
function partesLesion(valor) {
  return String(valor || "")
    .replace(/;\s*$/, "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Valida la ficha completa y devuelve el estado POR CAMPO para que la vista
 * previa marque: completo, pendiente, formato inválido, revisión y falta de
 * cobertura. Sólo `pendiente` e `invalido` bloquean la creación; `revision` y
 * `sin-cobertura` son avisos.
 */
export function validarFicha(ficha = {}, { art = [], localidadValida } = {}) {
  const f = normalizarFicha(ficha);
  const estados = {};
  const errores = [];
  const pendientes = [];

  const setEstado = (campo, estado, mensaje = "") => {
    estados[campo] = { estado, mensaje };
  };
  const requerido = (campo, mensaje) => {
    setEstado(campo, "pendiente", mensaje);
    pendientes.push({ campo, mensaje });
    errores.push({ campo, mensaje });
  };
  const invalido = (campo, mensaje) => {
    setEstado(campo, "invalido", mensaje);
    errores.push({ campo, mensaje });
  };

  // NOMBRE
  if (!f.nombre) requerido("nombre", "El nombre es obligatorio.");
  else setEstado("nombre", "completo");

  // TELÉFONO
  if (!f.telefono) requerido("telefono", "El teléfono es obligatorio.");
  else if (!RE_TELEFONO.test(f.telefono))
    invalido(
      "telefono",
      "El teléfono debe contener sólo dígitos (mínimo 6)."
    );
  else setEstado("telefono", "completo");

  // LOCALIDAD (CIUDAD, PROVINCIA)
  const localidad = parseLocalidad(f.localidad);
  const localidadOk =
    typeof localidadValida === "boolean" ? localidadValida : localidad.valida;
  if (!f.localidad) requerido("localidad", "La localidad es obligatoria.");
  else if (!localidadOk)
    invalido(
      "localidad",
      "Usá el formato CIUDAD, PROVINCIA (por ejemplo: CÓRDOBA, CÓRDOBA)."
    );
  else setEstado("localidad", "completo");

  // ART (opcional). Si hay directorio y no coincide, se avisa sin bloquear.
  if (!f.aseguradora) {
    setEstado("aseguradora", "opcional");
  } else {
    const enDirectorio = (Array.isArray(art) ? art : []).some((a) => {
      const n = normalizarTexto(a?.nombre);
      const buscado = normalizarTexto(f.aseguradora);
      return n && (n === buscado || n.includes(buscado) || buscado.includes(n));
    });
    if (art?.length && !enDirectorio) {
      setEstado(
        "aseguradora",
        "revision",
        "La ART no está en el directorio; verificá el nombre antes de continuar."
      );
    } else {
      setEstado("aseguradora", "completo");
    }
  }

  // OCUPACIÓN: obligatoria sólo si es Enfermedad Profesional.
  if (!f.profesion) {
    if (f.enfermedadProfesional)
      requerido(
        "profesion",
        "La ocupación es obligatoria cuando el caso es Enfermedad Profesional."
      );
    else setEstado("profesion", "opcional");
  } else setEstado("profesion", "completo");

  // INGRESO (DD/MM/AA - descripción). Se valida el campo combinado y se
  // refleja el estado en las dos entradas para que la vista previa marque cuál
  // falta, sin duplicar el error en la lista.
  if (!f.ingreso) {
    requerido("ingreso", "El ingreso es obligatorio (fecha y descripción).");
    setEstado("ingresoFecha", "pendiente", "Falta la fecha del accidente.");
    setEstado("ingresoDescripcion", "pendiente", "Falta la descripción.");
  } else if (!RE_INGRESO.test(f.ingreso)) {
    invalido(
      "ingreso",
      "Usá el formato DD/MM/AA - descripción (por ejemplo: 21/09/25 - Accidente en fábrica)."
    );
    setEstado("ingresoFecha", "invalido", "Revisá la fecha del accidente.");
    setEstado("ingresoDescripcion", "invalido", "Revisá la descripción.");
  } else {
    setEstado("ingreso", "completo");
    setEstado("ingresoFecha", "completo");
    setEstado("ingresoDescripcion", "completo");
  }

  // LESIÓN (lesión, zona, tratamiento;)
  if (!f.lesion) {
    requerido("lesion", "La lesión es obligatoria.");
    setEstado("lesionTipo", "pendiente", "Falta el tipo de lesión.");
    setEstado("lesionZona", "pendiente", "Falta la zona afectada.");
    setEstado("lesionTratamiento", "pendiente", "Falta el tratamiento.");
  } else if (partesLesion(f.lesion).length < 3) {
    invalido(
      "lesion",
      "Usá el formato lesión, zona, tratamiento; (tres datos separados por coma y punto y coma final)."
    );
    setEstado("lesionTipo", "revision", "Revisá el tipo de lesión.");
    setEstado("lesionZona", "revision", "Revisá la zona afectada.");
    setEstado("lesionTratamiento", "revision", "Revisá el tratamiento.");
  } else {
    setEstado("lesion", "completo");
    setEstado("lesionTipo", "completo");
    setEstado("lesionZona", "completo");
    setEstado("lesionTratamiento", "completo");
  }

  // FECHA / HORA / DURACIÓN
  if (!f.fecha) requerido("fecha", "La fecha de la hora es obligatoria.");
  else setEstado("fecha", "completo");

  if (!f.horaInicio) requerido("horaInicio", "La hora de inicio es obligatoria.");
  else if (!RE_HORA.test(f.horaInicio))
    invalido("horaInicio", "La hora de inicio debe tener formato HH:MM.");
  else setEstado("horaInicio", "completo");

  if (!f.duracionMin) requerido("duracionMin", "La duración es obligatoria.");
  else if (!Number.isFinite(f.duracionMin) || f.duracionMin < 5 || f.duracionMin > 480)
    invalido(
      "duracionMin",
      "La duración debe estar entre 5 y 480 minutos."
    );
  else if (!calcularHoraFin(f.horaInicio, f.duracionMin))
    invalido(
      "duracionMin",
      "La hora de inicio más la duración supera el final del día."
    );
  else setEstado("duracionMin", "completo");

  if (!f.operador)
    requerido(
      "operador",
      "No hay operador configurado. Configuralo en Configuración para armar la HORA."
    );
  else setEstado("operador", "completo");

  // OPCIONALES
  setEstado(
    "estudioJuridico",
    f.estudioJuridico ? "completo" : "opcional"
  );
  setEstado("observaciones", f.observaciones ? "completo" : "opcional");
  setEstado("tags", f.tags.length ? "completo" : "opcional");
  setEstado("comentarios", f.comentarios.length ? "completo" : "opcional");

  // `cita` es derivada: si falta, el error ya está en sus componentes.
  if (!f.cita) {
    setEstado(
      "cita",
      "invalido",
      "No se pudo armar la HORA con los datos actuales."
    );
  } else {
    setEstado("cita", "completo");
  }

  const obligatorios = [
    "nombre",
    "telefono",
    "localidad",
    "ingreso",
    "lesion",
    "fecha",
    "horaInicio",
    "duracionMin",
    "operador",
    ...(f.enfermedadProfesional ? ["profesion"] : []),
  ];
  const completos = obligatorios.filter(
    (c) => estados[c]?.estado === "completo"
  ).length;

  return {
    valida: errores.length === 0,
    errores,
    pendientes,
    estados,
    obligatorios,
    completos,
    total: obligatorios.length,
    porcentaje: obligatorios.length
      ? Math.round((completos / obligatorios.length) * 100)
      : 100,
  };
}

/**
 * Directorio de estudios: devuelve TODAS las coincidencias (nunca una sola
 * elegida). No modifica la ficha ni asigna nada.
 */
export function buscarEstudios(localidad, mapeo = []) {
  const { ciudad, provincia } = parseLocalidad(localidad);
  if (!ciudad) return [];
  const lista = Array.isArray(mapeo) ? mapeo.filter(Boolean) : [];
  const encontrados = new Map();

  const agregar = (item, coincidencia) => {
    const clave = String(item.id || item.estudio || JSON.stringify(item));
    if (!clave || encontrados.has(clave)) return;
    const direcciones = Array.isArray(item.direcciones)
      ? item.direcciones.filter(Boolean)
      : [];
    const datos = [];
    if (item.estudio) datos.push({ label: "Estudio", valor: item.estudio });
    if (item.provincia)
      datos.push({ label: "Provincia", valor: item.provincia });
    if (item.localidades)
      datos.push({ label: "Localidades", valor: item.localidades });
    if (direcciones.length)
      datos.push({ label: "Direcciones", valor: direcciones.join(" · ") });
    if (item.prolegal) datos.push({ label: "ProLegal", valor: item.prolegal });
    if (item.cargaProlegal)
      datos.push({ label: "Carga ProLegal", valor: item.cargaProlegal });
    if (item.entrevistador)
      datos.push({ label: "Entrevistador", valor: item.entrevistador });
    encontrados.set(clave, {
      id: item.id || clave,
      estudio: texto(item.estudio),
      provincia: texto(item.provincia),
      localidades: texto(item.localidades),
      direcciones,
      datos,
      coincidencia,
    });
  };

  const localesDe = (item) =>
    String(item.localidades || "")
      .split(/[,;]/)
      .map((l) => normalizarTexto(l))
      .filter(Boolean);

  lista.forEach((item) => {
    const locales = localesDe(item);
    if (locales.includes(normalizarTexto(ciudad))) {
      agregar(item, "localidad");
      return;
    }
    if (
      ciudad.length >= 3 &&
      locales.some(
        (l) => l.length >= 3 && (l.includes(normalizarTexto(ciudad)) || normalizarTexto(ciudad).includes(l))
      )
    ) {
      agregar(item, "localidad-parcial");
      return;
    }
    if (provincia) {
      const p = normalizarTexto(item.provincia);
      const buscada = normalizarTexto(provincia);
      // Igual que el matcher histórico: Buenos Aires/CABA no se resuelven
      // sólo por provincia porque tienen decenas de localidades homónimas.
      if (
        p &&
        buscada !== "buenos aires" &&
        buscada !== "caba" &&
        (p === buscada || p.includes(buscada) || buscada.includes(p))
      ) {
        agregar(item, "provincia");
      }
    }
  });

  return [...encontrados.values()];
}

/** Extrae el número de lista desde las observaciones del directorio ART. */
export function extraerNumeroLista(observaciones) {
  const t = texto(observaciones);
  if (!t) return "";
  const patrones = [
    /(?:lista|n[°º]?|nro\.?|número|numero)\s*(?:de\s*lista)?\s*[:#-]?\s*(\d{1,6})/i,
    /\((\d{1,6})\)/,
    /^\s*(\d{1,6})\s*$/,
  ];
  for (const re of patrones) {
    const m = t.match(re);
    if (m) return m[1];
  }
  // Último recurso determinista: primer número aislado de las observaciones.
  const suelto = t.match(/\b(\d{1,6})\b/);
  return suelto ? suelto[1] : "";
}

/** Número de lista de la ART según el directorio ("" si no hay dato). */
export function numeroListaArt(aseguradora, art = []) {
  const buscada = normalizarTexto(aseguradora);
  if (!buscada) return "";
  const item = (Array.isArray(art) ? art : []).find((a) => {
    const n = normalizarTexto(a?.nombre);
    return n && (n === buscada || n.includes(buscada) || buscada.includes(n));
  });
  return item ? extraerNumeroLista(item.observaciones) : "";
}

/**
 * Texto de la ficha del gestor. Incluye `ART: NOMBRE (nro)` cuando el número
 * existe en el directorio, pero el caso guarda sólo el nombre.
 */
export function fichaGestorTexto(ficha = {}, { art = [] } = {}) {
  const f = normalizarFicha(ficha);
  const numero = numeroListaArt(f.aseguradora, art);
  const lineas = [];
  const add = (etiqueta, valor) => {
    const v = texto(valor);
    if (v) lineas.push(`${etiqueta}: ${v}`);
  };
  add("NOMBRE", f.nombre);
  add("TELEFONO", f.telefono);
  add("LOCALIDAD", f.localidad);
  if (f.aseguradora)
    add("ART", `${f.aseguradora}${numero ? ` (${numero})` : ""}`);
  add("PROFESION", f.profesion);
  add("INGRESO", f.ingreso);
  add("LESION", f.lesion);
  add("HORA", f.cita);
  // Release 1.11.5: el cierre del speech también forma parte de la ficha que
  // recibe el gestor (estado final elegido por el operador). Es informativo:
  // no se escribe en `caso.estado` para no alterar el flujo del caso.
  add("ESTADO FINAL", f.estadoFinal);
  add("ESTUDIO", f.estudioJuridico);
  add("OBSERVACIONES", f.observaciones);
  if (f.tags.length) add("TAGS", f.tags.join(", "));
  if (f.comentarios.length)
    add(
      "COMENTARIOS",
      f.comentarios.map((c) => c.texto).filter(Boolean).join(" | ")
    );
  return lineas.join("\n");
}

/**
 * Caso del módulo EXISTENTE a partir de la ficha. No crea una estructura
 * paralela: parte de `casoVacio` (misma forma que la creación manual) y sólo
 * agrega metadatos de origen/idempotencia.
 */
export function casoDesdeFicha(ficha = {}, { id, token } = {}) {
  const f = normalizarFicha(ficha);
  // Se parte SIEMPRE de `casoVacio()` (la misma forma que usa la creación
  // manual) para no inventar un modelo de caso paralelo ni perder campos
  // cuando el modelo crezca en próximas versiones.
  const base = casoVacio();
  return {
    ...base,
    id: id || f.casoId || base.id || uid(),
    fecha: f.fecha,
    nombre: f.nombre,
    telefono: f.telefono,
    localidad: f.localidad,
    aseguradora: f.aseguradora,
    profesion: f.profesion,
    ingreso: f.ingreso,
    lesion: f.lesion,
    tipoIngreso: f.tipoIngreso,
    cita: f.cita,
    estudioJuridico: f.estudioJuridico,
    estado: "Cita virtual",
    observaciones: f.observaciones,
    horario: f.horario,
    // `casoVacio` ya trae los arrays; se reemplazan sólo los que la ficha
    // completó, sin mutar la referencia original.
    comentarios: f.comentarios.map((c) => ({
      fecha: c.fecha || "",
      texto: c.texto,
      usuario: c.usuario || "Asistente",
    })),
    tags: f.tags,
    // Metadatos de 1.11.5: distinguen la creación desde el asistente y hacen
    // que un reintento/doble clic no duplique el caso.
    origenCreacion: ORIGEN_ASISTENTE,
    idempotencyToken: texto(token) || f.token,
  };
}
