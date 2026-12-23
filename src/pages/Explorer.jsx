//import { geoJSON } from "leaflet"; // Bestimmt den Kartenausschnitt aus den Umrissen der Messgebiete.
//import { GeoJSON, MapContainer, ScaleControl, TileLayer, ZoomControl } from "react-leaflet"; // Liefert die React-Komponenten für Karte, Flächen und Kartenbedienung.
import "leaflet/dist/leaflet.css"; // Lädt die Styles der Karte und der Leaflet-Bedienelemente.
//import messflaechen from "../assets/hystreet_locations.json"; // Importiert die vier Messgebiete direkt aus der lokalen Datei.
import "./Explorer.css"; // Lädt die Styles für diese Seite.
import messdaten from "../../backend/data/Teildatensatz.json";
import dayjs from "dayjs";
import { useState } from "react";
import { ExplorerKarte } from "../grafiken/ExplorerKarte.jsx"; // Importiert die Karte mit den Messgebieten.
import { messgebietStil } from "../utils/kartenStil.js";
import { ExplorerLegende } from "../grafiken/ExplorerKarte.jsx"; // Importiert die Legende für die Messgebiete.
import { ExplorerKalender } from "../components/ExplorerKalender.jsx"; // Importiert den Kalender für die Auswahl des Datums.
import { ExplorerHistogramm } from "../grafiken/ExplorerHistogramm.jsx"; // Importiert das Histogramm für die Darstellung der Messwerte.
import { useApi } from "../api.js";
import { useEffect, useState } from "react";




// ---------------- Explorer-Seite ---------------- //
export function Explorer() { // Stellt die Explorer-Seite für die Navigation der App bereit.
    const [datum, setDatum] = useState(startDatum);
    const [easterEggAktiv, setEasterEggAktiv] = useState(false);
    const [standortID, setStandortID] = useState(startID);


    // ------ Backend Consts definieren (Datenabholen)----- //
    const tagesdaten = useApi("/explorer/tagesdaten", {
        location_id: standortID,
        datum: datum.format("YYYY-MM-DD"),
    });

    const tagessummen = useApi("/explorer/tagessummen", {
        datum: datum.format("YYYY-MM-DD"),
        });

    const kalenderspanne = useApi("/explorer/kalenderspanne");

// ------------------ Datenaufbereitung ----------------- //
// Die Liste ist vom ältesten zum neuesten Tag sortiert.
const tage = kalenderspanne.daten;

// Bis die Antwort geladen ist, verwenden wir vorübergehend
// die bisherigen Daten aus dem Teildatensatz.
const startDatumKalender = tage?.length
    ? dayjs(tage.at(-1))
    : startDatum;

const aeltestesDatumKalender = tage?.length
    ? dayjs(tage[0])
    : aeltestesDatum;


    // ---------------------- HTML-Teil --------------------- //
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
                    setStandortID={setStandortID}
                    tagessummen={tagessummen.daten}
                    fehler={tagessummen.fehler} />{/*// Variabeln die Explorer Karte entgegennehmen möchte*/}
                    <ExplorerKalender
                    datum={datum}
                    startDatumKalender={startDatumKalender}
                    aeltestesDatumKalender={aeltestesDatumKalender}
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
                <ExplorerHistogramm 
                datum={datum}
                sortierteMessdaten={sortierteMessdaten}
                standortID={standortID}
                tagesdaten={tagesdaten.daten}
                fehler={tagesdaten.fehler}
                kalenderspanne={kalenderspanne.daten}
                
                />
            </section>{/* Beendet den Diagrammabschnitt. */}
        </main> // Schliesst den sichtbaren Inhalt der Explorer-Seite.
    ); // Gibt den gesamten Aufbau als JSX zurück.
} // Beendet die Komponente.
