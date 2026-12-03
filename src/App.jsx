// ---------------- Imports ---------------- //

import "./App.css";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { Map } from "./Map";
import { useState } from "react";

// ---------------- Function ---------------- //

function App() {
    const [testVariable, setTestVariable] = useState({});

    return(
        <div className="app">
            <Header></Header>
            <Sidebar
                testVariable={testVariable}
                setTestVariable={setTestVariable}/>
            <Map></Map>
        </div>
    );
}

export default App;