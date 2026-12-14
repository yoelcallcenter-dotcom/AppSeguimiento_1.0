/**
 * AsistenteView.jsx (Release 1.11.5)
 *
 * Pestaña principal "Asistente". Hasta 1.11.4 la biblioteca de speechs
 * interactivos vivía escondida en Útiles → Speechs → "Asistente de Llamadas".
 * Al integrar la creación de casos, el flujo principal pasa a ser:
 *
 *   elegir guion → Modo llamada → confirmar registro → vista previa → crear caso
 *
 * Por eso la biblioteca tiene acceso directo y deja de duplicarse en Útiles.
 * Este componente es SOLO un contenedor de presentación: no guarda nada ni
 * reimplementa la biblioteca; delega todo en `InteractivosView`, que sigue
 * usando el storage y el módulo de casos existentes.
 */

import React from "react";
import { PhoneCall } from "lucide-react";
import { InteractivosView } from "./InteractivosView";

export function AsistenteView({
  speechs,
  setSpeechs,
  showToast,
  objeciones = [],
  setObjeciones,
  // Release 1.11.2: sesiones guardadas para retomar una llamada.
  llamadasEnCurso = {},
  setLlamadasEnCurso,
  // Release 1.11.3: registro confirmado → caso existente.
  casos = [],
  onGuardarRegistro,
  // Release 1.11.5: datos operativos y creación del caso + evento.
  config = {},
  mapeo = [],
  art = [],
  onCrearCaso,
}) {
  return (
    <div className="space-y-4">
      <div
        className="rounded-lg px-4 py-3"
        style={{
          backgroundColor: "var(--color-surface2)",
          border: "1px solid var(--color-border)",
          borderLeft: "3px solid var(--color-accent)",
        }}
      >
        <div className="flex items-center gap-2">
          <PhoneCall
            size={16}
            aria-hidden="true"
            style={{ color: "var(--color-accent)" }}
          />
          <h2
            className="text-sm font-bold"
            style={{ color: "var(--color-text)" }}
          >
            Asistente de llamadas
          </h2>
        </div>
        <p
          className="text-xs mt-1"
          style={{ color: "var(--color-text-muted)" }}
        >
          Ejecutá un guion, registrá la llamada y creá el caso con su evento de
          calendario. Nada se crea sin revisar la ficha y confirmarlo.
        </p>
      </div>

      <InteractivosView
        speechs={speechs}
        setSpeechs={setSpeechs}
        showToast={showToast}
        objeciones={objeciones}
        setObjeciones={setObjeciones}
        llamadasEnCurso={llamadasEnCurso}
        setLlamadasEnCurso={setLlamadasEnCurso}
        casos={casos}
        onGuardarRegistro={onGuardarRegistro}
        config={config}
        mapeo={mapeo}
        art={art}
        onCrearCaso={onCrearCaso}
      />
    </div>
  );
}

export default AsistenteView;
