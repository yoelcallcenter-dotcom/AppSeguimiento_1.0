/**
 * fichaCaso.test.js (Release 1.11.5)
 *
 * Protege las reglas PUERTAS del Asistente de llamadas: normalización de la
 * ficha, validación por campo, búsqueda de estudios sin autoasignar, ficha del
 * gestor con número de lista y armado del caso con el modelo existente.
 */

import { describe, it, expect } from "vitest";
import {
  MENSAJE_SIN_COBERTURA,
  ORIGEN_ASISTENTE,
  buscarEstudios,
  casoDesdeFicha,
  componerIngreso,
  construirCita,
  fichaGestorTexto,
  normalizarAseguradora,
  normalizarFicha,
  normalizarLesion,
  normalizarLocalidad,
  normalizarNombre,
  normalizarTelefono,
  numeroListaArt,
  parseIngreso,
  validarFicha,
} from "./fichaCaso";

const ART = [
  { id: "art-1", nombre: "PREVENCION", observaciones: "Lista 88" },
  { id: "art-2", nombre: "LA SEGUNDA", observaciones: "" },
];

const MAPEO = [
  {
    id: "est-1",
    estudio: "Estudio Uno",
    provincia: "Santa Fe",
    localidades: "Rosario, Funes",
    direcciones: ["Calle 1", "Calle 2"],
    prolegal: "sí",
    entrevistador: "Ana",
  },
  {
    id: "est-2",
    estudio: "Estudio Dos",
    provincia: "Santa Fe",
    localidades: "Rosario",
  },
  {
    id: "est-3",
    estudio: "Estudio Tres",
    provincia: "Córdoba",
    localidades: "Córdoba",
  },
];

const fichaValida = () => ({
  nombre: "juan pérez",
  telefono: "(341) 555-1234",
  localidad: "rosario, santa fe",
  aseguradora: "PREVENCION (88)",
  ingresoFecha: "2026-09-21",
  ingresoDescripcion: "Accidente en fábrica",
  lesionTipo: "Fractura",
  lesionZona: "muñeca derecha",
  lesionTratamiento: "yeso",
  fecha: "2026-11-13",
  horaInicio: "12:30",
  duracionMin: 30,
  operador: "Yoel Libay",
  estadoFinal: "Derivado a estudio",
  tags: "Accidente, ART",
  comentarios: "Comentario uno\nComentario dos",
});

