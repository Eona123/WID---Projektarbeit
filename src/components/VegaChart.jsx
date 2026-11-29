import { useEffect, useRef } from "react";
import vegaEmbed from "vega-embed";
import { CH_FORMAT } from "../fokus/konstanten.js";

// ---------------- Vega-Diagramm ---------------- //

// Bettet eine Vega-Lite-Spezifikation ein
export function VegaChart({ spec, onClick, signal, onSignal }) {
    const ref = useRef(null);
    const onClickRef = useRef(onClick);
    const onSignalRef = useRef(onSignal);

    useEffect(() => {
        onClickRef.current = onClick;
        onSignalRef.current = onSignal;
    }, [onClick, onSignal]);

    useEffect(() => {
        if (!spec || !ref.current) return;
        let view;
        let abgebrochen = false;

        vegaEmbed(ref.current, spec, { ...CH_FORMAT, actions: false })
            .then((result) => {
                if (abgebrochen) return result.finalize();
                view = result;
                result.view.addEventListener("click", (_, item) => {
                    if (item?.datum) onClickRef.current?.(item.datum);
                });
                if (signal) result.view.addSignalListener(signal, (_, wert) => onSignalRef.current?.(wert));
            })
            .catch((err) => console.error("Vega-Fehler:", err));

        return () => {
            abgebrochen = true;
            view?.finalize();
        };
    }, [spec, signal]);

    return <div ref={ref} className="chart" />;
}
