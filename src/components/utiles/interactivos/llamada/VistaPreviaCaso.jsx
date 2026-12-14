/**
 * VistaPreviaCaso.jsx (Release 1.11.5)
 *
 * Vista previa EDITABLE de la ficha que el Asistente de llamadas arma durante
 * el speech. No crea nada por sí sola: muestra el estado de cada campo, deja
 * corregir todo y sólo habilita la creación cuando:
 *   - no hay campos obligatorios pendientes ni con formato inválido;
 *   - el operador marcó la confirmación explícita;
 *   - una asignación de estudio incompatible con la localidad fue revisada.
 *
 * La creación real la ejecuta el contenedor (`ModoLlamada` → `App`) con el
 * mecanismo existente de casos. Este componente sólo refleja el resultado.
 *
 * Riesgos cubiertos:
 * - doble clic: un ref bloquea el segundo disparo antes de que React propague
 *   el estado `creando`;
 * - reintento: si falló, la ficha se conserva y el botón permite reintentar;
 * - falta de cobertura: se muestra el mensaje exacto y NO se autoasigna nada.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  ClipboardList,
  RefreshCw,
  Save,
} from "lucide-react";
import { Btn } from "../../../common/Btn";
import { BtnOutline } from "../../../common/BtnOutline";
import { Field } from "../../../common/Field";
import { Modal } from "../../../common/Modal";
import { Select } from "../../../common/Select";
import { TextInput } from "../../../common/TextInput";
import {
  DURACIONES_ESTANDAR,
  MENSAJE_SIN_COBERTURA,
  buscarEstudios,
  calcularHoraFin,
  normalizarFicha,
  validarFicha,
} from "./fichaCaso";
import { FichaGestor } from "./FichaGestor";

// Color/etiqueta por estado de campo. `opcional` y `completo` no bloquean;
// `revision` avisa; `pendiente` e `invalido` sí bloquean la creación.
const ESTADOS = {
  completo: { label: "Completo", color: "var(--color-success)" },
  pendiente: { label: "Pendiente", color: "var(--color-danger)" },
  invalido: { label: "Formato inválido", color: "var(--color-danger)" },
  revision: { label: "Revisar", color: "var(--color-warning)" },
  opcional: { label: "Opcional", color: "var(--color-text-muted)" },
};

function EstadoCampo({ campo, validacion }) {
  const estado = validacion.estados?.[campo];
  if (!estado) return null;
  const conf = ESTADOS[estado.estado] || ESTADOS.opcional;
  return (
    <div className="flex items-start gap-1 mt-0.5" role="status">
      <span
        className="text-[10px] font-bold uppercase tracking-wider"
        style={{ color: conf.color }}
      >
        {conf.label}
      </span>
      {estado.mensaje ? (
        <span className="text-[10px]" style={{ color: conf.color }}>
          · {estado.mensaje}
        </span>
      ) : null}
    </div>
  );
}

/** Campo con etiqueta, control y estado de validación. */
function Campo({ id, label, campo, validacion, children }) {
  return (
    <Field label={label} id={id}>
      {children}
      <EstadoCampo campo={campo} validacion={validacion} />
    </Field>
  );
}

