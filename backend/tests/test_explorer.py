"""Prüft die Explorer-Endpunkte mit wenigen, nachvollziehbaren Messungen."""
import unittest
from unittest.mock import patch

import pandas as pd
from fastapi.testclient import TestClient

# Beim Import keine grosse CSV laden: Jede Prüfung setzt ihre eigenen Testdaten.
with patch("app.data_loader.lade_daten", return_value=pd.DataFrame()):
    from app import main


class ExplorerEndpunkteTest(unittest.TestCase):
    def setUp(self):
        self.daten = pd.DataFrame([
            {"location_id": 329, "standort": "Mitte", "datum": "2021-09-29", "stunde": 0, "total": 151, "erwachsene": 147, "kinder": 4, "wetter": "Sonne"},
            {"location_id": 329, "standort": "Mitte", "datum": "2021-09-29", "stunde": 1, "total": 19, "erwachsene": 18, "kinder": 1, "wetter": "Regen"},
            {"location_id": 331, "standort": "Nord", "datum": "2021-09-29", "stunde": 0, "total": 118, "erwachsene": 116, "kinder": 2, "wetter": "Sonne"},
            {"location_id": 329, "standort": "Mitte", "datum": "2021-09-30", "stunde": 0, "total": 7, "erwachsene": 6, "kinder": 1, "wetter": "bedeckt"},
        ])
        self.patcher = patch.object(main, "df", self.daten)
        self.patcher.start()
        self.addCleanup(self.patcher.stop)
        self.client = TestClient(main.app)

    def test_tagesdaten_filtern_standort_und_datum(self):
        antwort = self.client.get("/api/explorer/tagesdaten", params={"location_id": 329, "datum": "2021-09-29"})
        self.assertEqual(antwort.status_code, 200)
        self.assertEqual(antwort.json(), [
            {"stunde": 0, "total": 151, "erwachsene": 147, "kinder": 4, "wetter": "Sonne"},
            {"stunde": 1, "total": 19, "erwachsene": 18, "kinder": 1, "wetter": "Regen"},
        ])

    def test_tagesdaten_ohne_treffer_und_ungueltiges_datum(self):
        leer = self.client.get("/api/explorer/tagesdaten", params={"location_id": 999, "datum": "2021-09-29"})
        ungueltig = self.client.get("/api/explorer/tagesdaten", params={"location_id": 329, "datum": "kein-datum"})
        self.assertEqual(leer.json(), [])
        self.assertEqual(ungueltig.status_code, 422)

    def test_tagessummen_fassen_stunden_pro_standort_zusammen(self):
        antwort = self.client.get("/api/explorer/tagessummen", params={"datum": "2021-09-29"})
        self.assertEqual(antwort.status_code, 200)
        self.assertEqual(antwort.json(), [
            {"location_id": 329, "standort": "Mitte", "total": 170},
            {"location_id": 331, "standort": "Nord", "total": 118},
        ])

    def test_kalenderspanne_enthaelt_sortierte_eindeutige_tage(self):
        antwort = self.client.get("/api/explorer/kalenderspanne")
        self.assertEqual(antwort.status_code, 200)
        self.assertEqual(antwort.json(), ["2021-09-29", "2021-09-30"])


if __name__ == "__main__":
    unittest.main()
