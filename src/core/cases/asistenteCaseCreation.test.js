/**
 * asistenteCaseCreation.test.js (Release 1.11.5)
 *
 * Reglas de seguridad de la creación desde el Asistente:
 * - no duplicar por doble clic/reintento (token y clave natural);
 * - no confundir un caso manual legítimo con un duplicado del asistente;
 * - si el evento falla, el caso se conserva y se puede reintentar.
 */

import { describe, it, expect, vi } from "vitest";
import {
  buscarCasoDuplicado,
  claveNaturalCaso,
  crearCasoAsistente,
} from "./asistenteCaseCreation";
import { ORIGEN_ASISTENTE } from "../../components/utiles/interactivos/llamada/fichaCaso";

const casoBase = () => ({
  id: "caso-1",
  nombre: "JUAN PÉREZ",
  telefono: "3415551234",
  cita: "13/11 (12:30 a 13:00) - Yoel Libay",
});

describe("asistenteCaseCreation (Release 1.11.5)", () => {
  it("construye una clave natural estable nombre + teléfono", () => {
    expect(claveNaturalCaso(" Juan  Pérez ", "(341) 555-1234")).toBe(
      claveNaturalCaso("JUAN PÉREZ", "3415551234")
    );
    expect(claveNaturalCaso("", "")).toBe("");
  });

  it("encuentra duplicados por token y por clave natural del asistente", () => {
    const porToken = { ...casoBase(), idempotencyToken: "tok-1" };
    expect(
      buscarCasoDuplicado([porToken], { token: "tok-1" })
    ).toBe(porToken);

    const porClave = {
      ...casoBase(),
      origenCreacion: ORIGEN_ASISTENTE,
      idempotencyToken: "otro",
    };
    expect(
      buscarCasoDuplicado([porClave], {
        nombre: "juan pérez",
        telefono: "341 555 1234",
      })
    ).toBe(porClave);
  });

  it("NO trata un caso manual como duplicado del asistente", () => {
    // Un caso cargado a mano con el mismo nombre/teléfono es otra gestión y
    // no debe bloquear la creación desde el asistente.
    const manual = casoBase();
    expect(
      buscarCasoDuplicado([manual], {
        nombre: "JUAN PÉREZ",
        telefono: "3415551234",
      })
    ).toBeNull();
  });

  it("crea el caso y sincroniza el evento con el mecanismo existente", async () => {
    const guardarCaso = vi.fn(async () => {});
    const sincronizarEvento = vi.fn(async () => ({ id: "evt-1" }));
    const resultado = await crearCasoAsistente({
      caso: casoBase(),
      token: "tok-1",
      casos: [],
      guardarCaso,
      sincronizarEvento,
    });

    expect(resultado.ok).toBe(true);
    expect(resultado.duplicado).toBe(false);
    expect(resultado.caso.origenCreacion).toBe(ORIGEN_ASISTENTE);
    expect(resultado.caso.idempotencyToken).toBe("tok-1");
    expect(guardarCaso).toHaveBeenCalledTimes(1);
    expect(sincronizarEvento).toHaveBeenCalledTimes(1);
  });

  it("no vuelve a guardar si ya existe (doble clic / reintento)", async () => {
    const existente = {
      ...casoBase(),
      origenCreacion: ORIGEN_ASISTENTE,
      idempotencyToken: "tok-1",
    };
    const guardarCaso = vi.fn(async () => {});
    const sincronizarEvento = vi.fn(async () => ({ id: "evt-1" }));
    const resultado = await crearCasoAsistente({
      caso: casoBase(),
      token: "tok-1",
      casos: [existente],
      guardarCaso,
      sincronizarEvento,
    });

    expect(resultado.ok).toBe(true);
    expect(resultado.duplicado).toBe(true);
    expect(resultado.caso).toBe(existente);
    expect(guardarCaso).not.toHaveBeenCalled();
    // Sin CITA no hay evento que sincronizar (el existente la tiene acá).
    expect(sincronizarEvento).toHaveBeenCalledTimes(1);
  });

  it("conserva el caso y la ficha si el guardado falla", async () => {
    const guardarCaso = vi.fn(async () => {
      throw new Error("IndexedDB no disponible");
    });
    const resultado = await crearCasoAsistente({
      caso: casoBase(),
      token: "tok-1",
      casos: [],
      guardarCaso,
    });

    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe("IndexedDB no disponible");
    expect(resultado.caso.nombre).toBe("JUAN PÉREZ");
  });

  it("informa el fallo del evento sin borrar el caso creado", async () => {
    const guardarCaso = vi.fn(async () => {});
    const resultado = await crearCasoAsistente({
      caso: casoBase(),
      token: "tok-1",
      casos: [],
      guardarCaso,
      sincronizarEvento: async () => {
        throw new Error("Calendario ocupado");
      },
    });

    expect(resultado.ok).toBe(true);
    expect(resultado.errorEvento).toBe("Calendario ocupado");
    expect(resultado.requiereReintentoEvento).toBe(true);
    expect(resultado.caso).toBeTruthy();
  });
});
