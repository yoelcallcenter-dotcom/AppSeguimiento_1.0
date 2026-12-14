/**
 * FichaGestor.jsx (Release 1.11.5)
 *
 * Ficha operativa que el operador le pasa al gestor. Es SOLO presentación a
 * partir de la ficha del caso:
 * - el número de lista de la ART se toma del directorio (`observaciones`) y se
 *   muestra entre paréntesis, pero NUNCA se escribe en `caso.aseguradora`;
 * - permite copiar el texto completo con un clic (mismo hook que el resto de
 *   la app);
 * - no guarda nada por su cuenta ni modifica el caso.
 */

import React, { useMemo } from "react";
import { Check, Copy, ClipboardList } from "lucide-react";
import { Btn } from "../../../common/Btn";
import { useClipboard } from "../../../../hooks/useClipboard";
import { fichaGestorTexto, numeroListaArt } from "./fichaCaso";

export function FichaGestor({ ficha, art = [], className = "" }) {
  const texto = useMemo(
    () => fichaGestorTexto(ficha || {}, { art }),
    [ficha, art]
  );
  const numero = numeroListaArt(ficha?.aseguradora, art);
  const { copiar, copiado } = useClipboard();

  return (
    <section
      className={`rounded-xl p-3 space-y-2 ${className}`}
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
      }}
      aria-label="Ficha para el gestor"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ClipboardList
            size={14}
            style={{ color: "var(--color-accent)", flexShrink: 0 }}
          />
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            Ficha para el gestor
          </div>
          {numero ? (
            <span
              className="pill-sm font-bold"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--color-accent) 13.3%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              N° de lista ART: {numero}
            </span>
          ) : null}
        </div>
        <Btn
          size="sm"
          variant="outline"
          icon={copiado ? Check : Copy}
          onClick={() => copiar(texto)}
          ariaLabel="Copiar ficha para el gestor"
        >
          {copiado ? "Copiada" : "Copiar ficha"}
        </Btn>
      </div>
      <pre
        className="text-[11px] whitespace-pre-wrap break-words m-0"
        style={{ color: "var(--color-text)", fontFamily: "inherit" }}
      >
        {texto}
      </pre>
    </section>
  );
}

export default FichaGestor;
