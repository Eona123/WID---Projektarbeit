//import { geoJSON } from "leaflet"; // Bestimmt den Kartenausschnitt aus den Umrissen der Messgebiete.
//import { GeoJSON, MapContainer, ScaleControl, TileLayer, ZoomControl } from "react-leaflet"; // Liefert die React-Komponenten für Karte, Flächen und Kartenbedienung.
import "leaflet/dist/leaflet.css"; // Lädt die Styles der Karte und der Leaflet-Bedienelemente.
//import messflaechen from "../assets/hystreet_locations.json"; // Importiert die vier Messgebiete direkt aus der lokalen Datei.
import { VegaChart } from "../grafiken/VegaChart.jsx"; // Verwendet die bestehende Komponente zum Zeichnen des Diagramms.
import "./Explorer.css"; // Lädt die Styles für diese Seite.
import messdaten from "../../backend/data/Teildatensatz.json";
import dayjs from "dayjs";
import { useState } from "react";
import Badge from "@mui/material/Badge";
import { PickerDay } from "@mui/x-date-pickers/PickerDay";
import { ExplorerKarte } from "../grafiken/ExplorerKarte.jsx"; // Importiert die Karte mit den Messgebieten.
import { messgebietStil } from "../utils/kartenStil.js";
import { ExplorerLegende } from "../grafiken/ExplorerKarte.jsx"; // Importiert die Legende für die Messgebiete.
import { ExplorerKalender } from "../components/ExplorerKalender.jsx"; // Importiert den Kalender für die Auswahl des Datums.
import { ExplorerHistogramm } from "../grafiken/ExplorerHistogramm.jsx"; // Importiert das Histogramm für die Darstellung der Messwerte.

// Filter nach neustem Datenstand //
const sortierteMessdaten = messdaten.toSorted(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
);
const testMessungen = sortierteMessdaten.filter((messung) =>
    dayjs(messung.timestamp).isSame(dayjs("2025-07-16"), "day")
);

console.log("Messungen am 16. Juli:", testMessungen);
// Definition der Start- und Enddaten für die Kalenderkomponente
const startDatum = dayjs(sortierteMessdaten[0].timestamp);
const aeltestesDatum = dayjs(sortierteMessdaten.at(-1).timestamp);
const startID = sortierteMessdaten[0].location_id; // Startet die Anzeige mit dem ersten Messgebiet.



// ---------------- Explorer-Seite ---------------- //
export function Explorer() { // Stellt die Explorer-Seite für die Navigation der App bereit.
    const [datum, setDatum] = useState(startDatum);
    const [easterEggAktiv, setEasterEggAktiv] = useState(false);
    const [standortID, setStandortID] = useState(startID);

    return ( // Beginnt mit dem Aufbau der sichtbaren Seite.
        <main className="main explorer-layout">{/* Ordnet Karte und Diagramm untereinander an. */}
            <h2>Daten Explorer</h2>{/* Nennt die aktive Ansicht. */}

            <section className="explorer-panel" aria-labelledby="explorer-karte-titel">{/* Gruppiert die Karte mit ihrem Titel. */}
                <h3 id="explorer-karte-titel">Messgebiete in der Stadtzürich</h3>{/* Beschreibt den Kartenausschnitt. */}
                <div className="explorer-karte-kalender">{/* Ordnet Karte und Kalender nebeneinander an. */}
                    <ExplorerKarte                           
                    // links vom = 	Name des Props, unter dem die Karte den Wert erhält
                    // rechts vom = 	Bestehende Variable aus dem Explorer 
                    datum={datum}                            // Variabeln die Explorer Karte entgegennehmen möchte//
                    sortierteMessdaten={sortierteMessdaten} 
                    setStandortID={setStandortID} />{/*// Variabeln die Explorer Karte entgegennehmen möchte*/}
                    <ExplorerKalender
                    datum={datum}
                    startDatum={startDatum}
                    aeltestesDatum={aeltestesDatum}
                    setDatum={setDatum}                      // Variabeln die Explorer Kalender entgegennehmen möchte//
                    sortierteMessdaten={sortierteMessdaten}  // Variabeln die Explorer Kalender entgegennehmen möchte//
                    easterEggAktiv={easterEggAktiv}          // Variabeln die Explorer Kalender entgegennehmen möchte//
                    setEasterEggAktiv={setEasterEggAktiv}    // Variabeln die Explorer Kalender entgegennehmen möchte//
                    />{/*// Variabeln die Explorer Kalender entgegennehmen möchte*/}
                </div>{/* Schliesst die gemeinsame Zeile von Karte und Kalender. */}
                <div className="explorer-kartenfuss">{/* Stellt Legende und Datenquelle neben die Karte. */}
                    <ExplorerLegende 
                    messgebietStil={messgebietStil} />
                </div>{/* Schliesst den Kartenfuss. */}
            </section>{/* Beendet den Kartenabschnitt. */}

            <section className="explorer-panel" aria-labelledby="explorer-histogramm-titel">{/* Gruppiert Histogramm und Altersanteile. */}
                <div className="explorer-diagrammkopf">{/* Platziert Titel und Hinweis auf Beispielwerte nebeneinander. */}
                    <h3 id="explorer-histogramm-titel">Personenverteilung am Standort</h3>{/* Benennt die Auswertung unter der Karte. */}
                    <span>Beispielwerte</span>{/* Kennzeichnet die frei gewählten Histogrammdaten. */}
                </div>{/* Schliesst den Kopf des Diagramms. */}
                <ExplorerHistogramm 
                datum={datum}
                sortierteMessdaten={sortierteMessdaten}
                standortID={standortID}
                />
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
