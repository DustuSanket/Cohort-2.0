import { useState } from "react";
import "./app.scss";

import Dock from "./components/Dock";
import Navbar from "./components/Navbar";

import Github from "./components/WindowsTabs/Github";
import Music from "./components/WindowsTabs/Music";
import Note from "./components/WindowsTabs/Note";
import Resume from "./components/WindowsTabs/Resume";
import Cli from "./components/WindowsTabs/Cli";

const App = () => {
  const [windowState, setWindowState] = useState({
    github: false,
    music: false,
    note: false,
    resume: false,
    cli: false,
  });

  return (
    <main>
      <Navbar />
      <Dock windowState={windowState} setWindowState={setWindowState} />
      {windowState.github && (
        <Github windowName="github" setWindowState={setWindowState} />
      )}
      {windowState.note && (
        <Note windowName="note" setWindowState={setWindowState} />
      )}
      {windowState.resume && (
        <Resume windowName="resume" setWindowState={setWindowState} />
      )}
      {windowState.music && (
        <Music windowName="music" setWindowState={setWindowState} />
      )}
      {windowState.cli && (
        <Cli windowName="cli" setWindowState={setWindowState} />
      )}
    </main>
  );
};

export default App;
