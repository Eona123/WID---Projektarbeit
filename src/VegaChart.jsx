import { useEffect, useRef } from "react";
import embed from "vega-embed";

// ---------------- Vega-Diagramm ---------------- //

// Zeichnet eine Vega-Lite-Spezifikation (z. B. aus Altair) in ein <div>
export function VegaChart({ spec }) {
    const container = useRef(null);

    useEffect(() => {
        let result;
        embed(container.current, spec, { actions: false }).then((res) => (result = res));

        // Aufräumen, bevor neu gezeichnet wird
        return () => result?.finalize();
    }, [spec]);

    return <div ref={container} />;
}
