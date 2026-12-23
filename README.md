# Regen, Zonen, Tagestypen

Webanwendung zur Analyse der Fussgängerfrequenz an vier Messstandorten in der Stadt Zürich. Das Projekt entstand im Rahmen des Moduls WID an der FHNW.

## Was zeigt die Anwendung?

- **Fokusfrage:** Wie hängt das Wetter mit der Fussgängerfrequenz in den verschiedenen Zonen zusammen, und welche Rolle spielt der Tagestyp? Kennzahlen, Standortkarte und Diagramme vergleichen unter anderem Sonne und Regen.
- **Explorer:** Eine Karte zeigt die Tagessummen der Standorte. Über den Kalender wird ein Tag und durch einen Klick auf ein Messgebiet ein Standort gewählt. Das Histogramm zeigt die Stundenwerte; darunter stehen die Tagestotale der Erwachsenen und Kinder.

Die Daten werden im Backend aufbereitet und über eine FastAPI-Schnittstelle an das React-Frontend geschickt.

## Voraussetzungen

- Git
- Node.js ab **22.12** und npm
- Python 3 mit `venv` und `pip`
- Die Datendateien `backend/data/Gesamtdatensatz.csv` und `backend/data/schulferien.csv`. Sie sind im Repository enthalten und werden beim Backendstart benötigt.

## Projekt herunterladen

Falls das Repository noch nicht lokal vorhanden ist:

```bash
git clone https://github.com/Eona123/WID---Projektarbeit.git
cd WID---Projektarbeit
```

## Installation und Start unter Windows

Für Backend und Frontend je ein eigenes Terminal öffnen. Die Befehle gehen davon aus, dass beide Terminals im Projektordner starten.

### 1. Backend einrichten und starten

Im ersten Terminal:

```bat
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app
```

Die Installation und das Erstellen der virtuellen Umgebung sind nur beim ersten Einrichten nötig. Bei späteren Starts genügt im Ordner `backend` der letzte Befehl.

