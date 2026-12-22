
export function ExplorerHistogramm( { datum, sortierteMessdaten, setStandortID }) { // Stellt das Histogramm unterhalb der Karte bereit.
    return (
        <div className="explorer-histogrammrahmen">
        </div>
    );
}

// Histogramm mit Beispielwerten //
export const histogramm = { // Definiert das Histogramm mit festen Klassen und erfundenen Häufigkeiten.
    $schema: "https://vega.github.io/schema/vega-lite/v6.json", // Bezeichnet die verwendete Version von Vega-Lite.
    description: "Histogramm der Passanten pro Messstunde mit Beispielwerten", // Beschreibt das Diagramm für assistive Technologien.
    width: "container", // Passt die Breite an den verfügbaren Platz an.
    height: 190, // Legt die Höhe des Diagramms in Pixeln fest.
    autosize: { type: "fit", contains: "padding" }, // Rechnet Achsen und Abstände in die verfügbare Grösse ein.
    data: { // Enthält die lokalen Beispielwerte für die Balken.
        values: [], // Beendet die Liste der Klassen.
    }, // Beendet die Datendefinition.
    mark: { type: "bar", orient: "vertical", color: "#416986", stroke: "#ffffff" }, // Zeichnet senkrechte blaue Balken mit dünner weisser Trennlinie.
    encoding: { // Ordnet die Felder des Datensatzes den Achsen zu.
        x: { // Verwendet die Untergrenze als linke Seite des Balkens.
            field: "von", // Liest die Untergrenze aus jeder Zeile.
            type: "quantitative", // Behandelt die Werte als Zahlen.
            title: "Uhrzeit", // Beschriftet die horizontale Achse mit ihrer Einheit.
            scale: { domain: [0, 23], nice: false }, // Hält den dargestellten Bereich der X-Achse fest.
            axis: { tickCount: 6, format: "d" }, // Zeigt wenige Achsenwerte als ganze Zahlen an.
        }, // Beendet die Einstellung der X-Achse.
        x2: { field: "bis" }, // Verwendet die Obergrenze als rechte Seite des Balkens.
        y: { // Steuert die Höhe der Balken.
            field: "stunden", // Liest die Häufigkeit der Messstunden aus jeder Zeile.
            type: "quantitative", // Behandelt die Anzahl Stunden als Zahl.
            title: "Personen pro Stunde", // Beschriftet die vertikale Achse.
            scale: { domain: [0, 100], nice: false }, // Legt für die Beispielansicht eine feste Y-Achse fest.
        }, // Beendet die Einstellung der Y-Achse.
        y2: { datum: 0 }, // Lässt jeden Balken auf der Nulllinie beginnen.
    }, // Beendet die Zuordnung der Felder.
}; // Beendet die Diagrammdefinition.