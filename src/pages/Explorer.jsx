import { geoJSON } from "leaflet"; // Bestimmt den Kartenausschnitt aus den Umrissen der Messgebiete.
import { GeoJSON, MapContainer, ScaleControl, TileLayer, ZoomControl } from "react-leaflet"; // Liefert die React-Komponenten für Karte, Flächen und Kartenbedienung.
import "leaflet/dist/leaflet.css"; // Lädt die Styles der Karte und der Leaflet-Bedienelemente.
import messflaechen from "../assets/hystreet_locations.json"; // Importiert die vier Messgebiete direkt aus der lokalen Datei.
import { VegaChart } from "../grafiken/VegaChart.jsx"; // Verwendet die bestehende Komponente zum Zeichnen des Diagramms.
import { Kalender } from "../components/Kalender.jsx"; // Bindet das Kalenderlayout neben der Karte ein.
import "./Explorer.css"; // Lädt die Styles für diese Seite.
import messdaten from "../../backend/data/Teildatensatz.json";
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useState } from "react";
import Badge from "@mui/material/Badge";
import { PickerDay } from "@mui/x-date-pickers/PickerDay";
import { DayCalendarSkeleton } from '@mui/x-date-pickers/DayCalendarSkeleton';


// Filter nach neustem Datenstand //
const sortierteMessdaten = messdaten.toSorted(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
);
// Definition der Start- und Enddaten für die Kalenderkomponente
const startDatum = dayjs(sortierteMessdaten[0].timestamp);
const aeltestesDatum = dayjs(sortierteMessdaten.at(-1).timestamp);

// Legendenkomponenten 
const messgebietStil = {
    color: "#a93832",       // Farbe des Umrisses
    fillColor: "#f0d4d3",   // Farbe der Füllung
    fillOpacity: 0.4,        // Deckende Füllung für dieselbe Farbe in Karte und Legende
    weight: 2,             // Breite des Umrisses auf der Karte
};
// Kartenausschnitt
const ausschnitt = geoJSON(messflaechen).getBounds(); // Berechnet die kleinste Kartenbegrenzung, die alle vier Messgebiete umfasst.


// Filter Messungen die gerade darauf gehovert wird //
function getMessungen(location_id) {
    return messdaten.filter(
        (messung) => messung.location_id === location_id
    );
}

// Infoabfrage fuer die Explorer Map // 
function zeigeInfo(feature, layer, datum) {

    layer.on("mouseover", () => {

        const tagesMessungen = sortierteMessdaten.filter(
            (messung) =>
                messung.location_id ===
                feature.properties.hystreet_location_id
                &&
                dayjs(messung.timestamp).isSame(datum, "day")
        );

        if (tagesMessungen.length === 0) {
            layer.bindTooltip("Keine Messdaten vorhanden");
            layer.openTooltip();
            return;
        }

        const anzahlPassanten = tagesMessungen.reduce(
            (summe, messung) => summe + messung.pedestrians_count,
            0
        );

        layer.bindTooltip(`
            <b>Name:</b> ${tagesMessungen[0].location_name} <br>
            <b>Anzahl Passanten:</b> ${anzahlPassanten} <br>
            <b>Datum:</b> ${tagesMessungen[0].day}.${tagesMessungen[0].month}.${tagesMessungen[0].year}
        `);

        layer.openTooltip();
    });
}

// Komponente für die Darstellung eines Tages mit Punkt//
function TagMitPunkt(props) {
    const {
        day,
        outsideCurrentMonth,
        messdaten,
        easterEggAktiv,
        ...andereProps
    } = props;

    // Gibt es mindestens eine Messung an diesem Tag?
    const hatMessung = messdaten.some((messung) =>
        dayjs(messung.timestamp).isSame(day, "day")
    );

    return (
        <Badge
            // Vor dem Datumswechsel: Punkt.
            // Danach: Symbol.
            variant={easterEggAktiv ? "standard" : "dot"}
            badgeContent={easterEggAktiv ? "🌚" : null}
            color={easterEggAktiv ? "default" : "primary"}
            invisible={!hatMessung || outsideCurrentMonth}
            overlap="circular"
            anchorOrigin={{
                vertical: "top",
                horizontal: "right",
            }}
        >
            <PickerDay
                {...andereProps}
                day={day}
                outsideCurrentMonth={outsideCurrentMonth}
            />
        </Badge>
    );
}