Das Backend ist unter [http://127.0.0.1:8000](http://127.0.0.1:8000) erreichbar. Die interaktive API-Dokumentation befindet sich unter [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs). Beim Start werden die CSV-Daten eingelesen und aufbereitet; dies kann etwas dauern. Nach Änderungen an Python-Dateien das Backend neu starten.

### 2. Frontend einrichten und starten

Im zweiten Terminal im Projektordner:

```bat
npm install
npm run dev
```

Die Installation ist beim ersten Einrichten und nach Änderungen an den Abhängigkeiten nötig. Bei späteren Starts genügt `npm run dev`.

Die Anwendung unter [http://localhost:5173](http://localhost:5173) öffnen. Das Backend erlaubt aktuell Anfragen von genau dieser Adresse. Falls Vite einen anderen Port verwendet, Port 5173 freigeben und den Entwicklungsserver neu starten. Die Karte benötigt eine Internetverbindung für die OpenStreetMap-Hintergrundkarte.

Beide Server laufen lassen, solange die Anwendung verwendet wird. Mit `Ctrl+C` im jeweiligen Terminal werden sie beendet.

## Automatische Tests

Die Backendtests verwenden kleine Beispieldaten. Ein laufender Server und die grossen CSV-Daten sind für diese Tests nicht erforderlich.

Einmalig die Testabhängigkeiten installieren, im Ordner `backend`:

```bat
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
```

Danach die Tests starten:

```bat
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Am Schluss bedeutet `OK`, dass alle Tests bestanden wurden. Geprüft werden ausgewählte Explorer- und Fokus-Endpunkte sowie die Umrechnung in Zürcher Zeit und die Zonenzuordnung. Die Tests prüfen weder die vollständige Original-CSV noch die Bedienung der Oberfläche im Browser.

Weitere Prüfungen im Projektordner:

```bash
npm run build
npm run lint
```

`build` erstellt die Frontend-Anwendung, `lint` prüft den JavaScript-Code auf konfigurierte Regeln.

## Daten und Aufbereitung

- `backend/data/Gesamtdatensatz.csv` enthält die verwendeten Passanten- und Wetterdaten.
- `backend/data/schulferien.csv` wird für die Einteilung der Tagestypen verwendet.
- `src/assets/hystreet_locations.json` enthält die Messgebiete für die Explorer-Karte.
- `backend/app/data_loader.py` lädt die CSV beim Start, rechnet die Zeitstempel von UTC nach `Europe/Zurich` um und ergänzt unter anderem Wetterklassen, Tagestypen und Zonen.
- Die aktuelle Aufbereitung entfernt Messzeilen mit `pedestrians_count <= 0` oder fehlendem `collection_type`. Fehlende Messungen und herausgefilterte Nullwerte erscheinen deshalb nicht als Stundenmessungen im Explorer.
- Für die Fokusfrage werden zusätzlich geeignete Messungen markiert; unter anderem werden dokumentierte Messlücken und auffällige Tage berücksichtigt.

## Datenquellen und Nutzungsbedingungen

- **Passantenfrequenzen, Wetter und Messgebiete:** [Stadt Zürich, Open Data: Passantenfrequenzen an der Bahnhofstrasse – Stundenwerte](https://data.stadt-zuerich.ch/dataset/hystreet_fussgaengerfrequenzen). Datenowner: Stadtentwicklung, Präsidialdepartement; Datenlieferant: hystreet.com GmbH. Der Katalog nennt als Lizenz [Creative Commons Attribution (CC BY)](https://opendefinition.org/licenses/cc-by/); eine konkrete Lizenzversion wird im Katalogeintrag nicht genannt. Die Quelle umfasst auch `hystreet_locations.json`. Die im Projekt verwendete `Gesamtdatensatz.csv` wurde als Projektdatenbestand bereitgestellt und enthält einen historischen Ausschnitt; der genaue Exportstand ist nicht dokumentiert.
- **Schulferien:** [Stadt Zürich, Open Data: Ferien und schulfreie Tage der Volksschule](https://data.stadt-zuerich.ch/dataset/ssd_schulferien). Datenowner und Datenlieferant: Schulamt, Schul- und Sportdepartement. Der Katalog nennt [Creative Commons CC0](https://creativecommons.org/publicdomain/zero/1.0/). Die lokale `schulferien.csv` entspricht dem Aufbau dieser Quelle; der genaue Stand der lokalen Datei ist nicht dokumentiert.
- **Kartenhintergrund:** © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright); die OpenStreetMap-Daten stehen unter der Open Database License (ODbL).

Die Quelldaten werden im Backend für die Anwendung gefiltert und aufbereitet. Angaben zu den Originalquellen und deren Nutzungsbedingungen stehen in den verlinkten Katalogeinträgen.

## API-Endpunkte

Alle Endpunkte beginnen mit `http://127.0.0.1:8000/api`:

| Endpunkt | Zweck |
| --- | --- |
| `/focus/effect` | Prozentuale Veränderung gegenüber Sonne, nach Zone und Tagestyp oder Standort. |
| `/focus/zone-profile` | Mittlerer Tagesgang pro Zone für Sonne und Regen. |
| `/explorer/kalenderspanne` | Sortierte Tage mit aufbereiteten Messdaten. |
| `/explorer/tagessummen?datum=2021-09-29` | Tagessummen aller Standorte für das Datum. |
| `/explorer/tagesdaten?location_id=329&datum=2021-09-29` | Stundenmessungen eines Standorts für das Datum. |

Weitere Parameter und Beispiele sind in der [API-Dokumentation](http://127.0.0.1:8000/docs) sichtbar, solange das Backend läuft.

## Wichtige Dateien

| Pfad | Inhalt |
| --- | --- |
| `src/pages/Fokusfrage.jsx` | Ansicht und Auswahlmöglichkeiten für die Fokusfrage. |
| `src/pages/Explorer.jsx` | Datenabfragen und Zustand für den Explorer. |
| `src/components/ExplorerKalender.jsx` | Kalender und Markierung der Messtage. |
| `src/grafiken/ExplorerKarte.jsx` | Karte, Messgebiete und Tagessummen. |
| `src/grafiken/ExplorerHistogramm.jsx` | Darstellung der Stundenwerte und Tagestotale. |
| `src/api.js` | Gemeinsame Verbindung zwischen Frontend und Backend. |
| `backend/app/main.py` | FastAPI-Anwendung und Endpunkte. |
| `backend/app/data_loader.py` | Laden und Aufbereiten der Daten. |
| `backend/tests/` | Automatische Backendtests. |

## Verwendete Technologien

React, Vite und MUI für die Oberfläche; React-Leaflet und [OpenStreetMap](https://www.openstreetmap.org/copyright) für die Karten; Vega-Lite für Diagramme; FastAPI und Pandas für das Backend.
