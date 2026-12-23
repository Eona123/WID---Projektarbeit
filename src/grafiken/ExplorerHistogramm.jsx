import { VegaChart } from "./VegaChart.jsx";
import { Typography } from "@mui/material";

// Zeigt die Passantenzahlen pro Stunde für einen Standort und Tag.
/**
 * Zeigt Stundenwerte und Tagestotale für den ausgewählten Standort und Tag.
 * @param {object} props Backend-Stundenwerte und ein möglicher Anfragefehler.
 */
export function ExplorerHistogramm({ tagesdaten, fehler }) {
    // Backend hat schon gefiltert nach dem ausgewählten Datum und dem Standort 
    // Fehler anzeigen, falls das Backend nicht erreichbar ist.
    if (fehler) {
        return <p>Die Messdaten konnten nicht geladen werden: {fehler}</p>;
    }

    // Während der Anfrage ist tagesdaten noch nicht vorhanden.
    if (tagesdaten == null) {
        return <Typography>Lade Daten …</Typography>;
    }
    // Das Backend hat bereits nach Standort und Datum gefiltert.
    const tagesMessungen = tagesdaten;

    // Bereitet jede Stundenmessung für die Felder in der Vega-Grafik auf.
    const grafikDaten = tagesMessungen.map((messung) => ({
        stunde: messung.stunde,
        total: messung.total,
        erwachsene: messung.erwachsene,
        kinder: messung.kinder,
        wetter: messung.wetter,
    }));

    // Definiert, wie Vega-Lite die Daten darstellen soll.
    const histogramm = {
        $schema: "https://vega.github.io/schema/vega-lite/v6.json",

        description: "Passanten pro Stunde am gewählten Standort und Tag",

        width: "container",
        height: 190,

        autosize: {
            type: "fit",
            contains: "padding",
        },

        // Verwendet die oben vorbereiteten Daten.
        data: {
            values: grafikDaten,
        },

        // Stellt die Messwerte als blaue Balken dar.
        mark: {
            type: "bar",
            color: "#416986",
        },

        encoding: {
            // X-Achse: Uhrzeit der Messung
            x: {
                field: "stunde",
                type: "ordinal",
                title: "Uhrzeit",
                sort: "ascending",

                scale: {
                    domain: Array.from({ length: 24 }, (_, stunde) => stunde), // Stellt sicher, dass alle Stunden von 0 bis 23 angezeigt werden.
                },
            },

            // Y-Achse: Anzahl Passanten in dieser Stunde
            y: {
                field: "total",
                type: "quantitative",
                title: "Personen pro Stunde",
                
            },

            // Zusatzinformationen beim Darüberfahren
            tooltip: [
                {
                    field: "stunde",
                    type: "ordinal",
                    title: "Stunde",
                },
                {
                    field: "total",
                    type: "quantitative",
                    title: "Passanten",
                },
                {
                    field: "erwachsene",
                    type: "quantitative",
                    title: "Erwachsene",
                },
                {
                    field: "kinder",
                    type: "quantitative",
                    title: "Kinder",
                },
                {
                    field: "wetter",
                    type: "nominal",
                    title: "Wetter",
                },
            ],
        },
    };

    // Die Stundenwerte für die Tagestotale zusammenzählen; reduce startet jeweils bei 0.
    function summeErwachsene() {
        return tagesMessungen.reduce((summe, messung) => summe + messung.erwachsene, 0);
    }
    function summeKinder() {
        return tagesMessungen.reduce((summe, messung) => summe + messung.kinder, 0);
    }

    return (
        <div className="explorer-histogrammrahmen">
            <div className="explorer-diagrammkopf">{/* Enthält den Titel des Diagramms. */}
                <h3 id="explorer-histogramm-titel">Personenverteilung am gewählten Standort</h3>{/* Benennt die Auswertung unter der Karte. */}
            </div>{/* Schliesst den Kopf des Diagramms. */}
            {tagesMessungen.length === 0 ? (
                <p>Für diesen Standort und Tag sind keine Messdaten vorhanden.</p>
            ) : (
                <VegaChart spec={histogramm} />
                
            )}
            <dl className="explorer-alter">{/* Zeigt die Tagestotale nach Altersgruppe. */}
                <dt>Tagestotal an Erwachsenen </dt>{/* Beschriftet das Total der Erwachsenen. */}
                <dd>{summeErwachsene()}</dd>{/* Zeigt die Summe der Erwachsenen an. */}
                <dt>Tagestotal an Kindern</dt>{/* Beschriftet das Total der Kinder. */}
                <dd>{summeKinder()}</dd>{/* Zeigt die Summe der Kinder an. */}
            </dl>{/* Beendet die Anzeige der Altersanteile. */}
        </div>
    );
}