// Histogramm mit Beispielwerten //
const histogramm = { // Definiert das Histogramm mit festen Klassen und erfundenen Häufigkeiten.
    $schema: "https://vega.github.io/schema/vega-lite/v6.json", // Bezeichnet die verwendete Version von Vega-Lite.
    description: "Histogramm der Passanten pro Messstunde mit Beispielwerten", // Beschreibt das Diagramm für assistive Technologien.
    width: "container", // Passt die Breite an den verfügbaren Platz an.
    height: 190, // Legt die Höhe des Diagramms in Pixeln fest.
    autosize: { type: "fit", contains: "padding" }, // Rechnet Achsen und Abstände in die verfügbare Grösse ein.
    data: { // Enthält die lokalen Beispielwerte für die Balken.
        values: [ // Jede Zeile beschreibt eine Klasse mit Untergrenze, Obergrenze und Anzahl Stunden.
            { von: 0, bis: 2000, stunden: 31 }, // Erste Klasse mit 31 Beispielstunden.
            { von: 2000, bis: 4000, stunden: 78 }, // Zweite Klasse mit 78 Beispielstunden.
            { von: 4000, bis: 6000, stunden: 66 }, // Dritte Klasse mit 66 Beispielstunden.
            { von: 6000, bis: 8000, stunden: 44 }, // Vierte Klasse mit 44 Beispielstunden.
            { von: 8000, bis: 10000, stunden: 22 }, // Fünfte Klasse mit 22 Beispielstunden.
            { von: 10000, bis: 12000, stunden: 12 }, // Sechste Klasse mit 12 Beispielstunden.
            { von: 12000, bis: 14000, stunden: 5 }, // Siebte Klasse mit 5 Beispielstunden.
            { von: 14000, bis: 16000, stunden: 3 }, // Achte Klasse mit 3 Beispielstunden.
            { von: 16000, bis: 18000, stunden: 1 }, // Neunte Klasse mit einer Beispielstunde.
        ], // Beendet die Liste der Klassen.
    }, // Beendet die Datendefinition.
    mark: { type: "bar", orient: "vertical", color: "#416986", stroke: "#ffffff" }, // Zeichnet senkrechte blaue Balken mit dünner weisser Trennlinie.
    encoding: { // Ordnet die Felder des Datensatzes den Achsen zu.
        x: { // Verwendet die Untergrenze als linke Seite des Balkens.
            field: "von", // Liest die Untergrenze aus jeder Zeile.
            type: "quantitative", // Behandelt die Werte als Zahlen.
            title: "Personen pro Messstunde", // Beschriftet die horizontale Achse mit ihrer Einheit.
            scale: { domain: [0, 18000], nice: false }, // Hält den dargestellten Bereich der X-Achse fest.
            axis: { tickCount: 6, format: "d" }, // Zeigt wenige Achsenwerte als ganze Zahlen an.
        }, // Beendet die Einstellung der X-Achse.
        x2: { field: "bis" }, // Verwendet die Obergrenze als rechte Seite des Balkens.
        y: { // Steuert die Höhe der Balken.
            field: "stunden", // Liest die Häufigkeit der Messstunden aus jeder Zeile.
            type: "quantitative", // Behandelt die Anzahl Stunden als Zahl.
            title: "Anzahl Messstunden", // Beschriftet die vertikale Achse.
            scale: { domain: [0, 100], nice: false }, // Legt für die Beispielansicht eine feste Y-Achse fest.
        }, // Beendet die Einstellung der Y-Achse.
        y2: { datum: 0 }, // Lässt jeden Balken auf der Nulllinie beginnen.
    }, // Beendet die Zuordnung der Felder.
}; // Beendet die Diagrammdefinition.


