"""Prüft die Fokus-Endpunkte mit kleinen, von Hand berechenbaren Daten."""
import unittest
from unittest.mock import patch

import pandas as pd
from fastapi.testclient import TestClient

with patch("app.data_loader.lade_daten", return_value=pd.DataFrame()):
    from app import main


class FokusEndpunkteTest(unittest.TestCase):
    def setUp(self):
        daten = pd.DataFrame([
            {"fokus": True, "stunde": 10, "wetter": "Sonne", "L": "Mitte", "tag": "Samstag", "monat": 7, "west": 100, "mitte": 80, "ost": 60, "alle": 240},
            {"fokus": True, "stunde": 10, "wetter": "Regen", "L": "Mitte", "tag": "Samstag", "monat": 7, "west": 50, "mitte": 40, "ost": 30, "alle": 120},
            # Nicht für die Fokusfrage freigegebene Messungen dürfen das Resultat nicht verändern.
            {"fokus": False, "stunde": 10, "wetter": "Regen", "L": "Mitte", "tag": "Samstag", "monat": 7, "west": 999, "mitte": 999, "ost": 999, "alle": 2997},
        ])
        self.patcher = patch.object(main, "df", daten)
        self.patcher.start()
        self.addCleanup(self.patcher.stop)
        self.client = TestClient(main.app)

    def test_regeneffekt_aus_50_und_100_passanten(self):
        antwort = self.client.get("/api/focus/effect", params={"compare": "Regen", "location": "Mitte", "by": "tagestyp"})
        self.assertEqual(antwort.status_code, 200)
        west = next(zeile for zeile in antwort.json() if zeile["zone"] == "west")
        self.assertEqual(west, {"tag": "Samstag", "zone": "west", "effekt": -50.0, "n": 1})

    def test_zonenprofil_liefert_stundenmittel_und_anzahl(self):
        antwort = self.client.get("/api/focus/zone-profile", params={"daytype": "Samstag"})
        self.assertEqual(antwort.status_code, 200)
        west = next(zeile for zeile in antwort.json() if zeile["zone"] == "west")
        self.assertEqual(west, {"h": 10, "zone": "west", "sonne": 100.0, "regen": 50.0, "n": 1})

    def test_ungueltiger_tagestyp_wird_abgelehnt(self):
        antwort = self.client.get("/api/focus/zone-profile", params={"daytype": "Montag"})
        self.assertEqual(antwort.status_code, 422)


if __name__ == "__main__":
    unittest.main()
