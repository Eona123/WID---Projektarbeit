import dayjs from "dayjs";
import { VegaChart } from "./VegaChart.jsx";

// Zeigt die Passantenzahlen pro Stunde für einen Standort und Tag.
export function ExplorerHistogramm( {datum, sortierteMessdaten, standortID, tagesdaten} ) {
    // Sucht alle Messungen, die zum gewählten Standort und Tag gehören.
    const tagesMessungen = sortierteMessdaten.filter(
        (messung) =>
            messung.location_id === standortID &&
            dayjs(messung.timestamp).isSame(datum, "day")
    );
    console.log("Backend-Antwort im Histogramm:", tagesdaten);
    console.log("Stundenmessungen:", tagesdaten.daten);
    // Bereitet die gefundenen Messungen für die Grafik auf.
    const grafikDaten = tagesMessungen.map((messung) => ({
        stunde: dayjs(messung.timestamp).hour(),
        passanten: messung.pedestrians_count,
        erwachsene: messung.adult_pedestrians_count,
        kinder: messung.child_pedestrians_count,
        wetter: messung.weather_condition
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
                field: "passanten",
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
                    field: "passanten",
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

    function summeErwachsene() {
        return tagesMessungen.reduce((summe, messung) => summe + messung.adult_pedestrians_count, 0);
    }

    function summeKinder() {
        return tagesMessungen.reduce((summe, messung) => summe + messung.child_pedestrians_count, 0);
    }
    console.log("Summe Erwachsene:", summeErwachsene());
    console.log("Summe Kinder:", summeKinder());

    return (
        <div className="explorer-histogrammrahmen">
            <div className="explorer-diagrammkopf">{/* Platziert Titel und Hinweis auf Beispielwerte nebeneinander. */}
                <h3 id="explorer-histogramm-titel">Personenverteilung am gewählten Standort</h3>{/* Benennt die Auswertung unter der Karte. */}
            </div>{/* Schliesst den Kopf des Diagramms. */}
            {tagesMessungen.length === 0 ? (
                <p>Für diesen Standort und Tag sind keine Messdaten vorhanden.</p>
            ) : (
                <VegaChart spec={histogramm} />
                
            )}
            <dl className="explorer-alter">{/* Reserviert Platz für die Altersanteile einer späteren Auswahl. */}
                <dt>Erwachsene </dt>{/* Beschriftet den Anteil der Erwachsenen. */}
                <dd>{summeErwachsene()}</dd>{/* Zeigt die Summe der Erwachsenen an. */}
                <dt>Kinder</dt>{/* Beschriftet den Anteil der Kinder. */}
                <dd>{summeKinder()}</dd>{/* Zeigt die Summe der Kinder an. */}
            </dl>{/* Beendet die Anzeige der Altersanteile. */}
        </div>
    );
}