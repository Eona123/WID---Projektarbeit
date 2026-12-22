import dayjs from "dayjs";
import { VegaChart } from "./VegaChart.jsx";

// Zeigt die Passantenzahlen pro Stunde für einen Standort und Tag.
export function ExplorerHistogramm( {datum, sortierteMessdaten, standortID} ) {
    // Sucht alle Messungen, die zum gewählten Standort und Tag gehören.
    const tagesMessungen = sortierteMessdaten.filter(
        (messung) =>
            messung.location_id === standortID &&
            dayjs(messung.timestamp).isSame(datum, "day")
    );

    // Bereitet die gefundenen Messungen für die Grafik auf.
    const grafikDaten = tagesMessungen.map((messung) => ({
        stunde: dayjs(messung.timestamp).hour(),
        passanten: messung.pedestrians_count,
        erwachsene: messung.adults_count,
        kinder: messung.children_count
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
            ],
        },
    };

    return (
        <div className="explorer-histogrammrahmen">
            {tagesMessungen.length === 0 ? (
                <p>Für diesen Standort und Tag sind keine Messdaten vorhanden.</p>
            ) : (
                <VegaChart spec={histogramm} />
            )}
        </div>
    );
}