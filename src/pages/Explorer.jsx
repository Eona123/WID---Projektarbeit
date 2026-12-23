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
/** Lädt die verfügbaren Tage und zeigt danach den Explorer oder eine Meldung. */
export function Explorer() {
    // Der Hook liefert daten und fehler; die Anfrage läuft beim Laden der Seite.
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
/**
 * Verwaltet Datum und Standort und verbindet Karte, Kalender und Histogramm.
 * @param {object} props Eigenschaften der Komponente.
 * @param {string[]} props.tage Aufsteigend sortierte Messtage (JJJJ-MM-TT).
 */
function ExplorerInhalt({ tage }) {
    // Das Backend liefert die Tage aufsteigend sortiert: letzter = neuester Tag.
    const startDatum = dayjs(tage.at(-1));
    const aeltestesDatum = dayjs(tage[0]);
    const startID = 329; // Bahnhofstrasse (Mitte)

    // Diese Auswahl gehört dem Explorer und wird an seine Komponenten weitergegeben.
    const [datum, setDatum] = useState(startDatum);
    const [easterEggAktiv, setEasterEggAktiv] = useState(false);
    const [standortID, setStandortID] = useState(startID);

    // Stundenwerte für das Histogramm: Die Standort-ID und das Datum filtern die Backend-Anfrage.
    const tagesdaten = useApi("/explorer/tagesdaten", {
        location_id: standortID,
        datum: datum.format("YYYY-MM-DD"),
    });

    // Tagessummen aller Standorte für die Karte: Hier genügt das Datum.
    const tagessummen = useApi("/explorer/tagessummen", {
        datum: datum.format("YYYY-MM-DD"),
    });

    // Karte und Kalender können die Auswahl über die weitergegebenen Setter ändern.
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
