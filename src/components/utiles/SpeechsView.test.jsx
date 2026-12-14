import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SpeechsView } from "./SpeechsView";

const noop = vi.fn();

/**
 * Release 1.11.5: el Asistente de llamadas dejó de estar embebido en Útiles →
 * Speechs y pasó a una pestaña principal propia. Esta vista queda sólo con la
 * gestión de speechs clásicos; los tests verifican que no quede un acceso
 * duplicado ni una pestaña "Interactivos" fantasma.
 */
const renderVista = (props = {}) =>
  render(
    <SpeechsView
      speechs={["SPEECH V.1: Hola"]}
      setSpeechs={noop}
      showToast={noop}
      {...props}
    />
  );

describe("SpeechsView (Release 1.11.5)", () => {
  it("muestra la gestión de speechs clásicos", () => {
    renderVista();
    expect(screen.getByPlaceholderText("Escribe un nuevo speech...")).toBeTruthy();
  });

  it("no duplica el acceso al Asistente de llamadas", () => {
    renderVista();
    // Las píldoras y el submódulo interactivo se movieron a la pestaña
    // Asistente; acá no debe quedar ningún acceso duplicado.
    expect(screen.queryByLabelText("Secciones de Speechs")).toBeNull();
    expect(screen.queryByText("Asistente de Llamadas")).toBeNull();
    expect(screen.queryByText("Clásicos")).toBeNull();
  });
});
