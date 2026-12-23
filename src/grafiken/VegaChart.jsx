import { useEffect, useRef } from "react";
import embed from "vega-embed";

// ---------------- Vega-Diagramm ---------------- //

// Zeichnet eine Vega-Lite-Spezifikation (z. B. aus Altair) in ein <div>
// onClick (optional) bekommt die Datenzeile der angeklickten Markierung
/**
 * Zeichnet eine Vega-Lite-Spezifikation und gibt angeklickte Daten optional weiter.
 * @param {object} props Spezifikation und optionaler Klick-Handler.
 */
export function VegaChart({ spec, onClick }) {
    const container = useRef(null);

    useEffect(() => {
        let result;
        embed(container.current, spec, { actions: false }).then((res) => {
            result = res;
            if (onClick) res.view.addEventListener("click", (event, item) => item?.datum && onClick(item.datum));
        });

        // Aufräumen, bevor neu gezeichnet wird
        return () => result?.finalize();
    }, [spec, onClick]);

    return <div ref={container} />;
}
