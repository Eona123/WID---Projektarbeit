// ---------------- Imports ---------------- //

import "./App.css";
import { Header } from "./layout/Header";
import { Sidebar } from "./layout/Sidebar";
import { Fokusfrage } from "./pages/Fokusfrage";
import { useState } from "react";
import { Explorer } from "./pages/Explorer";

// ---------------- Function ---------------- //

/** Zeigt die Navigation und die ausgewählte Fokus- oder Exploreransicht. */
function App() {
    const [ansicht, setAnsicht] = useState("fokus");

    return(
        <div className="app">
            <Header></Header>
            <Sidebar
                ansicht={ansicht}
                setAnsicht={setAnsicht}/>
                {ansicht === "explorer" ? <Explorer /> : <Fokusfrage />}
        </div>
    );
}

export default App;