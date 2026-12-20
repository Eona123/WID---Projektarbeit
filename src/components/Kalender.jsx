const wochentage = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]; // Legt die Reihenfolge der Wochentage fest.
const tage = Array.from({ length: 31 }, (_, index) => index + 1); // Erstellt die Tageszahlen für den Beispielmonat Juli 2025.

export function Kalender() { // Stellt das Kalenderlayout für den Explorer bereit.
    return ( // Beginnt den sichtbaren Aufbau des Kalenders.
        <section className="explorer-kalender" aria-labelledby="kalender-titel">{/* Gruppiert den Kalender mit seinem Titel. */}
            <div className="explorer-kalender-kopf">{/* Ordnet die Monatsschalter und den Titel an. */}
                <button type="button" aria-label="Vorheriger Monat">‹</button>{/* Platz für die spätere Monatsnavigation. */}
                <h3 id="kalender-titel">Juli 2025</h3>{/* Zeigt einen Beispielmonat aus dem Messzeitraum. */}
                <button type="button" aria-label="Nächster Monat">›</button>{/* Platz für die spätere Monatsnavigation. */}
            </div>{/* Schliesst den Kopf des Kalenders. */}
            <div className="explorer-kalender-raster">{/* Legt Wochentage und Tageszahlen in sieben Spalten an. */}
                {wochentage.map((tag) => <span key={tag} className="explorer-wochentag">{tag}</span>)}{/* Beschriftet die Spalten von Montag bis Sonntag. */}
                <span aria-hidden="true" />{/* Lässt Montag leer, da der 1. Juli 2025 auf einen Dienstag fällt. */}
                {tage.map((tag) => <button type="button" key={tag} aria-label={`${tag}. Juli 2025`}>{tag}</button>)}{/* Erstellt für jeden Tag eine Schaltfläche. */}
            </div>{/* Beendet das Raster. */}
        </section> // Schliesst den Kalenderbereich.
    ); // Gibt das Kalenderlayout zurück.
} // Beendet die Kalenderkomponente.
