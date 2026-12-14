/**
 * VistaPreviaCaso.test.jsx (Release 1.11.5)
 *
 * La vista previa es la única puerta de creación: estos tests fijan que no se
 * pueda crear sin confirmación, que el mensaje de falta de cobertura sea el
 * exacto y que un estudio incompatible exija una confirmación aparte.
 */

import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { VistaPreviaCaso } from "./VistaPreviaCaso";
import { MENSAJE_SIN_COBERTURA } from "./fichaCaso";

const ART = [{ id: "art-1", nombre: "PREVENCION", observaciones: "Lista 88" }];

const MAPEO = [
  {
    id: "est-1",
    estudio: "Estudio Uno",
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

const ficha = (cambios = {}) => ({
  nombre: "JUAN PÉREZ",
  telefono: "3415551234",
  localidad: "ROSARIO, SANTA FE",
  aseguradora: "PREVENCION",
  ingresoFecha: "21/09/26",
  ingresoDescripcion: "Accidente en fábrica",
  lesionTipo: "Fractura",
  lesionZona: "muñeca derecha",
  lesionTratamiento: "yeso",
  fecha: "2026-11-13",
  horaInicio: "12:30",
  duracionMin: 30,
  operador: "Yoel Libay",
  ...cambios,
});

const renderVista = (props = {}) => {
  const onCrear = props.onCrear || vi.fn();
  const utils = render(
    <VistaPreviaCaso
      abrir
      ficha={ficha()}
      config={{ operador: "Yoel Libay" }}
      art={ART}
      mapeo={MAPEO}
      onCambiar={vi.fn()}
      onCerrar={vi.fn()}
      onCrear={onCrear}
      {...props}
    />
  );
  return { ...utils, onCrear };
};

describe("VistaPreviaCaso (Release 1.11.5)", () => {
  it("no permite crear hasta marcar la confirmación explícita", () => {
    renderVista();
    const boton = screen.getByRole("button", { name: /Crear caso y evento/ });
    expect(boton.disabled).toBe(true);

    const checks = screen.getAllByRole("checkbox");
    fireEvent.click(checks[checks.length - 1]);
    expect(
      screen.getByRole("button", { name: /Crear caso y evento/ }).disabled
    ).toBe(false);
  });

  it("crea una sola vez aunque se haga doble clic", () => {
    const { onCrear } = renderVista();
    const checks = screen.getAllByRole("checkbox");
    fireEvent.click(checks[checks.length - 1]);
    const boton = screen.getByRole("button", { name: /Crear caso y evento/ });
    fireEvent.click(boton);
    fireEvent.click(boton);
    expect(onCrear).toHaveBeenCalledTimes(1);
  });

  it("muestra el mensaje exacto cuando no hay cobertura", () => {
    renderVista({ ficha: ficha({ localidad: "TANDIL, BUENOS AIRES" }) });
    expect(screen.getByText(MENSAJE_SIN_COBERTURA)).toBeTruthy();
  });

  it("exige confirmar un estudio que dejó de coincidir con la localidad", () => {
    renderVista({ ficha: ficha({ estudioJuridico: "Estudio Tres" }) });
    expect(
      screen.getByText(/Confirmo conservar esa asignación/)
    ).toBeTruthy();

    const checks = screen.getAllByRole("checkbox");
    // [0] enfermedad profesional, [1] conservar estudio, [2] confirmación.
    expect(checks).toHaveLength(3);
    // Sólo la confirmación general NO alcanza: primero está la del estudio.
    fireEvent.click(checks[2]);
    expect(
      screen.getByRole("button", { name: /Crear caso y evento/ }).disabled
    ).toBe(true);
    fireEvent.click(checks[1]);
    expect(
      screen.getByRole("button", { name: /Crear caso y evento/ }).disabled
    ).toBe(false);
  });

  it("al confirmar la creación muestra la ficha del gestor con el nro de lista", () => {
    renderVista({
      creacion: { ok: true, caso: { id: "c1" }, evento: { id: "e1" } },
    });
    expect(screen.getByLabelText("Ficha para el gestor")).toBeTruthy();
    expect(screen.getByText("N° de lista ART: 88")).toBeTruthy();
    expect(
      screen.getByText(/ART: PREVENCION \(88\)/, { exact: false })
    ).toBeTruthy();
    // Con el caso ya creado no se ofrece crear otra vez (salvo reintento de
    // evento, que no aplica en este caso).
    expect(
      screen.queryByRole("button", { name: /Crear caso y evento/ })
    ).toBeNull();
  });
});
