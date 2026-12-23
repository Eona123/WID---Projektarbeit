"""Gesamtdatensatz einmal laden und aufbereiten: Lokalzeit, Tagestyp, Wetter, Zonen, Bereinigung."""

from pathlib import Path

import numpy as np
import pandas as pd
from dateutil.easter import easter

DATA = Path(__file__).parent.parent / "data"

# Wetterklassen; alles andere (fog, wind) wird zu "andere (Nebel, Wind)"
WETTER = {
    "clear-day": "Sonne", "clear-night": "Sonne", "partly-cloudy-day": "Sonne", "partly-cloudy-night": "Sonne",
    "cloudy": "bedeckt", "rain": "Regen", "snow": "Regen", "sleet": "Regen",
}

# Dokumentierte Messlücken bei Nord (Bauarbeiten)
LUECKEN_NORD = [("2022-09-14", "2022-12-23"), ("2023-03-03", "2023-09-21")]


def feiertage(jahr):
    """Berechnet die im Projekt berücksichtigten Zürcher Feiertage eines Jahres.

    Args:
        jahr: Kalenderjahr.

    Returns:
        Menge der Feiertage als Zeichenketten (JJJJ-MM-TT).
    """
    ostern = pd.Timestamp(easter(jahr))
    tage = [ostern + pd.Timedelta(days=d) for d in (-2, 1, 39, 50)]  # Karfreitag, Ostermontag, Auffahrt, Pfingstmontag
    tage += [pd.Timestamp(f"{jahr}-{t}") for t in ("01-01", "01-02", "05-01", "08-01", "12-25", "12-26")]
    return {t.strftime("%Y-%m-%d") for t in tage}


def schulfreie_tage():
    """Liest die schulfreien Tage der Volksschule Stadt Zürich aus der CSV.

    Returns:
        Menge der Tage als Zeichenketten; das jeweilige end_date ist ausgeschlossen.
    """
    f = pd.read_csv(DATA / "schulferien.csv")
    f = f[f.summary.str.startswith("Schulen Stadt Zürich")
          & ~f.summary.str.contains("Schultag|Schuljahresbeginn|Schulschluss")]
    return {tag for start, ende in zip(f.start_date, f.end_date)
            for tag in pd.date_range(start[:10], ende[:10], inclusive="left").strftime("%Y-%m-%d")}


def lade_daten():
    """Liest und bereitet die Daten für Explorer und Fokusfrage auf.

    Die Funktion entfernt Zeilen mit höchstens null Passanten oder fehlendem collection_type,
    rechnet Zeitstempel in Zürcher Zeit um und ergänzt Wetter, Tagestyp und Zonen.
    Für die Fokusfrage markiert sie zusätzlich geeignete Zeilen in der Spalte fokus.

    Returns:
        Pandas-DataFrame mit den aufbereiteten Stundenmessungen.
    """
    roh = pd.read_csv(DATA / "Gesamtdatensatz.csv")
    roh = roh[(roh.pedestrians_count > 0) & roh.collection_type.notna()]  # Ausfälle weg

    lokal = pd.to_datetime(roh.timestamp).dt.tz_convert("Europe/Zurich")  # timestamp ist UTC
    df = pd.DataFrame({
        "standort": roh.location_name,
        "location_id": roh.location_id,
        "L": roh.location_name.str.extract(r"Bahnhofstrasse \((.+)\)")[0],  # Nord/Mitte/Süd, sonst leer
        "datum": lokal.dt.strftime("%Y-%m-%d"),
        "stunde": lokal.dt.hour,
        "monat": lokal.dt.month,
        "wetter": roh.weather_condition.map(WETTER).fillna("andere (Nebel, Wind)"),
        "total": roh.pedestrians_count,
        "erwachsene": roh.adult_pedestrians_count,
        "kinder": roh.child_pedestrians_count,
    })

    # Tagestyp
    wochentag = lokal.dt.dayofweek  # 5 = Samstag, 6 = Sonntag
    frei = set().union(*(feiertage(j) for j in lokal.dt.year.unique()))
    df["tag"] = np.select(
        [(wochentag == 6) | df.datum.isin(frei), wochentag == 5, df.datum.isin(schulfreie_tage())],
        ["Sonntag/Feiertag", "Samstag", "Werktag Schulferien"], "Werktag Schulzeit")

    # Zonen: Zone 1 ist bei Nord und Süd das Westtrottoir, bei Mitte das Osttrottoir
    z1, z2, z3 = roh.zone_1_pedestrians_count, roh.zone_2_pedestrians_count, roh.zone_3_pedestrians_count
    mitte = df.L == "Mitte"
    df["west"] = z3.where(mitte, z1)
    df["mitte"] = z2
    df["ost"] = z1.where(mitte, z3)
    df["alle"] = df.west + df.mitte + df.ost  # leer bei Lintheschergasse (keine Zonen)

    # Bereinigung für die Fokusfrage (Zeilen bleiben für den Explorer erhalten)
    fokus = df.alle.notna()
    for von, bis in LUECKEN_NORD:
        fokus &= ~((df.L == "Nord") & df.datum.between(von, bis))

    # Ausreisser-Tage: Tagestotal > 1,8x oder < 0,3x Median von Standort x Tagestyp x Monat
    tage = df[fokus].groupby(["L", "datum", "tag", "monat"]).alle.sum().reset_index()
    median = tage.groupby(["L", "tag", "monat"]).alle.transform("median")
    ausreisser = tage[(tage.alle > 1.8 * median) | (tage.alle < 0.3 * median)]
    fokus &= ~(df.L + df.datum).isin(ausreisser.L + ausreisser.datum)

    df["fokus"] = fokus
    return df
