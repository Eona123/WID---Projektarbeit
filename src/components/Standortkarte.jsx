import { MapContainer, TileLayer, GeoJSON, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { STANDORT_ORDER, ZONE_KEY, effektFarbe, prozent } from "../fokus/konstanten.js";

// ---------------- Standortkarte (React-Leaflet) ---------------- //

// "Bahnhofstrasse (Nord)" -> "Nord"
const kurzname = (name) => name.match(/\((.*)\)/)?.[1] ?? name;

// Mittelpunkt eines Polygons als [lat, lng]
function mittelpunkt(feature) {
  const ring = feature.geometry.coordinates[0];
  const mittel = (i) => ring.reduce((s, p) => s + p[i], 0) / ring.length;
  return [mittel(1), mittel(0)];
}

export function Standortkarte({ geo, werte, standort, zone, onSelect }) {
    // Lintheschergasse hat keine Zonen und ist nicht Teil der Fokusfrage
    const features = geo.features.filter((f) => STANDORT_ORDER.includes(kurzname(f.properties.name)));
    const zoneKey = zone ? ZONE_KEY[zone] : "alle";
    const effekt = (L) => werte.v2_standort_zone.find((r) => r.L === L && r.zone === zoneKey);

    return (
        <div className="standortkarte">
            <MapContainer center={[47.3722, 8.5390]} zoom={15} scrollWheelZoom={false}
                          style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <GeoJSON data={{ type: "FeatureCollection", features }}
                         style={{ color: "#555555", weight: 1, fillOpacity: 0.08 }} />
                {features.map((f) => {
                    const L = kurzname(f.properties.name);
                    const e = effekt(L);
                    const gewaehlt = standort === L;
                    return (
                        <CircleMarker
                            key={L}
                            center={mittelpunkt(f)}
                            radius={gewaehlt ? 17 : 14}
                            pathOptions={{
                                fillColor: effektFarbe(e.effekt),
                                fillOpacity: standort === "alle" || gewaehlt ? 0.95 : 0.4,
                                color: gewaehlt ? "#000000" : "#ffffff",
                                weight: gewaehlt ? 3 : 2,
                            }}
                            eventHandlers={{ click: () => onSelect(L) }}
                        >
                            <Tooltip direction="right" offset={[12, 0]}>
                                <strong>{f.properties.name}</strong><br />
                                {zone ?? "alle Zonen"}: {prozent(e.effekt)} bei Regen<br />
                                {e.n.toLocaleString("de-CH")} Regenstunden
                            </Tooltip>
                        </CircleMarker>
                    );
                })}
            </MapContainer>
        </div>
    );
}
