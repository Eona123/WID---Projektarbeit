// ---------------- Imports ---------------- //

import { useState } from "react";
import { Typography } from '@mui/material';
import { VegaChart } from "./VegaChart.jsx";
import { Umschalter } from "../components/Umschalter.jsx";
import { tagesgangVergleichSpec } from "./diagramme.js";
import { useApi } from "../api.js";

const GRUPPIERUNGEN = ["Standort", "Zone", "Wetter", "Tagestyp"];

// ---------------- Function ---------------- //

/**
 * Zeigt den Tagesgang-Vergleich; die Komponente ist derzeit nicht eingebunden.
 * Ihr bisheriger Endpunkt /daily-profile wurde entfernt und müsste ersetzt werden.
 */
export function TagesgangVergleich() {
    const [gruppierung, setGruppierung] = useState("Standort");

    // Mittelwerte pro Stunde und Serie vom Backend, neu geladen bei jeder Gruppierung
    const { daten, fehler } = useApi("/daily-profile", { groupby: gruppierung });

    return (
        <section>
            <Umschalter wert={gruppierung} optionen={GRUPPIERUNGEN} onChange={setGruppierung} />
            {fehler && <Typography color="error">Daten konnten nicht geladen werden: {fehler}</Typography>}
            {!fehler && !daten && <Typography>Lade Daten …</Typography>}
            {daten && <VegaChart spec={tagesgangVergleichSpec(daten, gruppierung)} />}
        </section>
    );
}