export function VistaPreviaCaso({
  abrir = false,
  ficha,
  config = {},
  art = [],
  mapeo = [],
  creando = false,
  creacion = null,
  onCambiar,
  onCerrar,
  onCrear,
}) {
  // Bloqueo síncrono anti doble clic (el estado de React llega un tick después).
  const enviandoRef = useRef(false);
  const [confirmado, setConfirmado] = useState(false);
  // Si cambió la localidad y el estudio elegido ya no coincide, se exige una
  // confirmación explícita para conservarlo (nunca se borra en silencio).
  const [conservarEstudio, setConservarEstudio] = useState(false);
  // Tags y comentarios se editan como texto libre y se confirman al salir del
  // campo: normalizar en cada tecla impediría escribir comas o saltos de línea
  // (el valor normalizado se re-renderiza sin el separador recién escrito).
  const [tagsTexto, setTagsTexto] = useState("");
  const [comentariosTexto, setComentariosTexto] = useState("");
  const abiertoRef = useRef(false);

  const f = useMemo(() => normalizarFicha(ficha || {}, { config }), [ficha, config]);
  const validacion = useMemo(() => validarFicha(f, { art }), [f, art]);
  const estudios = useMemo(
    () => buscarEstudios(f.localidad, mapeo),
    [f.localidad, mapeo]
  );
  const fin = calcularHoraFin(f.horaInicio, f.duracionMin);

  // Al abrir la vista previa se cargan los textos libres una sola vez; después
  // mandan los cambios del operador hasta que confirme con onBlur.
  useEffect(() => {
    if (abrir && !abiertoRef.current) {
      setTagsTexto((f.tags || []).join(", "));
      setComentariosTexto((f.comentarios || []).map((c) => c.texto).join("\n"));
    }
    abiertoRef.current = abrir;
  }, [abrir, f.tags, f.comentarios]);

  const estudioElegido = String(f.estudioJuridico || "").trim();
  const estudioCompatible =
    !estudioElegido ||
    estudios.some(
      (e) =>
        String(e.estudio || "").toLowerCase() === estudioElegido.toLowerCase()
    );
  const requiereConfirmarEstudio = Boolean(estudioElegido) && !estudioCompatible;

  const creado = Boolean(creacion?.ok);
  const fallo = Boolean(creacion && !creacion.ok);
  const requiereReintentoEvento = Boolean(creacion?.ok && creacion?.requiereReintentoEvento);
  const bloqueado =
    !validacion.valida ||
    // Un reintento de evento no vuelve a crear el caso: no exige re-marcar la
    // confirmación (el caso ya existe y el botón sólo sincroniza el evento).
    (!confirmado && !requiereReintentoEvento) ||
    creando ||
    (requiereConfirmarEstudio && !conservarEstudio);

  const cambiar = (cambios) => onCambiar?.(cambios);

  const pedirCreacion = () => {
    if (bloqueado || enviandoRef.current) return;
    enviandoRef.current = true;
    try {
      onCrear?.();
    } finally {
      // Se libera en el siguiente tick: si el padre mantiene `creando` el
      // botón sigue deshabilitado; si falla al instante, se puede reintentar.
      setTimeout(() => {
        enviandoRef.current = false;
      }, 0);
    }
  };

  const actualizarDuracion = (valor) => {
    if (valor === "custom") {
      cambiar({ duracionPersonalizada: true });
      return;
    }
    cambiar({ duracionPersonalizada: false, duracionMin: Number(valor) });
  };

  const opcionesDuracion = [
    ...DURACIONES_ESTANDAR.map((d) => ({
      value: String(d),
      label: `${d} minutos`,
    })),
    { value: "custom", label: "Personalizada…" },
  ];

  return (
    <Modal
      isOpen={abrir}
      onClose={onCerrar}
      title="Vista previa del caso"
      icon={ClipboardList}
      size="2xl"
      zIndex="z-submodal"
      footer={
        <>
          <BtnOutline onClick={onCerrar}>
            {creado ? "Cerrar" : "Volver al registro"}
          </BtnOutline>
          {creado && !requiereReintentoEvento ? null : (
            <Btn
              icon={fallo || requiereReintentoEvento ? RefreshCw : Save}
              onClick={pedirCreacion}
              disabled={bloqueado}
              loading={creando}
            >
              {requiereReintentoEvento
                ? "Reintentar evento"
                : fallo
                ? "Reintentar creación"
                : "Crear caso y evento"}
            </Btn>
          )}
        </>
      }
    >
      <div className="space-y-4 text-sm" style={{ color: "var(--color-text)" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Revisá y corregí los datos antes de crear el caso. Los campos
            obligatorios están marcados por su estado.
          </p>
          <span
            className="pill-sm font-bold"
            style={{
              backgroundColor:
                validacion.valida && confirmado
                  ? "color-mix(in srgb, var(--color-success) 13.3%, transparent)"
                  : "color-mix(in srgb, var(--color-warning) 13.3%, transparent)",
              color:
                validacion.valida && confirmado
                  ? "var(--color-success)"
                  : "var(--color-warning)",
            }}
          >
            {validacion.completos}/{validacion.total} obligatorios ·{" "}
            {validacion.porcentaje}%
          </span>
        </div>

        {creado ? (
          <div
            role="status"
            className="rounded-lg p-3 text-xs space-y-1"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--color-success) 6.7%, transparent)",
              border: "1px solid var(--color-success)",
              color: "var(--color-success)",
            }}
          >
            <div className="font-bold flex items-center gap-1">
              <Check size={14} /> Caso creado correctamente
            </div>
            <div>
              {creacion.duplicado
                ? "Ya existía un caso para esta llamada: se reutilizó para no duplicarlo."
                : "El caso quedó guardado en el módulo de casos."}
              {creacion.evento
                ? " El evento de calendario quedó vinculado."
                : ""}
            </div>
            {requiereReintentoEvento ? (
              <div style={{ color: "var(--color-warning)" }}>
                El caso se creó, pero el evento de calendario no pudo
                sincronizarse. Podés reintentar sin duplicar el caso.
              </div>
            ) : null}
          </div>
        ) : null}

        {fallo ? (
          <div
            role="alert"
            className="rounded-lg p-3 text-xs space-y-1"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--color-danger) 6.7%, transparent)",
              border: "1px solid var(--color-danger)",
              color: "var(--color-danger)",
            }}
          >
            <div className="font-bold flex items-center gap-1">
              <AlertTriangle size={14} /> No se pudo crear el caso
            </div>
            <div>{creacion.error || "Error desconocido."}</div>
            {creacion.errorEvento ? <div>{creacion.errorEvento}</div> : null}
            <div>Los datos de la ficha se conservan para reintentar.</div>
          </div>
        ) : null}

        {/* Datos de identidad y contacto */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo
            id="vp-nombre"
            label="Nombre (obligatorio)"
            campo="nombre"
            validacion={validacion}
          >
            <TextInput
              value={f.nombre}
              onChange={(e) => cambiar({ nombre: e.target.value })}
              placeholder="APELLIDO NOMBRE"
            />
          </Campo>
          <Campo
            id="vp-telefono"
            label="Teléfono (obligatorio, solo dígitos)"
            campo="telefono"
            validacion={validacion}
          >
            <TextInput
              value={f.telefono}
              onChange={(e) => cambiar({ telefono: e.target.value })}
              placeholder="3416699834"
              inputMode="numeric"
            />
          </Campo>
          <Campo
            id="vp-localidad"
            label="Localidad (obligatoria, CIUDAD, PROVINCIA)"
            campo="localidad"
            validacion={validacion}
          >
            <TextInput
              value={f.localidad}
              onChange={(e) => {
                // Al cambiar localidad se recalcula la cobertura. La
                // asignación previa se conserva visible hasta que el operador
                // decida, pero no se puede crear sin revisarla.
                setConservarEstudio(false);
                cambiar({ localidad: e.target.value });
              }}
              placeholder="CÓRDOBA, CÓRDOBA"
            />
          </Campo>
          <Campo
            id="vp-art"
            label="ART (opcional)"
            campo="aseguradora"
            validacion={validacion}
          >
            <TextInput
              value={f.aseguradora}
              onChange={(e) => cambiar({ aseguradora: e.target.value })}
              placeholder="PREVENCION"
            />
          </Campo>
          <Campo
            id="vp-profesion"
            label={`Ocupación${
              f.enfermedadProfesional ? " (obligatoria)" : " (opcional)"
            }`}
            campo="profesion"
            validacion={validacion}
          >
            <TextInput
              value={f.profesion}
              onChange={(e) => cambiar({ profesion: e.target.value })}
              placeholder="Operario metalúrgico"
            />
          </Campo>
          <label
            className="flex items-start gap-2 text-xs cursor-pointer self-end pb-1"
            style={{ color: "var(--color-text-muted)" }}
          >
            <input
              type="checkbox"
              checked={Boolean(f.enfermedadProfesional)}
              onChange={(e) =>
                cambiar({
                  enfermedadProfesional: e.target.checked,
                  tipoIngreso: e.target.checked
                    ? "Enfermedad Profesional"
                    : f.tipoIngreso === "Enfermedad Profesional"
                    ? ""
                    : f.tipoIngreso,
                })
              }
              style={{ marginTop: 2 }}
            />
            <span>
              Es Enfermedad Profesional (habilita la ocupación obligatoria).
            </span>
          </label>
        </div>

        {/* INGRESO: fecha y descripción separadas internamente. El campo
            combinado (`f.ingreso`) se recalcula al normalizar; se muestra
            como resultado de solo lectura para que el operador valide el
            formato final que se guardará en el caso. */}
        <section
          className="rounded-xl p-3 space-y-3"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            INGRESO (obligatorio)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo
              id="vp-ingreso-fecha"
              label="Fecha del accidente (DD/MM/AA)"
              campo="ingresoFecha"
              validacion={validacion}
            >
              <TextInput
                id="vp-ingreso-fecha"
                value={f.ingresoFecha}
                onChange={(e) => cambiar({ ingresoFecha: e.target.value })}
                placeholder="19/10/26"
                inputMode="numeric"
              />
            </Campo>
            <Campo
              id="vp-ingreso-desc"
              label="Descripción del accidente"
              campo="ingresoDescripcion"
              validacion={validacion}
            >
              <TextInput
                id="vp-ingreso-desc"
                value={f.ingresoDescripcion}
                onChange={(e) =>
                  cambiar({ ingresoDescripcion: e.target.value })
                }
                placeholder="Yendo a su trabajo en moto lo embiste un auto"
              />
            </Campo>
          </div>
          <Field label="Ingreso resultante" id="vp-ingreso">
            <TextInput
              id="vp-ingreso"
              value={f.ingreso}
              readOnly
              aria-readonly="true"
              placeholder="DD/MM/AA - descripción"
            />
            <EstadoCampo campo="ingreso" validacion={validacion} />
          </Field>
        </section>

        {/* LESIÓN: tres partes editables + texto final `lesión, zona, tratamiento;`. */}
        <section
          className="rounded-xl p-3 space-y-3"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            LESIÓN (obligatoria)
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo
              id="vp-lesion-tipo"
              label="Lesión"
              campo="lesionTipo"
              validacion={validacion}
            >
              <TextInput
                id="vp-lesion-tipo"
                value={f.lesionTipo}
                onChange={(e) => cambiar({ lesionTipo: e.target.value })}
                placeholder="ESGUINCE"
              />
            </Campo>
            <Campo
              id="vp-lesion-zona"
              label="Zona afectada"
              campo="lesionZona"
              validacion={validacion}
            >
              <TextInput
                id="vp-lesion-zona"
                value={f.lesionZona}
                onChange={(e) => cambiar({ lesionZona: e.target.value })}
                placeholder="TOBILLO DERECHO"
              />
            </Campo>
            <Campo
              id="vp-lesion-tratamiento"
              label="Tratamiento"
              campo="lesionTratamiento"
              validacion={validacion}
            >
              <TextInput
                id="vp-lesion-tratamiento"
                value={f.lesionTratamiento}
                onChange={(e) =>
                  cambiar({ lesionTratamiento: e.target.value })
                }
                placeholder="EN TRATAMIENTO"
              />
            </Campo>
          </div>
          <Field label="Lesión resultante" id="vp-lesion">
            <TextInput
              id="vp-lesion"
              value={f.lesion}
              readOnly
              aria-readonly="true"
              placeholder="lesión, zona, tratamiento;"
            />
            <EstadoCampo campo="lesion" validacion={validacion} />
          </Field>
          <p className="text-[10px]" style={{ color: "var(--color-text-muted)" }}>
            No completes datos médicos que el trabajador no haya informado.
          </p>
        </section>

        <Field label="Observaciones (opcional)" id="vp-observaciones">
          <textarea
            id="vp-observaciones"
            className="input-optimized"
            rows={2}
            value={f.observaciones}
            onChange={(e) => cambiar({ observaciones: e.target.value })}
            placeholder="Datos adicionales de la llamada"
          />
          <EstadoCampo campo="observaciones" validacion={validacion} />
        </Field>

        {/* HORA: fecha + inicio + duración + operador */}
        <section
          className="rounded-xl p-3 space-y-3"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            HORA (obligatoria)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo
              id="vp-fecha"
              label="Fecha"
              campo="fecha"
              validacion={validacion}
            >
              <TextInput
                type="date"
                value={f.fecha}
                onChange={(e) => cambiar({ fecha: e.target.value })}
              />
            </Campo>
            <Campo
              id="vp-inicio"
              label="Hora de inicio"
              campo="horaInicio"
              validacion={validacion}
            >
              <TextInput
                type="time"
                value={f.horaInicio}
                onChange={(e) => cambiar({ horaInicio: e.target.value })}
              />
            </Campo>
            <Campo
              id="vp-duracion"
              label="Duración"
              campo="duracionMin"
              validacion={validacion}
            >
              <Select
                id="vp-duracion"
                value={f.duracionPersonalizada ? "custom" : String(f.duracionMin)}
                onChange={(e) => actualizarDuracion(e.target.value)}
                options={opcionesDuracion}
              />
            </Campo>
            <Field label="Hora de fin (calculada)" id="vp-fin">
              <TextInput id="vp-fin" value={fin} readOnly aria-readonly="true" />
            </Field>
          </div>
          {f.duracionPersonalizada ? (
            <Field label="Duración personalizada (minutos)" id="vp-duracion-custom">
              <TextInput
                id="vp-duracion-custom"
                type="number"
                min={5}
                max={480}
                value={f.duracionMin}
                onChange={(e) =>
                  cambiar({ duracionMin: Number(e.target.value) })
                }
              />
            </Field>
          ) : null}
          <Campo
            id="vp-operador"
            label="Operador"
            campo="operador"
            validacion={validacion}
          >
            <TextInput
              value={f.operador}
              onChange={(e) => cambiar({ operador: e.target.value })}
              placeholder="Nombre del operador (Configuración)"
            />
          </Campo>
          <Field label="HORA resultante" id="vp-cita">
            <TextInput
              id="vp-cita"
              value={f.cita}
              readOnly
              aria-readonly="true"
              placeholder="DD/MM (HH:MM a HH:MM) - OPERADOR"
            />
            <EstadoCampo campo="cita" validacion={validacion} />
          </Field>
          {!config?.operador && !f.operador ? (
            <p className="text-[10px]" style={{ color: "var(--color-warning)" }}>
              No hay operador cargado en Configuración. Escribilo acá para poder
              armar la HORA; no se completa automáticamente.
            </p>
          ) : null}
          {/* 1.11.5: el estado final del speech se muestra en la ficha del
              gestor como dato informativo de la gestión (no altera el caso). */}
          <Field label="Estado final del speech (informativo)" id="vp-estado-final">
            <TextInput
              id="vp-estado-final"
              value={f.estadoFinal || "Sin estado final seleccionado"}
              readOnly
              aria-readonly="true"
            />
          </Field>
        </section>

        {/* Estudios jurídicos: se muestran TODAS las coincidencias. */}
        <section className="space-y-2">
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            Estudios jurídicos para la localidad
          </div>
          {estudios.length ? (
            <>
              <ul className="space-y-2" aria-label="Estudios jurídicos coincidentes">
                {estudios.map((e) => {
                  const activo =
                    estudioElegido.toLowerCase() === e.estudio.toLowerCase();
                  return (
                    <li
                      key={e.id}
                      className="rounded-lg p-3 space-y-1"
                      style={{
                        backgroundColor: activo
                          ? "color-mix(in srgb, var(--color-accent) 6%, transparent)"
                          : "var(--color-surface)",
                        border: `1px solid ${
                          activo ? "var(--color-accent)" : "var(--color-border)"
                        }`,
                      }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="font-semibold text-sm">
                          {e.estudio || "(estudio sin nombre)"}
                          {e.provincia ? (
                            <span
                              className="ml-2 text-[10px] font-normal"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {e.provincia}
                            </span>
                          ) : null}
                        </div>
                        <BtnOutline
                          size="sm"
                          icon={activo ? Check : ChevronRight}
                          onClick={() =>
                            cambiar({
                              estudioJuridico: activo ? "" : e.estudio,
                            })
                          }
                        >
                          {activo ? "Quitar" : "Asignar"}
                        </BtnOutline>
                      </div>
                      <dl className="grid gap-x-4 gap-y-0.5 text-[11px] sm:grid-cols-2">
                        {e.datos.map((d) => (
                          <div key={`${e.id}-${d.label}`} className="flex gap-1">
                            <dt
                              className="font-semibold"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {d.label}:
                            </dt>
                            <dd style={{ color: "var(--color-text)" }}>{d.valor}</dd>
                          </div>
                        ))}
                      </dl>
                      {e.coincidencia === "provincia" ? (
                        <div className="text-[10px]" style={{ color: "var(--color-warning)" }}>
                          Coincide por provincia, no por localidad. Verificá la cobertura.
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <div className="text-[11px]" style={{ color: "var(--color-text-muted)" }}>
                {estudioElegido
                  ? `Estudio asignado manualmente: ${estudioElegido}`
                  : "Ningún estudio está asignado. La asignación es manual."}
              </div>
            </>
          ) : (
            <div
              role="alert"
              className="rounded-lg p-3 text-xs"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--color-warning) 6.7%, transparent)",
                border: "1px solid var(--color-warning)",
                color: "var(--color-warning)",
              }}
            >
              {MENSAJE_SIN_COBERTURA}
            </div>
          )}

          {requiereConfirmarEstudio ? (
            <label
              className="flex items-start gap-2 text-xs cursor-pointer rounded-lg p-2"
              style={{
                color: "var(--color-warning)",
                border: "1px solid var(--color-warning)",
              }}
            >
              <input
                type="checkbox"
                checked={conservarEstudio}
                onChange={(e) => setConservarEstudio(e.target.checked)}
                style={{ marginTop: 2 }}
              />
              <span>
                La localidad cambió y «{estudioElegido}» no figura entre las
                coincidencias actuales. Confirmo conservar esa asignación.
              </span>
            </label>
          ) : null}
        </section>

        {/* Opcionales de gestión */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Tags (opcional, separados por coma)" id="vp-tags">
            <TextInput
              id="vp-tags"
              value={tagsTexto}
              onChange={(e) => setTagsTexto(e.target.value)}
              onBlur={() => {
                cambiar({ tags: tagsTexto });
                setTagsTexto((tagsTexto || "").split(",").map((t) => t.trim()).filter(Boolean).join(", "));
              }}
              placeholder="urgente, derivación"
            />
            <EstadoCampo campo="tags" validacion={validacion} />
          </Field>
          <Field label="Comentarios (opcional, uno por línea)" id="vp-comentarios">
            <textarea
              id="vp-comentarios"
              className="input-optimized"
              rows={2}
              value={comentariosTexto}
              onChange={(e) => setComentariosTexto(e.target.value)}
              onBlur={() => {
                cambiar({ comentarios: comentariosTexto });
              }}
              placeholder="Comentarios internos"
            />
            <EstadoCampo campo="comentarios" validacion={validacion} />
          </Field>
        </div>

        <Field label="Estudio jurídico asignado (opcional)" id="vp-estudio">
          <TextInput
            id="vp-estudio"
            value={f.estudioJuridico}
            onChange={(e) => cambiar({ estudioJuridico: e.target.value })}
            placeholder="Se completa al asignar un estudio de la lista"
          />
        </Field>

        {/* Lista de pendientes / inválidos, con mensaje accionable. */}
        {validacion.errores.length ? (
          <div
            role="alert"
            className="rounded-lg p-3 text-xs space-y-1"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--color-danger) 6.7%, transparent)",
              border: "1px solid var(--color-danger)",
              color: "var(--color-danger)",
            }}
          >
            <div className="font-bold">No se puede crear el caso todavía:</div>
            <ul className="list-disc pl-4 space-y-0.5">
              {validacion.errores.map((e) => (
                <li key={e.campo}>{e.mensaje}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {!creado ? (
          <label
            className="flex items-start gap-2 text-xs cursor-pointer rounded-lg p-3"
            style={{
              color: "var(--color-text-muted)",
              border: "1px solid var(--color-border)",
            }}
          >
            <input
              type="checkbox"
              checked={confirmado}
              onChange={(e) => setConfirmado(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <span>
              Confirmo que revisé la ficha y que la creación del caso y del
              evento de calendario es correcta.
            </span>
          </label>
        ) : null}

        {creado ? <FichaGestor ficha={f} art={art} /> : null}
      </div>
    </Modal>
  );
}

export default VistaPreviaCaso;
