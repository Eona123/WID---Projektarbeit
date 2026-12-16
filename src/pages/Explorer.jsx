// ---------------- Imports ---------------- //

import { useEffect, useMemo, useState } from "react";
import { TagesgangVergleich } from "../grafiken/TagesgangVergleich.jsx";
import "../App.css";

// ---------------- Function ---------------- //

export function Explorer () {
        return (
            <div>
                <h2>Explorer</h2>
                <label>
                    Standort
                    <select>
                        <option>Standort 1</option>
                        <option>Standort 2</option>
                    </select>
                </label>
                <TagesgangVergleich />
            </div>
        )
}
