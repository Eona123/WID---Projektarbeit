import { geoJSON } from "leaflet"; // Bestimmt den Kartenausschnitt aus den Umrissen der Messgebiete.
import { GeoJSON, MapContainer, ScaleControl, TileLayer, ZoomControl } from "react-leaflet"; // Liefert die React-Komponenten für Karte, Flächen und Kartenbedienung.
import messflaechen from "../assets/hystreet_locations.json"; // Importiert die vier Messgebiete direkt aus der lokalen Datei.
import dayjs from "dayjs";
import { messgebietStil } from "../utils/kartenStil.js";


// Kartenausschnitt
const ausschnitt = geoJSON(messflaechen).getBounds(); // Berechnet die kleinste Kartenbegrenzung, die alle vier Messgebiete umfasst.

// Infoabfrage fuer die Explorer Map // 
function zeigeInfo(feature, layer, datum, sortierteMessdaten, setStandortID, anzahlPassanten) {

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

    layer.on("click", () => {
        setStandortID(feature.properties.hystreet_location_id);
        console.log("StandortID gesetzt auf:", feature.properties.hystreet_location_id);   
    });
    });
}


export function ExplorerKarte({ datum, sortierteMessdaten, setStandortID }) {
    return (
        <div className="explorer-kartenrahmen">{/* Begrenzt die Karte und positioniert den Nordpfeil. */}
                
                    <MapContainer className="explorer-karte" center={ausschnitt.getCenter()} zoom={15} zoomControl={false}>{/* Zeigt alle Messgebiete und überlässt die Position des Zooms dem ZoomControl. */}
                        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='Hinergrund: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />{/* Lädt die Hintergrundkarte im Browser und nennt ihre Quelle. */}
                        <GeoJSON
                            key={datum.format("YYYY-MM-DD")}
                            data={messflaechen}
                            style={messgebietStil}
                            onEachFeature={(feature, layer) =>
                                zeigeInfo(feature, layer, datum, sortierteMessdaten, setStandortID)
                            }
                        />{/* Zeichnet die vier Umrisse aus dem GeoJSON. */}
                        <ZoomControl position="bottomleft" />{/* Platziert die Plus- und Minustasten unten rechts. */}                       
                        <ScaleControl position="bottomleft" imperial={false} />{/* Zeigt unten rechts den metrischen Massstab. */}
                    </MapContainer>{/* Schliesst die Leaflet-Karte. */}
                    <img className="explorer-nord" src="src/assets/nordpfeil 1.svg" alt="Nordpfeil"/>{/* Kennzeichnet die Nordrichtung der Karte. */}
        </div>
    );
}


export function ExplorerLegende({ messgebietStil }) {
    return (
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
    );
}