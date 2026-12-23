import { geoJSON } from "leaflet"; // Bestimmt den Kartenausschnitt aus den Umrissen der Messgebiete.
import { GeoJSON, MapContainer, ScaleControl, TileLayer, ZoomControl } from "react-leaflet"; // Liefert die React-Komponenten für Karte, Flächen und Kartenbedienung.
import messflaechen from "../assets/hystreet_locations.json"; // Importiert die vier Messgebiete direkt aus der lokalen Datei.
import { messgebietStil } from "../utils/kartenStil.js";


// Kartenausschnitt
const ausschnitt = geoJSON(messflaechen).getBounds(); // Berechnet die kleinste Kartenbegrenzung, die alle vier Messgebiete umfasst.

// Infoabfrage fuer die Explorer Map // 
/**
 * Verknüpft eine Messfläche mit Standortauswahl und Tagessummen-Tooltip.
 * @param {object} feature GeoJSON-Messfläche mit Standort-ID.
 * @param {object} layer Leaflet-Ebene der Messfläche.
 * @param {Array|null} tagessummen Backend-Daten oder null während des Ladens.
 * @param {Function} setStandortID Übernimmt die angeklickte Standort-ID.
 * @param {string|undefined} fehler Fehlermeldung der Anfrage, falls vorhanden.
 */
function zeigeInfo(feature, layer, tagessummen, setStandortID, fehler) {
    // Die ID aus der GeoJSON-Fläche verbindet diese mit dem Backend-Standort.
    const locationID = feature.properties.hystreet_location_id;

    // Gewählten Standort im Explorer speichern
    layer.on("click", () => {
        setStandortID(locationID);
    });

    // Beim Darüberfahren die passende Tagessumme anzeigen
    layer.on("mouseover", () => {
        if (fehler) {
            layer.bindTooltip("Tagessummen konnten nicht geladen werden.");
            layer.openTooltip();
            return;
        }

        if (tagessummen == null) {
            layer.bindTooltip("Lade Daten …");
            layer.openTooltip();
            return;
        }

        // In der Backend-Liste den Eintrag für diese Messfläche suchen
        const standort = tagessummen.find(
            (eintrag) => eintrag.location_id === locationID
        );

        if (!standort) {
            layer.bindTooltip("Keine Messdaten für diesen Tag vorhanden.");
            layer.openTooltip();
            return;
        }

        // Tooltip mit den Angaben zum Standort
        layer.bindTooltip(`
            Name: <b>${standort.standort}</b><br>
            Anzahl Passanten: <b>${standort.total}</b>
        `);
        layer.openTooltip();
    });
}

/**
 * Zeigt die Messgebiete; ein Klick wählt einen Standort für das Histogramm.
 * @param {object} props Datum, Standort-Setter, Tagessummen und Anfragefehler.
 */
export function ExplorerKarte({ datum, setStandortID, tagessummen, fehler }) {
    
    // Ein neuer Status ändert den GeoJSON-Key und bindet die aktuellen Tooltip-Daten neu.
    const datenstatus = fehler
    ? "fehler"
    : tagessummen == null
      ? "laden"
      : "bereit";

    return (
        <div className="explorer-kartenrahmen">{/* Begrenzt die Karte und positioniert den Nordpfeil. */}
                
                    <MapContainer className="explorer-karte" center={ausschnitt.getCenter()} zoom={15} zoomControl={false}>{/* Zeigt alle Messgebiete und überlässt die Position des Zooms dem ZoomControl. */}
                        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='Hinergrund: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />{/* Lädt die Hintergrundkarte im Browser und nennt ihre Quelle. */}
                        <GeoJSON
                            key={`${datum.format("YYYY-MM-DD")}-${datenstatus}`}
                            data={messflaechen}
                            style={messgebietStil}
                            onEachFeature={(feature, layer) =>
                                zeigeInfo(feature, layer, tagessummen, setStandortID, fehler)
                            }
                        />{/* Zeichnet die vier Umrisse aus dem GeoJSON. */}
                        <ZoomControl position="bottomleft" />{/* Platziert die Plus- und Minustasten unten links. */}                       
                        <ScaleControl position="bottomleft" imperial={false} />{/* Zeigt unten links den metrischen Massstab. */}
                    </MapContainer>{/* Schliesst die Leaflet-Karte. */}
                    <img className="explorer-nord" src="src/assets/nordpfeil 1.svg" alt="Nordpfeil"/>{/* Kennzeichnet die Nordrichtung der Karte. */}
        </div>
    );
}


/**
 * Zeigt das Legendensymbol mit denselben Farben wie die Messflächen.
 * @param {object} props Enthält den Stil der Messgebiete.
 */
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