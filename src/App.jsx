// ---------------- Imports ---------------- //

import "./App.css";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { Map } from "./Map";
import { useState } from "react";
import { Explorer } from "./pages/explorer";

// ---------------- Function ---------------- //

function App() {
    const [ansicht, setAnsicht] = useState("fokus");

    return(
        <div className="app">
            <Header></Header>
            <Sidebar
                ansicht={ansicht}
                setAnsicht={setAnsicht}/>
                {ansicht === "explorer" ? <Explorer /> : <Map />}
            <Map></Map>
        </div>
    );
}

export default App;