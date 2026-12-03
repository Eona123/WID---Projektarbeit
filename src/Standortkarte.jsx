import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { STANDORTE } from "./diagramme.js";

// ---------------- Standortkarte (React-Leaflet) ---------------- //

// Ein Kreis pro Standort; Klick wählt den Standort, Popup zeigt den Regeneffekt
export function Standortkarte({ werte, standort, onSelect }) {
    const effekt = (name) => werte.v2_standort_zone.find((r) => r.L === name && r.zone === "alle").effekt;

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
                    pathOptions={{ color: s.name === standort ? "#2a6fd6" : "#8f8f86" }}
                    eventHandlers={{ click: () => onSelect(s.name) }}
                >
                    <Popup>Bahnhofstrasse {s.name}: {effekt(s.name)} % bei Regen</Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    );
}
