import "leaflet/dist/leaflet.css";
import "./Explorer.css";
import dayjs from "dayjs";
import { useState } from "react";
import { Typography } from "@mui/material";
import { ExplorerKarte, ExplorerLegende } from "../grafiken/ExplorerKarte.jsx";
import { ExplorerKalender } from "../components/ExplorerKalender.jsx";
import { ExplorerHistogramm } from "../grafiken/ExplorerHistogramm.jsx";
import { messgebietStil } from "../utils/kartenStil.js";
import { useApi } from "../api.js";

// Zuerst die im Backend verfügbaren Tage laden.
export function Explorer() {
    const kalenderspanne = useApi("/explorer/kalenderspanne");

    if (kalenderspanne.fehler) {
        return <p>Kalenderdaten konnten nicht geladen werden: {kalenderspanne.fehler}</p>;
    }

    if (kalenderspanne.daten == null) {
        return <Typography>Lade Daten …</Typography>;
    }

    if (kalenderspanne.daten.length === 0) {
        return <p>Keine Kalenderdaten vorhanden.</p>;
    }

    return <ExplorerInhalt tage={kalenderspanne.daten} />;
}

// Der Explorer startet erst, wenn die Datumsgrenzen vorhanden sind.
function ExplorerInhalt({ tage }) {
    const startDatum = dayjs(tage.at(-1));
    const aeltestesDatum = dayjs(tage[0]);
    const startID = 329; // Bahnhofstrasse (Mitte)

    const [datum, setDatum] = useState(startDatum);
    const [easterEggAktiv, setEasterEggAktiv] = useState(false);
    const [standortID, setStandortID] = useState(startID);

    // Stundenwerte für das Histogramm
    const tagesdaten = useApi("/explorer/tagesdaten", {
        location_id: standortID,
        datum: datum.format("YYYY-MM-DD"),
    });

    // Tagessummen aller Standorte für die Karte
    const tagessummen = useApi("/explorer/tagessummen", {
        datum: datum.format("YYYY-MM-DD"),
    });

    return (
        <main className="main explorer-layout">
            <h2>Daten Explorer</h2>

            <section className="explorer-panel" aria-labelledby="explorer-karte-titel">
                <h3 id="explorer-karte-titel">Messgebiete in der Stadtzürich</h3>
                <div className="explorer-karte-kalender">
                    <ExplorerKarte
                        datum={datum}
                        setStandortID={setStandortID}
                        tagessummen={tagessummen.daten}
                        fehler={tagessummen.fehler}
                    />
                    <ExplorerKalender
                        datum={datum}
                        setDatum={setDatum}
                        startDatum={startDatum}
                        aeltestesDatum={aeltestesDatum}
                        tage={tage}
                        easterEggAktiv={easterEggAktiv}
                        setEasterEggAktiv={setEasterEggAktiv}
                    />
                </div>
                <div className="explorer-kartenfuss">
                    <ExplorerLegende messgebietStil={messgebietStil} />
                </div>
            </section>

            <section className="explorer-panel" aria-labelledby="explorer-histogramm-titel">
                <ExplorerHistogramm
                    tagesdaten={tagesdaten.daten}
                    fehler={tagesdaten.fehler}
                />
            </section>
        </main>
    );
}