describe("fichaCaso (Release 1.11.5)", () => {
  it("normaliza nombre, teléfono, localidad y ART sin guardar el número de lista", () => {
    expect(normalizarNombre("  juan   pérez ")).toBe("JUAN PÉREZ");
    expect(normalizarTelefono("(341) 555-1234")).toBe("3415551234");
    expect(normalizarLocalidad("rosario, santa fe")).toBe("ROSARIO, SANTA FE");
    // El paréntesis con el número de lista no contamina la aseguradora.
    expect(normalizarAseguradora("PREVENCION (88)")).toBe("PREVENCION");
  });

  it("separa y recompone INGRESO como DD/MM/AA - descripción", () => {
    expect(parseIngreso("21/09/26 - Accidente en fábrica")).toEqual({
      fecha: "21/09/26",
      descripcion: "Accidente en fábrica",
    });
    expect(componerIngreso("2026-09-21", "Accidente en fábrica")).toBe(
      "21/09/26 - Accidente en fábrica"
    );

    const f = normalizarFicha({
      ...fichaValida(),
      ingresoFecha: undefined,
      ingresoDescripcion: undefined,
      ingreso: "21/09/26 - Accidente en fábrica",
    });
    expect(f.ingreso).toBe("21/09/26 - Accidente en fábrica");
    expect(f.ingresoFecha).toBe("21/09/26");
    expect(f.ingresoDescripcion).toBe("Accidente en fábrica");
  });

  it("no revive una parte borrada en la vista previa", () => {
    const f = normalizarFicha({
      ...fichaValida(),
      ingreso: "21/09/26 - Accidente en fábrica",
      ingresoFecha: "",
      ingresoDescripcion: "Accidente corregido",
    });
    expect(f.ingresoFecha).toBe("");
    expect(f.ingresoDescripcion).toBe("Accidente corregido");
    // El combinado queda vacío porque falta una de las dos partes; la
    // validación lo marca pendiente en vez de rescatar la fecha vieja.
    expect(f.ingreso).toBe("");
  });

  it("compone la lesión con las tres partes y punto y coma final", () => {
    expect(normalizarLesion("Fractura, muñeca, yeso")).toBe(
      "Fractura, muñeca, yeso;"
    );
    const f = normalizarFicha(fichaValida());
    expect(f.lesion).toBe("Fractura, muñeca derecha, yeso;");
  });

  it("arma la HORA con fecha, inicio, duración y operador", () => {
    const f = normalizarFicha(fichaValida());
    expect(construirCita(f)).toBe("13/11 (12:30 a 13:00) - Yoel Libay");
    expect(f.cita).toBe("13/11 (12:30 a 13:00) - Yoel Libay");
    // Sin operador NO se inventa un nombre.
    expect(construirCita({ ...f, operador: "" })).toBe("");
  });

  it("valida los obligatorios y no exige los opcionales", () => {
    const valida = validarFicha(fichaValida(), { art: ART });
    expect(valida.valida).toBe(true);
    expect(valida.errores).toHaveLength(0);
    expect(valida.estados.aseguradora.estado).toBe("completo");
    expect(valida.estados.observaciones.estado).toBe("opcional");

    const sinOpcionales = validarFicha(
      {
        ...fichaValida(),
        aseguradora: "",
        observaciones: "",
        tags: "",
        comentarios: "",
      },
      { art: ART }
    );
    expect(sinOpcionales.valida).toBe(true);
  });

  it("marca pendientes e inválidos sin bloquear por avisos", () => {
    const sinDatos = validarFicha({}, { art: ART });
    expect(sinDatos.valida).toBe(false);
    expect(sinDatos.pendientes.map((p) => p.campo)).toContain("nombre");
    expect(sinDatos.pendientes.map((p) => p.campo)).toContain("telefono");
    expect(sinDatos.pendientes.map((p) => p.campo)).toContain("localidad");

    const conFormatoMalo = validarFicha(
      {
        ...fichaValida(),
        // Se usa el texto combinado (sin las partes) para forzar un formato
        // incompleto: dos datos en vez de lesión, zona y tratamiento.
        lesion: "Fractura, muñeca;",
        lesionTipo: undefined,
        lesionZona: undefined,
        lesionTratamiento: undefined,
      },
      { art: ART }
    );
    expect(conFormatoMalo.valida).toBe(false);
    expect(conFormatoMalo.estados.lesion.estado).toBe("invalido");
  });

  it("exige ocupación sólo para Enfermedad Profesional", () => {
    const profesional = validarFicha(
      {
        ...fichaValida(),
        profesion: "",
        tipoIngreso: "Enfermedad Profesional",
        enfermedadProfesional: true,
      },
      { art: ART }
    );
    expect(profesional.valida).toBe(false);
    expect(profesional.estados.profesion.estado).toBe("pendiente");

    const accidente = validarFicha(
      { ...fichaValida(), profesion: "" },
      { art: ART }
    );
    expect(accidente.valida).toBe(true);
  });

  it("devuelve TODAS las coincidencias de estudio sin autoasignar", () => {
    const encontrados = buscarEstudios("ROSARIO, SANTA FE", MAPEO);
    expect(encontrados.map((e) => e.estudio)).toEqual([
      "Estudio Uno",
      "Estudio Dos",
    ]);
    const primero = encontrados[0];
    expect(primero.direcciones).toEqual(["Calle 1", "Calle 2"]);
    expect(primero.datos.some((d) => d.label === "ProLegal")).toBe(true);
    // La búsqueda no modifica la ficha ni el directorio.
    expect(MAPEO).toHaveLength(3);
    expect(MENSAJE_SIN_COBERTURA).toBe(
      "No se encontró un estudio jurídico asociado a esta localidad. Verificar posible falta de cobertura."
    );
    expect(buscarEstudios("Tandil, Buenos Aires", MAPEO)).toEqual([]);
  });

  it("usa el número de lista del directorio sólo en la ficha del gestor", () => {
    const f = normalizarFicha(fichaValida());
    expect(f.aseguradora).toBe("PREVENCION");
    expect(numeroListaArt(f.aseguradora, ART)).toBe("88");

    const texto = fichaGestorTexto(f, { art: ART });
    expect(texto).toContain("ART: PREVENCION (88)");
    expect(texto).toContain("NOMBRE: JUAN PÉREZ");
    expect(texto).toContain("HORA: 13/11 (12:30 a 13:00) - Yoel Libay");
    expect(texto).toContain("ESTADO FINAL: Derivado a estudio");
    expect(texto).toContain("TAGS: accidente, art");
  });

  it("arma un caso del modelo existente con origen e idempotencia", () => {
    const f = normalizarFicha(fichaValida());
    const caso = casoDesdeFicha(f, { id: "caso-1", token: "tok-1" });
    expect(caso.id).toBe("caso-1");
    expect(caso.nombre).toBe("JUAN PÉREZ");
    expect(caso.telefono).toBe("3415551234");
    expect(caso.localidad).toBe("ROSARIO, SANTA FE");
    expect(caso.aseguradora).toBe("PREVENCION");
    expect(caso.cita).toBe("13/11 (12:30 a 13:00) - Yoel Libay");
    expect(caso.origenCreacion).toBe(ORIGEN_ASISTENTE);
    expect(caso.idempotencyToken).toBe("tok-1");
    expect(caso.tags).toEqual(["accidente", "art"]);
    // El array de comentarios reutiliza la forma del caso existente.
    expect(caso.comentarios[0]).toMatchObject({
      texto: "Comentario uno",
      usuario: "Asistente",
    });
  });
});
