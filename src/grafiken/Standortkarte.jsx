import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { STANDORTE } from "./diagramme.js";

// ---------------- Standortkarte (React-Leaflet) ---------------- //

// Farbe nach Regeneffekt: je stärker der Rückgang, desto dunkler das Rot (grau = keine Werte)
/**
 * Ordnet einem Regeneffekt eine Kartenfarbe zu; fehlende Werte werden grau.
 * @param {number|null|undefined} effekt Veränderung in Prozent.
 * @returns {string} CSS-Farbwert.
 */
function farbe(effekt) {
    if (effekt == null) return "#cfcfc8";
    if (effekt <= -15) return "#a50f15";
    if (effekt <= -5) return "#ef3b2c";
    if (effekt < 0) return "#fc9272";
    return "#fee0d2";
}

// Ein Kreis pro Standort; Füllung = Regeneffekt, Klick wählt den Standort, Popup zeigt den Wert
// effekte = Antwort von /api/focus/effect?by=standort
/**
 * Zeigt Regeneffekte als anklickbare Standortmarker.
 * @param {object} props Effektwerte, gewählter Standort und Auswahlfunktion.
 */
export function Standortkarte({ effekte, standort, onSelect }) {
    const effekt = (name) => effekte.find((r) => r.L === name && r.zone === "alle")?.effekt;
    const text = (name) => (effekt(name) == null ? "keine Vergleichswerte" : `${effekt(name)} % bei Regen`);

    return (
        <MapContainer center={[47.372, 8.539]} zoom={15} className="standortkarte">
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {STANDORTE.map((s) => (
                <CircleMarker
                    key={s.name}
                    center={[s.lat, s.lng]}
                    radius={12}
                    pathOptions={{
                        color: s.name === standort ? "black" : "white", // Rand: gewählter Standort
                        weight: 3,
                        fillColor: farbe(effekt(s.name)),               // Füllung: Regeneffekt
                        fillOpacity: 0.9,
                    }}
                    eventHandlers={{ click: () => onSelect(s.name) }}
                >
                    <Popup>Bahnhofstrasse {s.name}: {text(s.name)}</Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    );
}
