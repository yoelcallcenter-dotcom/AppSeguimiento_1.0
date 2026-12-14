/**
 * asistenteCaseCreation.js (Release 1.11.5)
 *
 * Orquestación SEGURA de la creación de un caso desde el Asistente de
 * llamadas. No es un módulo de persistencia nuevo: recibe el caso ya armado
 * y delega el guardado en el mecanismo actual de App (`guardarCaso`), que a
 * su vez usa `caseRepository` / `useCases`. Después sincroniza el evento de
 * calendario con `syncCitaEvent` (mismo motor que la creación manual).
 *
 * Por qué vive fuera de la UI:
 * - La detección de duplicados y el estado de recuperación son reglas de
 *   negocio testeables sin montar React.
 * - El botón de la vista previa se bloquea durante la creación, pero un doble
 *   clic o un reintento después de un fallo también deben ser seguros. Para
 *   eso se usa un token idempotente persistido en el caso y, como segunda
 *   barrera, la clave natural nombre + teléfono (misma que el importador).
 * - Si el caso se crea pero el evento falla, NO se borra el caso: se devuelve
 *   `requiereReintentoEvento` para que la UI conserve la ficha y permita
 *   reintentar sin duplicar nada. El evento automático es idempotente por
 *   caso + tipo 'cita'.
 */

import { normalizarTexto } from "../../utils/helpers";
import { ORIGEN_ASISTENTE } from "../../components/utiles/interactivos/llamada/fichaCaso";

/** Clave natural de duplicado: nombre normalizado + teléfono sólo dígitos. */
export function claveNaturalCaso(nombre, telefono) {
  // Se colapsan espacios internos antes de normalizar: "Juan  Pérez" y
  // "Juan Pérez" son la misma persona y no deben generar dos casos.
  const n = normalizarTexto(String(nombre ?? "").replace(/\s+/g, " ").trim());
  const t = String(telefono ?? "").replace(/\D/g, "");
  return n || t ? `${n}|||${t}` : "";
}

/**
 * Busca un caso ya creado por esta misma solicitud.
 * 1) Token idempotente exacto (caso ya persistido en un intento previo).
 * 2) Clave natural nombre + teléfono (protege ante sesiones restauradas o
 *    casos creados antes de que existiera el token).
 */
export function buscarCasoDuplicado(casos = [], { token = "", nombre = "", telefono = "" } = {}) {
  const lista = Array.isArray(casos) ? casos : [];
  const tokenBuscado = String(token || "").trim();
  if (tokenBuscado) {
    const porToken = lista.find(
      (c) => String(c?.idempotencyToken || "") === tokenBuscado
    );
    if (porToken) return porToken;
  }
  const clave = claveNaturalCaso(nombre, telefono);
  if (!clave) return null;
  // 1.11.5: la clave natural SÓLO se aplica a casos creados por el asistente.
  // Un caso manual con el mismo nombre/teléfono es legítimo (otra gestión) y
  // no debe bloquear una creación nueva. El token sigue siendo la barrera
  // fuerte para reintentos del asistente.
  return (
    lista.find(
      (c) =>
        c?.origenCreacion === ORIGEN_ASISTENTE &&
        claveNaturalCaso(c?.nombre, c?.telefono) === clave
    ) || null
  );
}

/** Mensaje legible de un error desconocido, sin inventar detalles técnicos. */
function mensajeDeError(error) {
  if (!error) return "No se pudo completar la creación.";
  if (typeof error === "string") return error;
  return error.message || "No se pudo completar la creación.";
}

/**
 * Crea el caso y su evento de calendario de forma idempotente.
 *
 * @param {object} params
 * @param {object} params.caso          caso armado por `casoDesdeFicha`.
 * @param {string} params.token         token idempotente de la solicitud.
 * @param {Array}  params.casos         casos actuales (para detectar duplicados).
 * @param {(caso:object)=>Promise<void>} params.guardarCaso
 *        guardado del módulo de casos existente (App.guardarCaso).
 * @param {(caso:object)=>Promise<object>} [params.sincronizarEvento]
 *        sincronización del evento de calendario (App usa `syncCitaEvent`).
 * @returns {Promise<{
 *   ok: boolean, duplicado: boolean, caso: object,
 *   evento: object|null, error?: string,
 *   errorEvento?: string, requiereReintentoEvento?: boolean
 * }>}
 */
export async function crearCasoAsistente({
  caso,
  token = "",
  casos = [],
  guardarCaso,
  sincronizarEvento,
} = {}) {
  if (!caso || typeof caso !== "object") {
    return {
      ok: false,
      duplicado: false,
      caso: null,
      evento: null,
      error: "No hay datos de ficha para crear el caso.",
    };
  }
  if (typeof guardarCaso !== "function") {
    return {
      ok: false,
      duplicado: false,
      caso,
      evento: null,
      error: "El módulo de casos no está disponible.",
    };
  }

  const tokenFinal = String(token || caso.idempotencyToken || "").trim();
  const casoFinal = {
    ...caso,
    origenCreacion: ORIGEN_ASISTENTE,
    idempotencyToken: tokenFinal,
  };

  // Barrera 1: si ya existe, se devuelve el caso existente. No se vuelve a
  // crear ni se registra otra vez el historial de creación.
  const existente = buscarCasoDuplicado(casos, {
    token: tokenFinal,
    nombre: casoFinal.nombre,
    telefono: casoFinal.telefono,
  });
  let evento = null;
  let errorEvento = "";
  if (existente) {
    if (typeof sincronizarEvento === "function" && !existente.cita) {
      // Sin CITA no hay evento que sincronizar; no es un error.
    } else if (typeof sincronizarEvento === "function") {
      try {
        evento = await sincronizarEvento(existente);
      } catch (err) {
        errorEvento = mensajeDeError(err);
      }
    }
    return {
      ok: true,
      duplicado: true,
      caso: existente,
      evento,
      ...(errorEvento
        ? { errorEvento, requiereReintentoEvento: true }
        : {}),
    };
  }

  // Barrera 2: guardado real con el mecanismo existente. `guardarCaso` valida
  // y persiste el caso; si lanza, la UI conserva la ficha para reintentar.
  try {
    await guardarCaso(casoFinal);
  } catch (err) {
    return {
      ok: false,
      duplicado: false,
      caso: casoFinal,
      evento: null,
      error: mensajeDeError(err),
    };
  }

  // Evento de calendario vinculado. Si falla, el caso YA creado se conserva:
  // el reintento vuelve a pasar por la barrera 1 y sólo reintenta el evento.
  if (typeof sincronizarEvento === "function") {
    try {
      evento = await sincronizarEvento(casoFinal);
    } catch (err) {
      errorEvento = mensajeDeError(err);
    }
  }

  return {
    ok: true,
    duplicado: false,
    caso: casoFinal,
    evento,
    ...(errorEvento ? { errorEvento, requiereReintentoEvento: true } : {}),
  };
}

export default crearCasoAsistente;
