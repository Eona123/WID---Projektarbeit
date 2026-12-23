"""Prüft die Aufbereitung von UTC-Zeit und Messzonen mit Beispieldaten."""
import unittest
from unittest.mock import patch

import pandas as pd

from app.data_loader import lade_daten


class DatenaufbereitungTest(unittest.TestCase):
    def test_zuercher_zeit_und_zonen_werden_zugeordnet(self):
        roh = pd.DataFrame([
            {"timestamp": "2025-07-15T22:00:00Z", "location_name": "Bahnhofstrasse (Mitte)", "location_id": 329, "pedestrians_count": 60, "adult_pedestrians_count": 50, "child_pedestrians_count": 10, "weather_condition": "clear-day", "zone_1_pedestrians_count": 10, "zone_2_pedestrians_count": 20, "zone_3_pedestrians_count": 30, "collection_type": "sensor"},
            {"timestamp": "2025-01-15T22:00:00Z", "location_name": "Bahnhofstrasse (Nord)", "location_id": 331, "pedestrians_count": 60, "adult_pedestrians_count": 50, "child_pedestrians_count": 10, "weather_condition": "rain", "zone_1_pedestrians_count": 10, "zone_2_pedestrians_count": 20, "zone_3_pedestrians_count": 30, "collection_type": "sensor"},
        ])
        ferien = pd.DataFrame([{"summary": "Andere Schule", "start_date": "2025-01-01", "end_date": "2025-01-02"}])

        def lese_testdaten(pfad, *args, **kwargs):
            return ferien.copy() if pfad.name == "schulferien.csv" else roh.copy()

        with patch("app.data_loader.pd.read_csv", side_effect=lese_testdaten):
            ergebnis = lade_daten()

        sommer = ergebnis[ergebnis.location_id == 329].iloc[0]
        winter = ergebnis[ergebnis.location_id == 331].iloc[0]
        self.assertEqual((sommer.datum, sommer.stunde), ("2025-07-16", 0))
        self.assertEqual((winter.datum, winter.stunde), ("2025-01-15", 23))
        self.assertEqual((sommer.west, sommer.mitte, sommer.ost), (30, 20, 10))
        self.assertEqual((winter.west, winter.mitte, winter.ost), (10, 20, 30))


if __name__ == "__main__":
    unittest.main()