// ---------------- Explorer-Seite ---------------- //
export function Explorer() { // Stellt die Explorer-Seite für die Navigation der App bereit.
    const [datum, setDatum] = useState(startDatum);
    const [easterEggAktiv, setEasterEggAktiv] = useState(false);

    return ( // Beginnt mit dem Aufbau der sichtbaren Seite.
        <main className="main explorer-layout">{/* Ordnet Karte und Diagramm untereinander an. */}
            <h2>Explorer</h2>{/* Nennt die aktive Ansicht. */}
            <section className="explorer-panel" aria-labelledby="explorer-karte-titel">{/* Gruppiert die Karte mit ihrem Titel. */}
                <h3 id="explorer-karte-titel">Messgebiete an der Bahnhofstrasse</h3>{/* Beschreibt den Kartenausschnitt. */}
                <div className="explorer-karte-kalender">{/* Ordnet Karte und Kalender nebeneinander an. */}
                <div className="explorer-kartenrahmen">{/* Bietet Platz für die Karte und den Nordhinweis. */}
                    <MapContainer className="explorer-karte" center={ausschnitt.getCenter()} zoom={15} zoomControl={false}>{/* Zeigt alle Messgebiete und überlässt die Position des Zooms dem ZoomControl. */}
                        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='Hinergrund: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />{/* Lädt die Hintergrundkarte im Browser und nennt ihre Quelle. */}
                        <GeoJSON
                            key={datum.format("YYYY-MM-DD")}
                            data={messflaechen}
                            style={messgebietStil}
                            onEachFeature={(feature, layer) =>
                                zeigeInfo(feature, layer, datum)
                            }
                        />{/* Zeichnet die vier Umrisse aus dem GeoJSON. */}
                        <ZoomControl position="bottomleft" />{/* Platziert die Plus- und Minustasten unten rechts. */}                       
                        <ScaleControl position="bottomleft" imperial={false} />{/* Zeigt unten rechts den metrischen Massstab. */}
                    </MapContainer>{/* Schliesst die Leaflet-Karte. */}
                    <img className="explorer-nord" src="src/assets/nordpfeil 1.svg" alt="Nordpfeil"/>{/* Kennzeichnet die Nordrichtung der Karte. */}
                </div>{/* Schliesst den Kartenrahmen. */}
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                        defaultValue={startDatum}
                        maxDate={startDatum}
                        minDate={aeltestesDatum}
                        slots={{
                            day: TagMitPunkt,
                        }}
                        slotProps={{
                            day: {
                                messdaten: messdaten,
                                easterEggAktiv: easterEggAktiv,
                            },
                        }}
                        onChange={(neuesDatum) => {
                            if (neuesDatum && !neuesDatum.isSame(datum, "day")) {
                                setEasterEggAktiv(true);
                                setDatum(neuesDatum);
                            }
                        }}
                    />
                </LocalizationProvider>{/* Zeigt den Kalender als Vorlage für die spätere Datumswahl. */}
                </div>{/* Schliesst die gemeinsame Zeile von Karte und Kalender. */}
                <div className="explorer-kartenfuss">{/* Stellt Legende und Datenquelle neben die Karte. */}
                   <span className="explorer-legende">
                        <span
                            className="explorer-legendensymbol"
                            style={{    
                                borderColor: messgebietStil.color,
                                backgroundColor: messgebietStil.fillColor,
                            }}
                            aria-hidden="true"
                        />
                        Messgebiet
                    </span>
                    </div>{/* Schliesst den Kartenfuss. */}
            </section>{/* Beendet den Kartenabschnitt. */}
            <section className="explorer-panel" aria-labelledby="explorer-histogramm-titel">{/* Gruppiert Histogramm und Altersanteile. */}
                <div className="explorer-diagrammkopf">{/* Platziert Titel und Hinweis auf Beispielwerte nebeneinander. */}
                    <h3 id="explorer-histogramm-titel">Verteilung am Standort</h3>{/* Benennt die Auswertung unter der Karte. */}
                    <span>Beispielwerte</span>{/* Kennzeichnet die frei gewählten Histogrammdaten. */}
                </div>{/* Schliesst den Kopf des Diagramms. */}
                <VegaChart spec={histogramm} />{/* Zeichnet die statische Vorschau des Histogramms. */}
                <dl className="explorer-alter">{/* Reserviert Platz für die Altersanteile einer späteren Auswahl. */}
                    <dt>Erwachsene</dt>{/* Beschriftet den Anteil der Erwachsenen. */}
                    <dd>–</dd>{/* Zeigt bis zur Umsetzung der Auswertung einen Platzhalter. */}
                    <dt>Kinder</dt>{/* Beschriftet den Anteil der Kinder. */}
                    <dd>–</dd>{/* Zeigt bis zur Umsetzung der Auswertung einen Platzhalter. */}
                </dl>{/* Beendet die Anzeige der Altersanteile. */}
            </section>{/* Beendet den Diagrammabschnitt. */}
        </main> // Schliesst den sichtbaren Inhalt der Explorer-Seite.
    ); // Gibt den gesamten Aufbau als JSX zurück.
} // Beendet die Komponente.
