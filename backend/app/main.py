"""FastAPI-App für die Grafiken der Fokusfrage und den Explorer.

Start (im Ordner backend/):  .venv\\Scripts\\uvicorn app.main:app
Nach Änderungen an Python-Dateien neu starten (--reload funktioniert unter Windows nicht zuverlässig).
"""

from typing import Literal

import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from datetime import date

from .data_loader import lade_daten

# Beim Start einmal laden; der DataFrame bleibt im Arbeitsspeicher und verlässt das Backend nie
df = lade_daten()

app = FastAPI(title="Regen, Zonen, Tagestypen")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["GET"])

Tagestyp = Literal["Werktag Schulzeit", "Werktag Schulferien", "Samstag", "Sonntag/Feiertag"]


def antwort(tabelle):
    """Wandelt eine Pandas-Tabelle in eine JSON-Antwort um.

    Args:
        tabelle: DataFrame mit den zurückzugebenden Zeilen.

    Returns:
        HTTP-Antwort mit einer JSON-Liste; fehlende Werte werden zu null.
    """
    return Response(tabelle.to_json(orient="records", force_ascii=False), media_type="application/json")


@app.get("/api/focus/effect")
def effekt(compare: Literal["Regen", "bedeckt"] = "Regen",
           location: Literal["alle", "Nord", "Mitte", "Süd"] = "alle",
           by: Literal["tagestyp", "standort"] = "tagestyp"):
    """Berechnet die Veränderung gegenüber Sonne pro Zone und Gruppe.

    Args:
        compare: Vergleichswetter Regen oder bedeckt.
        location: Standort Nord, Mitte, Süd oder alle.
        by: Gruppierung nach Tagestyp oder Standort.

    Returns:
        JSON-Liste mit Zone, Gruppe, Effekt in Prozent und Anzahl Vergleichsstunden.
    """
    d = df[df.fokus & df.stunde.between(10, 19) & df.wetter.isin(["Sonne", compare])]
    if location != "alle":
        d = d[d.L == location]
    spalte = {"tagestyp": "tag", "standort": "L"}[by]

    # Vergleich nur innerhalb gleicher Standort x Tagestyp x Stunde x Monat, gewichtet mit n Stunden
    gruppe = ["L", "tag", "stunde", "monat"]
    n = d[d.wetter == compare].groupby(gruppe).size()
    ergebnis = []
    for zone in ["west", "mitte", "ost", "alle"]:
        mittel = d.pivot_table(index=gruppe, columns="wetter", values=zone, aggfunc="mean")
        g = pd.DataFrame({"verhaeltnis": mittel[compare] / mittel["Sonne"], "n": n}).dropna().reset_index()
        g["gewichtet"] = g.verhaeltnis * g.n
        s = g.groupby(spalte)[["gewichtet", "n"]].sum().reset_index()
        s["effekt"] = ((s.gewichtet / s.n - 1) * 100).round(1)
        s["n"] = s.n.astype(int)
        s["zone"] = zone
        ergebnis.append(s[[spalte, "zone", "effekt", "n"]])
    return antwort(pd.concat(ergebnis))


@app.get("/api/focus/zone-profile")
def zonen_tagesgang(daytype: Tagestyp = "Samstag"):
    """Berechnet den mittleren Tagesgang pro Zone für Sonne und Regen.

    Args:
        daytype: Gewählter Tagestyp.

    Returns:
        JSON-Liste mit Stunde, Zone, mittleren Passantenzahlen und Anzahl Regenstunden.
    """
    d = df[df.fokus & (df.tag == daytype) & df.stunde.between(7, 21) & df.wetter.isin(["Sonne", "Regen"])]
    lang = d.melt(id_vars=["stunde", "wetter"], value_vars=["west", "mitte", "ost"], var_name="zone")
    t = lang.pivot_table(index=["stunde", "zone"], columns="wetter", values="value", aggfunc="mean").round()
    t["n"] = lang[lang.wetter == "Regen"].groupby(["stunde", "zone"]).size()
    return antwort(t.reset_index().rename(columns={"stunde": "h", "Sonne": "sonne", "Regen": "regen"}))


@app.get("/api/explorer/tagesdaten")
def tages_abfrage(location_id: int, datum: date):
    """Liefert die Stundenmessungen für einen Standort und einen Tag.

    Args:
        location_id: ID des gewählten Messstandorts.
        datum: Gewählter Tag in Zürcher Lokalzeit (JJJJ-MM-TT).

    Returns:
        JSON-Liste mit Stunde, total, erwachsene, kinder und wetter; ohne Treffer leer.
    """
    # Nach dem im Explorer gewählten Standort und Datum filtern.
    # FastAPI wandelt das Datum in ein date-Objekt um; die DataFrame-Spalte enthält Text.
    auswahl = df[
        ( df["location_id"] == location_id)
        & (df ["datum"] == str(datum))
        ]
    # Nur die benötigten Spalten an den Explorer zurückgeben
    ergebnis = auswahl[
            ["stunde", "total", "erwachsene", "kinder", "wetter"]
        ]

    return antwort(ergebnis)

@app.get("/api/explorer/tagessummen")
def tagessummen(datum: date):
    """Liefert die Passantensumme pro Standort für einen Tag.

    Args:
        datum: Gewählter Tag in Zürcher Lokalzeit (JJJJ-MM-TT).

    Returns:
        JSON-Liste mit Standort-ID, Standortname und Summe der Stundenwerte.
    """

    # Messungen für das ausgewählte Datum auswählen
    auswahl = df[df["datum"] == str(datum)]

    # Messungen nach Standort gruppieren und Passanten zusammenzählen
    ergebnis = auswahl.groupby(
        ["location_id", "standort"],
        as_index=False
    )["total"].sum(min_count=1)

    return antwort(ergebnis)

@app.get("/api/explorer/kalenderspanne")
def messtage():
    """Liefert die Tage mit vorhandenen, aufbereiteten Messdaten.

    Returns:
        Aufsteigend sortierte Liste eindeutiger Tage als Zeichenketten (JJJJ-MM-TT).
    """

    # Leere Werte entfernen und jeden vorhandenen Tag nur einmal zurückgeben.
    tage = df["datum"].dropna().unique().tolist()

    # Aufsteigend sortieren: Der Explorer verwendet den ersten und letzten Tag als Grenzen.
    return sorted(tage)
